import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLots } from '../services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const PAYS_INFO = {
  bresil:   { flag: '🇧🇷', label: 'Brésil' },
  equateur: { flag: '🇪🇨', label: 'Équateur' },
  colombie: { flag: '🇨🇴', label: 'Colombie' },
};

export default function Lots() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtres, setFiltres] = useState({ pays: '', statut: '' });

  useEffect(() => {
    getLots(filtres.pays || null)
      .then(r => setLots(r.data.data || []))
      .catch(() => setLots([]))
      .finally(() => setLoading(false));
  }, [filtres.pays]);

  const lotsFiltres = lots.filter(l => !filtres.statut || l.statut === filtres.statut);

  return (
    <div>
      <h1>📦 Gestion des Lots — FIFO</h1>

      {/* Filtres */}
      <div className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={filtres.pays} onChange={e => setFiltres(f => ({ ...f, pays: e.target.value }))}>
          <option value="">Tous les pays</option>
          <option value="bresil">🇧🇷 Brésil</option>
          <option value="equateur">🇪🇨 Équateur</option>
          <option value="colombie">🇨🇴 Colombie</option>
        </select>
        <select value={filtres.statut} onChange={e => setFiltres(f => ({ ...f, statut: e.target.value }))}>
          <option value="">Tous les statuts</option>
          <option value="conforme">Conforme</option>
          <option value="en_alerte">En alerte</option>
          <option value="perime">Périmé</option>
        </select>
        <span style={{ color: '#666', fontSize: '0.85rem' }}>
          {lotsFiltres.length} lot(s) — trié par date de stockage (FIFO)
        </span>
      </div>

      {loading ? <div className="loading">⏳ Chargement...</div> : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>ID Lot</th>
                <th>Pays</th>
                <th>Entrepôt</th>
                <th>Date stockage</th>
                <th>Jours stocké</th>
                <th>Poids (kg)</th>
                <th>Qualité</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {lotsFiltres.length === 0 ? (
                <tr><td colSpan="9" className="empty">Aucun lot trouvé</td></tr>
              ) : lotsFiltres.map(lot => (
                <tr key={lot.id}>
                  <td><strong>{lot.lot_id}</strong></td>
                  <td><span className="pays-flag">{PAYS_INFO[lot.pays]?.flag}</span>{PAYS_INFO[lot.pays]?.label}</td>
                  <td>{lot.entrepot_nom || '—'}</td>
                  <td>{lot.date_stockage ? format(new Date(lot.date_stockage), 'dd/MM/yyyy', { locale: fr }) : '—'}</td>
                  <td style={{ color: lot.jours_stockage > 365 ? '#E74C3C' : lot.jours_stockage > 300 ? '#E67E22' : '#2E7D32', fontWeight: 'bold' }}>
                    {Math.floor(lot.jours_stockage || 0)}j
                  </td>
                  <td>{lot.poids_kg ? `${lot.poids_kg} kg` : '—'}</td>
                  <td>{lot.qualite || '—'}</td>
                  <td><span className={`badge ${lot.statut}`}>{lot.statut?.replace('_', ' ')}</span></td>
                  <td>
                    <Link to={`/lots/${lot.pays}/${lot.id}`} className="btn btn-primary btn-sm">📊 Voir</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
