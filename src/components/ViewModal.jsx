import { useEffect, useState } from 'react';
import { createPlaceholderRelayImage, getStatusClass } from '../utils/helpers';

export default function ViewModal({
  relay,
  canEdit,
  onClose,
  onEdit,
  onDelete,
  onAddMorePhotos,
  onRemovePhoto,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [relay]);

  if (!relay) return null;

  const hasRealPhotos = Array.isArray(relay.fotos) && relay.fotos.length > 0;
  const fotos = hasRealPhotos
    ? relay.fotos
    : [createPlaceholderRelayImage(relay.numOp || relay.equipamento, relay.subestacao)];

  const safeIdx = selectedIdx >= fotos.length ? 0 : selectedIdx;
  const activePhoto = fotos[safeIdx] || fotos[0];

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <div className="modal-header">
          <h3>
            Ficha Técnica — {relay.subestacao}{' '}
            {relay.numOp ? `(${relay.numOp})` : ''}
          </h3>
          <button type="button" className="btn-close-modal" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <img
            src={activePhoto}
            alt={`Foto ${safeIdx + 1}`}
            className="view-modal-photo"
          />

          {canEdit && hasRealPhotos && (
            <div style={{ marginTop: 8, textAlign: 'right' }}>
              <button
                type="button"
                className="btn-remove-photo-text"
                style={{ width: 'auto', padding: '6px 12px' }}
                onClick={() => {
                  onRemovePhoto(relay, safeIdx);
                  setSelectedIdx(0);
                }}
              >
                Remover esta foto
              </button>
            </div>
          )}

          {fotos.length > 1 && (
            <div className="photos-gallery-grid" style={{ marginTop: 10 }}>
              {fotos.map((src, idx) => (
                <div
                  key={idx}
                  className={`photo-thumb-item clickable ${idx === safeIdx ? 'active-thumb' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <img src={src} alt={`Miniatura ${idx + 1}`} />
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 12,
              gap: 10,
            }}
          >
            <strong style={{ color: 'var(--cpfl-blue)', fontSize: '1.05rem' }}>
              {relay.subestacao}
            </strong>
            <span className={`status-pill ${getStatusClass(relay.status)}`}>
              {relay.status || 'Em Estoque'}
            </span>
          </div>

          <div className="relay-specs" style={{ marginTop: 10 }}>
            <div className="spec-item">
              <span>Subestação</span>
              <strong>{relay.subestacao || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Situação / Status</span>
              <strong>{relay.status || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Bay</span>
              <strong>{relay.bay || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Nº Op.</span>
              <strong>{relay.numOp || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Equipamento</span>
              <strong>{relay.equipamento || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Marca</span>
              <strong>{relay.marca || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Tipo</span>
              <strong>{relay.tipo || '—'}</strong>
            </div>
            <div className="spec-item">
              <span>Modelo</span>
              <strong>{relay.modelo || '—'}</strong>
            </div>
            <div className="spec-item" style={{ gridColumn: '1 / -1' }}>
              <span>Nº série</span>
              <strong>{relay.numSerie || '—'}</strong>
            </div>
            <div className="spec-item" style={{ gridColumn: '1 / -1' }}>
              <span>Observação</span>
              <strong>{relay.observacao || '—'}</strong>
            </div>
          </div>

          <div className="relay-footer" style={{ marginTop: 14 }}>
            <span>👤 {relay.createdBy || 'Equipe CPFL'}</span>
            <span>🕒 {relay.updatedAt}</span>
          </div>
        </div>

        <div className="modal-footer">
          {canEdit && (
            <>
              <button
                type="button"
                className="btn-cancel btn-danger-outline"
                onClick={() => onDelete(relay)}
              >
                Excluir
              </button>
              <button
                type="button"
                className="btn-cancel"
                onClick={() => onAddMorePhotos(relay)}
              >
                + Fotos
              </button>
              <button
                type="button"
                className="btn-save"
                onClick={() => onEdit(relay)}
              >
                Editar
              </button>
            </>
          )}
          <button type="button" className="btn-cancel" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}