import { useEffect, useState } from 'react';
import { createPlaceholderRelayImage } from '../utils/helpers';

function getStatusBadgeStyle(status = '') {
  const s = status.toLowerCase();
  if (s.includes('manutenção') || s.includes('manutencao')) {
    return { bg: '#FEE2E2', border: '#FECACA', dot: '#DC2626' };
  }
  if (s.includes('comissionamento')) {
    return { bg: '#FEF3C7', border: '#FDE68A', dot: '#F59E0B' };
  }
  return { bg: '#DCFCE7', border: '#BBF7D0', dot: '#16A34A' };
}

function InfoIcon({ children }) {
  return <span className="vm-field-icon">{children}</span>;
}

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
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
    setLightboxOpen(false);
  }, [relay]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightboxOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  if (!relay) return null;

  const hasRealPhotos = Array.isArray(relay.fotos) && relay.fotos.length > 0;
  const fotos = hasRealPhotos
    ? relay.fotos
    : [
        createPlaceholderRelayImage(
          relay.numOp || relay.equipamento,
          relay.subestacao
        ),
      ];

  const totalFotos = fotos.length;
  const safeIdx = selectedIdx >= totalFotos ? 0 : selectedIdx;
  const activePhoto = fotos[safeIdx] || fotos[0];
  const statusStyle = getStatusBadgeStyle(relay.status);

  const subtitle = [
    relay.subestacao || 'Subestação',
    relay.numOp ? `(${relay.numOp})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const foiEditado = Boolean(relay.editedBy || relay.editedAt);

  function handlePrev() {
    if (totalFotos <= 1) return;
    setSelectedIdx((prev) => (prev === 0 ? totalFotos - 1 : prev - 1));
  }

  function handleNext() {
    if (totalFotos <= 1) return;
    setSelectedIdx((prev) => (prev === totalFotos - 1 ? 0 : prev + 1));
  }

  function handleDeletePhoto(idx) {
    if (!window.confirm(`Deseja realmente excluir a foto ${idx + 1}?`)) {
      return;
    }
    onRemovePhoto(relay, idx);
    setSelectedIdx((prev) => {
      if (totalFotos <= 1) return 0;
      if (idx < prev) return prev - 1;
      if (idx === prev) return Math.max(0, prev - 1);
      return prev;
    });
  }

  return (
    <>
      <div
        className="modal-backdrop"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="modal-box rm-modal-box">
          {/* CABEÇALHO */}
          <div className="modal-header rm-modal-header">
            <div className="rm-header-left">
              <div className="rm-header-icon">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
              </div>
              <div className="rm-header-titles">
                <h3>Ficha Técnica</h3>
                <span className="rm-header-subtitle">{subtitle}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-close-modal"
              onClick={onClose}
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>

          {/* CORPO */}
          <div className="modal-body rm-modal-body">
            {/* GALERIA / CARROSSEL DE FOTOS */}
            <div className="rm-gallery-card">
              <div
                className="rm-stage-wrapper"
                style={{ position: 'relative' }}
              >
                <div className="rm-stage">
                  <img
                    src={activePhoto}
                    alt={`Foto ${safeIdx + 1}`}
                    className="rm-stage-img rm-stage-img-scrollable"
                    title="Clique para abrir a foto completa"
                    onClick={() => setLightboxOpen(true)}
                  />
                </div>

                <div className="rm-photo-counter">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  <span>
                    {safeIdx + 1} de {totalFotos}
                  </span>
                </div>

                <button
                  type="button"
                  className="rm-expand-hint"
                  onClick={() => setLightboxOpen(true)}
                  title="Abrir foto por completo"
                >
                  🔍 Ampliar
                </button>

                {totalFotos > 1 && (
                  <>
                    <button
                      type="button"
                      className="rm-nav-btn rm-nav-prev"
                      onClick={handlePrev}
                      aria-label="Foto anterior"
                      title="Foto anterior"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        bottom: 'auto',
                        left: '12px',
                        transform: 'translateY(-50%)',
                        zIndex: 10,
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        border: '1px solid rgba(255, 255, 255, 0.35)',
                        background: 'rgba(15, 23, 42, 0.72)',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="rm-nav-btn rm-nav-next"
                      onClick={handleNext}
                      aria-label="Próxima foto"
                      title="Próxima foto"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        bottom: 'auto',
                        right: '16px',
                        transform: 'translateY(-50%)',
                        zIndex: 10,
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        border: '1px solid rgba(255, 255, 255, 0.35)',
                        background: 'rgba(15, 23, 42, 0.72)',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* MINIATURAS + AÇÕES */}
              <div className="rm-thumbs-bar">
                <div className="rm-thumbs-list">
                  {fotos.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`rm-thumb-btn ${
                        idx === safeIdx ? 'active' : ''
                      }`}
                      onClick={() => setSelectedIdx(idx)}
                    >
                      <img src={src} alt={`Miniatura ${idx + 1}`} />
                    </button>
                  ))}

                  {canEdit && (
                    <button
                      type="button"
                      className="rm-thumb-add"
                      title="Adicionar mais fotos"
                      onClick={() => onAddMorePhotos(relay)}
                    >
                      +
                    </button>
                  )}
                </div>

                {canEdit && (
                  <div className="rm-photo-actions">
                    <button
                      type="button"
                      className="rm-btn-add-inline"
                      onClick={() => onAddMorePhotos(relay)}
                    >
                      <span>+ Adicionar foto</span>
                    </button>

                    {hasRealPhotos && (
                      <button
                        type="button"
                        className="rm-btn-remove-current"
                        onClick={() => handleDeletePhoto(safeIdx)}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                        >
                          <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z" />
                        </svg>
                        <span>Remover esta foto</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* BARRA LOGO ABAIXO DAS FOTOS: BOLINHAS + EXCLUIR À DIREITA */}
            <div className="rm-below-photo-bar">
              <div className="rm-below-spacer" />

              {totalFotos > 1 ? (
                <div className="rm-dots">
                  {fotos.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`rm-dot ${idx === safeIdx ? 'active' : ''}`}
                      onClick={() => setSelectedIdx(idx)}
                      aria-label={`Ir para foto ${idx + 1}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="rm-below-spacer" />
              )}

              <div className="rm-below-right">
                {canEdit && hasRealPhotos && (
                  <button
                    type="button"
                    className="rm-btn-delete-photo"
                    onClick={() => handleDeletePhoto(safeIdx)}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z" />
                    </svg>
                    <span>
                      Excluir foto {safeIdx + 1} de {totalFotos}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* INFORMAÇÕES DA FICHA */}
            <div className="rm-info-card">
              <div className="rm-info-header">
                <div className="rm-info-title-group">
                  <span className="rm-info-badge-icon">i</span>
                  <h4>Informações da Ficha</h4>
                </div>
                <div className="rm-sub-pill">
                  <span>Dados da {relay.subestacao || 'Subestação'}</span>
                </div>
              </div>

              <div className="vm-fields-grid">
                {/* COLUNA ESQUERDA */}
                <div className="vm-col">
                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Subestação</span>
                      <strong>{relay.subestacao || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Bay</span>
                      <strong>{relay.bay || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Equipamento</span>
                      <strong>{relay.equipamento || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Tipo</span>
                      <strong>{relay.tipo || '—'}</strong>
                    </div>
                  </div>
                </div>

                {/* COLUNA DIREITA */}
                <div className="vm-col vm-col-divider">
                  <div className="vm-field-row vm-status-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <polyline points="9 12 11 14 15 10" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Situação / Status</span>
                      <strong>{relay.status || '—'}</strong>
                    </div>
                    <span
                      className="vm-status-dot-pill"
                      style={{
                        backgroundColor: statusStyle.bg,
                        borderColor: statusStyle.border,
                      }}
                    >
                      <span
                        className="rm-status-dot"
                        style={{ backgroundColor: statusStyle.dot }}
                      />
                    </span>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <line x1="4" y1="9" x2="20" y2="9" />
                        <line x1="4" y1="15" x2="20" y2="15" />
                        <line x1="10" y1="3" x2="8" y2="21" />
                        <line x1="16" y1="3" x2="14" y2="21" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Nº Op.</span>
                      <strong>{relay.numOp || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Marca</span>
                      <strong>{relay.marca || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                        <line x1="12" y1="22.08" x2="12" y2="12" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Modelo</span>
                      <strong>{relay.modelo || '—'}</strong>
                    </div>
                  </div>

                  <div className="vm-field-row">
                    <InfoIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <line x1="3" y1="5" x2="3" y2="19" />
                        <line x1="7" y1="5" x2="7" y2="19" />
                        <line x1="10" y1="5" x2="10" y2="19" />
                        <line x1="14" y1="5" x2="14" y2="19" />
                        <line x1="18" y1="5" x2="18" y2="19" />
                        <line x1="21" y1="5" x2="21" y2="19" />
                      </svg>
                    </InfoIcon>
                    <div className="vm-field-text">
                      <span>Nº Série</span>
                      <strong>{relay.numSerie || '—'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {relay.observacao && (
                <div className="vm-obs-box">
                  <span>Observação</span>
                  <strong>{relay.observacao}</strong>
                </div>
              )}

              {/* RODAPÉ DE AUTORIA / ÚLTIMA EDIÇÃO */}
              <div className="relay-footer" style={{ marginTop: 12 }}>
                <span>👤 {relay.createdBy || 'Equipe CPFL'}</span>
                <span>
                  {foiEditado ? (
                    <>
                      ✏️ Editado por{' '}
                      <strong>{relay.editedBy || 'Equipe CPFL'}</strong>
                      {relay.editedAt ? ` • ${relay.editedAt}` : ''}
                    </>
                  ) : (
                    <>🕒 {relay.updatedAt}</>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* RODAPÉ COM BOTÕES */}
          <div className="modal-footer rm-modal-footer">
            <div className="rm-footer-left">
              <span className="rm-footer-count">
                {hasRealPhotos
                  ? `${totalFotos} ${totalFotos === 1 ? 'foto' : 'fotos'} no total`
                  : 'Sem fotos anexadas'}
              </span>
            </div>

            <div className="rm-footer-actions">
              {canEdit && (
                <button
                  type="button"
                  className="vm-btn-delete"
                  onClick={() => onDelete(relay)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z" />
                  </svg>
                  <span>Excluir a Ficha</span>
                </button>
              )}

              {canEdit && (
                <button
                  type="button"
                  className="vm-btn-add-photo"
                  onClick={() => onAddMorePhotos(relay)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  >
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  <span>Fotos</span>
                </button>
              )}

              <button
                type="button"
                className="btn-cancel rm-btn-cancel"
                onClick={onClose}
              >
                ✕ Fechar
              </button>

              {canEdit && (
                <button
                  type="button"
                  className="btn-save rm-btn-save vm-btn-edit"
                  onClick={() => onEdit(relay)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                  <span>Editar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* LIGHTBOX (FOTO COMPLETA EM TELA CHEIA) */}
      {lightboxOpen && (
        <div
          className="rm-lightbox-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            className="rm-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Fechar foto"
          >
            ✕
          </button>

          {totalFotos > 1 && (
            <button
              type="button"
              className="rm-lightbox-nav rm-lightbox-prev"
              onClick={handlePrev}
              aria-label="Foto anterior"
              title="Foto anterior"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          <img
            src={activePhoto}
            alt={`Foto ${safeIdx + 1} completa`}
            className="rm-lightbox-img"
          />

          {totalFotos > 1 && (
            <button
              type="button"
              className="rm-lightbox-nav rm-lightbox-next"
              onClick={handleNext}
              aria-label="Próxima foto"
              title="Próxima foto"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          <div className="rm-lightbox-counter">
            {safeIdx + 1} de {totalFotos}
          </div>
        </div>
      )}
    </>
  );
}