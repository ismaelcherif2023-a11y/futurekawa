# 🌿 FutureKawa — Solution IoT de Suivi des Stocks de Café

> Solution applicative complète pour le suivi des stocks et des conditions de stockage des grains de café vert — Multi-pays (Brésil, Équateur, Colombie)

---

## 🏗️ Architecture

```
futurekawa/
├── backend-bresil/        # Backend local Brésil (API + MQTT + BDD + Alertes)
├── backend-siege/         # Backend central siège (agrégation)
├── frontend/              # Interface Web React (siège)
├── iot/                   # Code microcontrôleur ESP32
├── docker/                # Configurations Docker
└── docs/                  # Documentation
```

## 🚀 Démarrage rapide

### Backend Brésil
```bash
cd backend-bresil
cp .env.example .env
docker compose up
```

### Backend Siège + Frontend
```bash
cd backend-siege
cp .env.example .env
npm install && npm run dev

cd ../frontend
npm install && npm start
```

## 🌡️ Conditions idéales par pays

| Pays      | Température | Humidité | Tolérance Temp | Tolérance Hum |
|-----------|-------------|----------|----------------|---------------|
| Brésil    | 29°C        | 55%      | ±3°C           | ±2%           |
| Équateur  | 31°C        | 60%      | ±3°C           | ±2%           |
| Colombie  | 26°C        | 80%      | ±3°C           | ±2%           |

## 👥 Équipe
Projet MSPR TPRE814 — EPSI Paris — Master 2 Expert Informatique — 2026
