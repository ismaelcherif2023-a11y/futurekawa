import React, { useEffect, useState } from 'react';
import { getDashboard, getHealth } from '../services/api';

const PAYS_INFO = {
  bresil:   { flag: '🇧🇷', label: 'Brésil',   temp: 29, hum: 55 },
  equateur: { flag: '🇪🇨', label: 'Équateur', temp: 31, hum: 60 },
  colombie: { flag: '🇨🇴', label: 'Colombie', temp: 26, hum: 80 },
};

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getHealth()])
      .then(([d, h]) => { setData(d.data.data || []); setHealth(h.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">⏳ Chargement du dashboard...</div>;

  const totalLots = data.reduce((s, p) => s + p.total_lots, 0);
  const totalAlertes = data.reduce((s, p) => s + p.alertes_actives, 0);
  const totalPerimes = data.reduce((s, p) => s + p.lots_perimes, 0);

  return (
    <div>
      <h1>🌿 Dashboard Global — FutureKawa</h1>

      {/* Statut des pays */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2>Statut des pays</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {health?.pays?.map(p => (
            <div key={p.pays} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="pays-flag">{PAYS_INFO[p.pays]?.flag}</span>
              <span>{PAYS_INFO[p.pays]?.label}</span>
              <span className={`badge ${p.status}`}>{p.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KPIs globaux */}
      <div className="cards-grid">
        <div className="stat-card">
          <span className="label">Total lots</span>
          <span className="value">{totalLots}</span>
          <span className="sub">tous pays confondus</span>
        </div>
        <div className="stat-card" style={{ borderColor: '#E74C3C' }}>
          <span className="label">Alertes actives</span>
          <span className="value" style={{ color: '#E74C3C' }}>{totalAlertes}</span>
          <span className="sub">à traiter</span>
        </div>
        <div className="stat-card" style={{ borderColor: '#E67E22' }}>
          <span className="label">Lots périmés</span>
          <span className="value" style={{ color: '#E67E22' }}>{totalPerimes}</span>
          <span className="sub">+365 jours</span>
        </div>
      </div>

      {/* Détail par pays */}
      <div className="card">
        <h2>Détail par pays</h2>
        <table>
          <thead>
            <tr>
              <th>Pays</th>
              <th>Statut</th>
              <th>Total lots</th>
              <th>Conformes</th>
              <th>En alerte</th>
              <th>Périmés</th>
              <th>Alertes actives</th>
              <th>Conditions idéales</th>
            </tr>
          </thead>
          <tbody>
            {data.map(p => (
              <tr key={p.pays}>
                <td><span className="pays-flag">{PAYS_INFO[p.pays]?.flag}</span>{PAYS_INFO[p.pays]?.label}</td>
                <td><span className={`badge ${p.status}`}>{p.status}</span></td>
                <td><strong>{p.total_lots}</strong></td>
                <td style={{ color: '#2E7D32' }}>{p.lots_conformes}</td>
                <td style={{ color: '#E67E22' }}>{p.lots_en_alerte}</td>
                <td style={{ color: '#E74C3C' }}>{p.lots_perimes}</td>
                <td style={{ color: p.alertes_actives > 0 ? '#E74C3C' : '#2E7D32' }}>{p.alertes_actives}</td>
                <td style={{ fontSize: '0.8rem' }}>
                  {PAYS_INFO[p.pays]?.temp}°C / {PAYS_INFO[p.pays]?.hum}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
