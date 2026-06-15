import React, { useEffect, useState } from 'react';
import { getAlertes } from '../services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TYPE_INFO = {
  temperature: { icon: '🌡️', label: 'Température', color: '#E74C3C' },
  humidite:    { icon: '💧', label: 'Humidité',    color: '#1565C0' },
  peremption:  { icon: '⏰', label: 'Péremption',  color: '#E67E22' },
  combinee:    { icon: '⚠️', label: 'Combinée',    color: '#6C3483' },
};

const PAYS_INFO = {
  bresil:   { flag: '🇧🇷', label: 'Brésil' },
  equateur: { flag: '🇪🇨', label: 'Équateur' },
  colombie: { flag: '🇨🇴', label: 'Colombie' },
};

export default function Alertes() {
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtre, setFiltre] = useState('all');

  useEffect(() => {
    getAlertes()
      .then(r => setAlertes(r.data.data || []))
      .catch(() => setAlertes([]))
      .finally(() => setLoading(false));
  }, []);

  const alertesFiltrees = alertes.filter(a => {
    if (filtre === 'active') return !a.resolved;
    if (filtre === 'resolved') return a.resolved;
    return true;
  });

  const actives = alertes.filter(a => !a.resolved).length;

  return (
    <div>
      <h1>🚨 Alertes — Toutes exploitations</h1>

      <div className="cards-grid">
        <div className="stat-card" style={{ borderColor: '#E74C3C' }}>
          <span className="label">Alertes actives</span>
          <span className="value" style={{ color: '#E74C3C' }}>{actives}</span>
        </div>
        <div className="stat-card" style={{ borderColor: '#2E7D32' }}>
          <span className="label">Total alertes</span>
          <span className="value">{alertes.length}</span>
        </div>
      </div>

      <div className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <select value={filtre} onChange={e => setFiltre(e.target.value)}>
          <option value="all">Toutes</option>
          <option value="active">Actives seulement</option>
          <option value="resolved">Résolues</option>
        </select>
        <span style={{ color: '#666', fontSize: '0.85rem' }}>{alertesFiltrees.length} alerte(s)</span>
      </div>

      {loading ? <div className="loading">⏳ Chargement...</div> : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Pays</th>
                <th>Message</th>
                <th>Valeur</th>
                <th>Email envoyé</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {alertesFiltrees.length === 0 ? (
                <tr><td colSpan="7" className="empty">✅ Aucune alerte</td></tr>
              ) : alertesFiltrees.map(a => {
                const t = TYPE_INFO[a.type] || { icon: '⚠️', label: a.type, color: '#666' };
                const p = PAYS_INFO[a.pays] || {};
                return (
                  <tr key={a.id} style={{ opacity: a.resolved ? 0.6 : 1 }}>
                    <td>
                      <span style={{ color: t.color, fontWeight: 'bold' }}>{t.icon} {t.label}</span>
                    </td>
                    <td>{p.flag} {p.label}</td>
                    <td style={{ fontSize: '0.85rem', maxWidth: '300px' }}>{a.message}</td>
                    <td>{a.valeur_mesuree ? `${a.valeur_mesuree}` : '—'}</td>
                    <td>{a.email_envoye ? '✅' : '❌'}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {a.created_at ? format(new Date(a.created_at), 'dd/MM/yyyy HH:mm', { locale: fr }) : '—'}
                    </td>
                    <td>
                      <span className={`badge ${a.resolved ? 'conforme' : 'en_alerte'}`}>
                        {a.resolved ? 'Résolue' : 'Active'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
