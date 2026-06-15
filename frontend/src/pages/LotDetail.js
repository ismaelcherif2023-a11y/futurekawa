import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMesuresLot } from '../services/api';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { format } from 'date-fns';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const PAYS_INFO = {
  bresil:   { flag: '🇧🇷', label: 'Brésil',   temp: 29, hum: 55 },
  equateur: { flag: '🇪🇨', label: 'Équateur', temp: 31, hum: 60 },
  colombie: { flag: '🇨🇴', label: 'Colombie', temp: 26, hum: 80 },
};

export default function LotDetail() {
  const { pays, lotId } = useParams();
  const [mesures, setMesures] = useState([]);
  const [loading, setLoading] = useState(true);
  const info = PAYS_INFO[pays] || {};

  useEffect(() => {
    getMesuresLot(pays, lotId)
      .then(r => setMesures(r.data.data || []))
      .catch(() => setMesures([]))
      .finally(() => setLoading(false));
  }, [pays, lotId]);

  const labels = mesures.map(m => format(new Date(m.mesure_at), 'dd/MM HH:mm'));

  const tempData = {
    labels,
    datasets: [
      {
        label: 'Température (°C)',
        data: mesures.map(m => m.temperature),
        borderColor: '#E74C3C',
        backgroundColor: 'rgba(231,76,60,0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: `Idéale (${info.temp}°C)`,
        data: mesures.map(() => info.temp),
        borderColor: '#2E7D32',
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
  };

  const humData = {
    labels,
    datasets: [
      {
        label: 'Humidité (%)',
        data: mesures.map(m => m.humidite),
        borderColor: '#1565C0',
        backgroundColor: 'rgba(21,101,192,0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: `Idéale (${info.hum}%)`,
        data: mesures.map(() => info.hum),
        borderColor: '#2E7D32',
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: false } },
  };

  const lastMesure = mesures[mesures.length - 1];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link to="/lots" className="btn btn-secondary btn-sm">← Retour</Link>
        <h1>📊 Lot #{lotId} — {info.flag} {info.label}</h1>
      </div>

      {/* Dernières mesures */}
      {lastMesure && (
        <div className="cards-grid">
          <div className="stat-card" style={{ borderColor: Math.abs(lastMesure.temperature - info.temp) > 3 ? '#E74C3C' : '#2E7D32' }}>
            <span className="label">Dernière température</span>
            <span className="value">{lastMesure.temperature}°C</span>
            <span className="sub">Idéale: {info.temp}°C (±3°C)</span>
          </div>
          <div className="stat-card" style={{ borderColor: Math.abs(lastMesure.humidite - info.hum) > 2 ? '#E74C3C' : '#2E7D32' }}>
            <span className="label">Dernière humidité</span>
            <span className="value">{lastMesure.humidite}%</span>
            <span className="sub">Idéale: {info.hum}% (±2%)</span>
          </div>
          <div className="stat-card">
            <span className="label">Nombre de mesures</span>
            <span className="value">{mesures.length}</span>
            <span className="sub">relevés enregistrés</span>
          </div>
        </div>
      )}

      {loading ? <div className="loading">⏳ Chargement des mesures...</div> : mesures.length === 0 ? (
        <div className="card"><p className="empty">Aucune mesure disponible pour ce lot.</p></div>
      ) : (
        <>
          <div className="card">
            <h2>🌡️ Courbe de Température</h2>
            <Line data={tempData} options={chartOptions} />
          </div>
          <div className="card">
            <h2>💧 Courbe d'Humidité</h2>
            <Line data={humData} options={chartOptions} />
          </div>
        </>
      )}
    </div>
  );
}
