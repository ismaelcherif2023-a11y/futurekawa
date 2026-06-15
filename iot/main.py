# FutureKawa — Module IoT ESP32
# Capteur DHT22 — Publication MQTT
# MicroPython

import network
import time
import json
import dht
import machine
from umqtt.simple import MQTTClient

# ═══ CONFIGURATION ═══
WIFI_SSID     = "NOM_WIFI"
WIFI_PASSWORD = "MOT_DE_PASSE_WIFI"

MQTT_HOST     = "192.168.1.100"  # IP du broker Mosquitto local
MQTT_PORT     = 1883
MQTT_CLIENT   = "futurekawa_esp32_bresil"
MQTT_TOPIC    = b"futurekawa/bresil/mesures"

ENTREPOT_ID   = 1
PAYS          = "bresil"
INTERVAL_SEC  = 60  # Mesure toutes les 60 secondes

# PIN du capteur DHT22
DHT_PIN = machine.Pin(4)
sensor  = dht.DHT22(DHT_PIN)

# ═══ CONNEXION WIFI ═══
def connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    if not wlan.isconnected():
        print(f"Connexion WiFi à {WIFI_SSID}...")
        wlan.connect(WIFI_SSID, WIFI_PASSWORD)
        timeout = 15
        while not wlan.isconnected() and timeout > 0:
            time.sleep(1)
            timeout -= 1
            print(".", end="")
    if wlan.isconnected():
        print(f"\n✅ WiFi connecté — IP: {wlan.ifconfig()[0]}")
        return True
    print("\n❌ Échec connexion WiFi")
    return False

# ═══ CONNEXION MQTT ═══
def connect_mqtt():
    client = MQTTClient(MQTT_CLIENT, MQTT_HOST, port=MQTT_PORT, keepalive=60)
    try:
        client.connect()
        print(f"✅ MQTT connecté à {MQTT_HOST}:{MQTT_PORT}")
        return client
    except Exception as e:
        print(f"❌ Erreur MQTT: {e}")
        return None

# ═══ LIRE CAPTEUR ═══
def lire_capteur():
    try:
        sensor.measure()
        temperature = sensor.temperature()
        humidite    = sensor.humidity()
        return temperature, humidite
    except Exception as e:
        print(f"❌ Erreur capteur: {e}")
        return None, None

# ═══ PUBLIER DONNÉES ═══
def publier_mesure(client, temperature, humidite):
    payload = json.dumps({
        "entrepot_id": ENTREPOT_ID,
        "pays":        PAYS,
        "temperature": temperature,
        "humidite":    humidite,
        "timestamp":   time.time()
    })
    try:
        client.publish(MQTT_TOPIC, payload.encode())
        print(f"📡 Publié: T={temperature}°C H={humidite}% → {MQTT_TOPIC}")
        return True
    except Exception as e:
        print(f"❌ Erreur publication: {e}")
        return False

# ═══ BOUCLE PRINCIPALE ═══
def main():
    print("🌿 FutureKawa — Module IoT Brésil")
    print("=" * 40)

    if not connect_wifi():
        print("⚠️ Démarrage sans WiFi — mode local uniquement")

    mqtt_client = None
    erreurs_consecutives = 0

    while True:
        try:
            # Reconnexion MQTT si nécessaire
            if mqtt_client is None:
                mqtt_client = connect_mqtt()

            # Lire le capteur
            temperature, humidite = lire_capteur()

            if temperature is not None and humidite is not None:
                print(f"🌡️  Temp: {temperature}°C | 💧 Hum: {humidite}%")

                # Vérification seuils Brésil (29°C ±3 / 55% ±2)
                if abs(temperature - 29) > 3:
                    print(f"⚠️  ALERTE TEMPÉRATURE: {temperature}°C hors plage!")
                if abs(humidite - 55) > 2:
                    print(f"⚠️  ALERTE HUMIDITÉ: {humidite}% hors plage!")

                # Publier via MQTT
                if mqtt_client:
                    ok = publier_mesure(mqtt_client, temperature, humidite)
                    if not ok:
                        mqtt_client = None
                        erreurs_consecutives += 1
                    else:
                        erreurs_consecutives = 0
            else:
                erreurs_consecutives += 1

            # Reset après trop d'erreurs
            if erreurs_consecutives >= 5:
                print("🔄 Trop d'erreurs — redémarrage dans 30s...")
                time.sleep(30)
                machine.reset()

        except Exception as e:
            print(f"❌ Erreur boucle principale: {e}")
            mqtt_client = None
            erreurs_consecutives += 1

        time.sleep(INTERVAL_SEC)

main()
