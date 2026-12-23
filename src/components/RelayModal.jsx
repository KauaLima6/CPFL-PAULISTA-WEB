import { useEffect, useRef, useState } from 'react';
import { STATUS_OPTIONS, resizeMultipleImageFiles } from '../utils/helpers';
import { lerDadosDaPlaca } from '../utils/lerPlaca';

const EMPTY_FORM = {
  subestacao: '',
  status: 'Em Estoque',
  bay: '',
  numOp: '',
  equipamento: '',
  marca: '',
  tipo: '',
  modelo: '',
  numSerie: '',
  observacao: '',
  fotos: [],
};

const READABLE_FIELDS = [
  'subestacao',
  'bay',
  'numOp',
  'equipamento',
  'marca',
  'tipo',
  'modelo',
  'numSerie',
];

function getStatusDotColor(status = '') {
  const s = status.toLowerCase();
  if (s.includes('operação') || s.includes('operacao')) return '#16A34A';
  if (s.includes('comissionamento')) return '#F59E0B';
  if (s.includes('manutenção') || s.includes('manutencao')) return '#DC2626';
  return '#16A34A';
}

function FieldIcon({ children }) {
  return <span className="rm-field-icon">{children}</span>;
}

export default function RelayModal({
  isOpen,
  relay,
  initialPhoto,
  obras,
  onClose,
  onSave,
  showToast,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [lendoPlaca, setLendoPlaca] = useState(false);
  const [ocrProgresso, setOcrProgresso] = useState(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const subestacaoInputRef = useRef(null);
  const initialPhotoReadRef = useRef(null);

  async function analisarPlaca(imagem) {
    if (!imagem || lendoPlaca) return;

    setLendoPlaca(true);
    setOcrProgresso(0);

    try {
      const dados = await lerDadosDaPlaca(imagem, setOcrProgresso);

      const encontrouDados = READABLE_FIELDS.some((campo) =>
        Boolean(String(dados?.[campo] || '').trim())
      );

      if (!encontrouDados) {
        showToast('❌ Falha ao ler foto.');
        return;
      }

      setForm((prev) => {
        const next = { ...prev };

        READABLE_FIELDS.forEach((campo) => {
          const valor = String(dados?.[campo] || '').trim();
          if (valor && !prev[campo]) {
            next[campo] = valor;
          }
        });

        return next;
      });
    } catch (err) {
      console.error('Erro ao ler a placa:', err);
      showToast('❌ ' + (err?.message || 'Falha ao ler foto.'));
    } finally {
      setLendoPlaca(false);
      setOcrProgresso(0);
    }
  }

  useEffect(() => {
    if (!isOpen) {
      initialPhotoReadRef.current = null;
      return;
    }

    setActivePhotoIdx(0);

    if (relay) {
      setForm({
        subestacao: relay.subestacao || '',
        status: relay.status || 'Em Estoque',
        bay: relay.bay || '',
        numOp: relay.numOp || '',
        equipamento: relay.equipamento || '',
        marca: relay.marca || '',
        tipo: relay.tipo || '',
        modelo: relay.modelo || '',
        numSerie: relay.numSerie || '',
        observacao: relay.observacao || '',
        fotos: Array.isArray(relay.fotos) ? relay.fotos : [],
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        fotos: initialPhoto ? [initialPhoto] : [],
      });

      if (initialPhoto && initialPhotoReadRef.current !== initialPhoto) {
        initialPhotoReadRef.current = initialPhoto;
        analisarPlaca(initialPhoto);
      }

      setTimeout(() => {
        subestacaoInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, relay, initialPhoto]);

  useEffect(() => {
    if (form.fotos.length === 0) {
      setActivePhotoIdx(0);
    } else if (activePhotoIdx >= form.fotos.length) {
      setActivePhotoIdx(form.fotos.length - 1);
    }
  }, [form.fotos.length, activePhotoIdx]);

  if (!isOpen) return null;

  async function handleAddPhotos(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const firstFile = files[0];

    try {
      const novasFotos = await resizeMultipleImageFiles(files);
      if (novasFotos.length === 0) {
        showToast('Selecione apenas arquivos de imagem.');
        return;
      }

      setForm((prev) => {
        const updated = [...prev.fotos, ...novasFotos];
        setActivePhotoIdx(prev.fotos.length);
        return { ...prev, fotos: updated };
      });

      if (firstFile && firstFile.type.startsWith('image/')) {
        analisarPlaca(firstFile);
      }
    } catch (err) {
      showToast('❌ ' + err.message);
    } finally {
      e.target.value = '';
    }
  }

  function handleRemovePhoto(indexToRemove) {
    setForm((prev) => {
      const updated = prev.fotos.filter((_, idx) => idx !== indexToRemove);
      setActivePhotoIdx((curr) =>
        updated.length === 0 ? 0 : Math.min(curr, updated.length - 1)
      );
      return { ...prev, fotos: updated };
    });
    showToast('Foto removida.');
  }

  function handleRemoveAllPhotos() {
    setForm((prev) => ({
      ...prev,
      fotos: [],
    }));
    setActivePhotoIdx(0);
    showToast('Todas as fotos foram removidas.');
  }

  function handlePrevPhoto() {
    if (form.fotos.length <= 1) return;
    setActivePhotoIdx((prev) =>
      prev === 0 ? form.fotos.length - 1 : prev - 1
    );
  }

  function handleNextPhoto() {
    if (form.fotos.length <= 1) return;
    setActivePhotoIdx((prev) =>
      prev === form.fotos.length - 1 ? 0 : prev + 1
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (lendoPlaca) return;

    if (!form.subestacao.trim()) {
      showToast('Informe o nome da Subestação.');
      subestacaoInputRef.current?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSave(form, relay?.id || null);
    } finally {
      setSaving(false);
    }
  }

  const totalFotos = form.fotos.length;
  const currentPhoto = totalFotos > 0 ? form.fotos[activePhotoIdx] : null;
  const subtitleParts = [
    form.subestacao || 'Nova Subestação',
    form.numOp ? `(${form.numOp})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div
        className="modal-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget && !lendoPlaca) onClose();
        }}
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
                <h3>{relay ? 'Editar Ficha Técnica' : 'Cadastrar Ficha Técnica'}</h3>
                <span className="rm-header-subtitle">{subtitleParts}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-close-modal"
              onClick={onClose}
              disabled={lendoPlaca}
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body rm-modal-body">
              {/* CARROSSEL DE FOTOS */}
              <div className="rm-gallery-card">
                <div className="rm-stage">
                  {currentPhoto ? (
                    <>
                      <img
                        src={currentPhoto}
                        alt={`Foto ${activePhotoIdx + 1}`}
                        className="rm-stage-img"
                      />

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
                          {activePhotoIdx + 1} de {totalFotos}
                        </span>
                      </div>

                      {totalFotos > 1 && (
                        <>
                          <button
                            type="button"
                            className="rm-nav-btn rm-nav-prev"
                            onClick={handlePrevPhoto}
                            aria-label="Foto anterior"
                          >
                            ‹
                          </button>
                          <button
                            type="button"
                            className="rm-nav-btn rm-nav-next"
                            onClick={handleNextPhoto}
                            aria-label="Próxima foto"
                          >
                            ›
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="rm-empty-stage">
                      <svg
                        width="34"
                        height="34"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="M21 15l-5-5L5 21" />
                      </svg>
                      <p>Nenhuma foto anexada ainda</p>
                      <label
                        htmlFor="modal-add-photos"
                        className="rm-btn-add-photo"
                      >
                        + Adicionar foto da placa
                      </label>
                    </div>
                  )}
                </div>

                {/* FAIXA DE MINIATURAS + AÇÕES */}
                <div className="rm-thumbs-bar">
                  <div className="rm-thumbs-list">
                    {form.fotos.map((src, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`rm-thumb-btn ${
                          idx === activePhotoIdx ? 'active' : ''
                        }`}
                        onClick={() => setActivePhotoIdx(idx)}
                      >
                        <img src={src} alt={`Miniatura ${idx + 1}`} />
                      </button>
                    ))}

                    <label
                      htmlFor="modal-add-photos"
                      className="rm-thumb-add"
                      title="Adicionar mais fotos"
                    >
                      +
                    </label>
                  </div>

                  {currentPhoto && (
                    <div className="rm-photo-actions">
                      <button
                        type="button"
                        className="rm-btn-ocr"
                        disabled={lendoPlaca}
                        onClick={() => analisarPlaca(currentPhoto)}
                      >
                        Ler placa
                      </button>
                      <button
                        type="button"
                        className="rm-btn-remove-current"
                        disabled={lendoPlaca}
                        onClick={() => handleRemovePhoto(activePhotoIdx)}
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
                    </div>
                  )}
                </div>

                <input
                  type="file"
                  id="modal-add-photos"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handleAddPhotos}
                  disabled={lendoPlaca}
                  style={{ display: 'none' }}
                />
              </div>

              {/* INDICADORES (BOLINHAS) */}
              {totalFotos > 1 && (
                <div className="rm-dots">
                  {form.fotos.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`rm-dot ${
                        idx === activePhotoIdx ? 'active' : ''
                      }`}
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`Ir para foto ${idx + 1}`}
                    />
                  ))}
                </div>
              )}

              {/* INFORMAÇÕES DA FICHA */}
              <div className="rm-info-card">
                <div className="rm-info-header">
                  <div className="rm-info-title-group">
                    <span className="rm-info-badge-icon">i</span>
                    <h4>Informações da Ficha</h4>
                  </div>
                  <div className="rm-sub-pill">
                    <span>
                      {form.subestacao
                        ? `Dados da ${form.subestacao}`
                        : 'Preencha os dados'}
                    </span>
                  </div>
                </div>

                <div className="rm-fields-grid">
                  {/* SUBESTAÇÃO */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-subestacao">Subestação *</label>
                      <input
                        ref={subestacaoInputRef}
                        type="text"
                        id="relay-subestacao"
                        list="obras-datalist"
                        className="form-control rm-input"
                        placeholder="Ex: SE VIRADOURO"
                        value={form.subestacao}
                        onChange={(e) =>
                          setForm({ ...form, subestacao: e.target.value })
                        }
                        disabled={lendoPlaca}
                        required
                      />
                      <datalist id="obras-datalist">
                        {obras.map((obra) => (
                          <option key={obra} value={obra} />
                        ))}
                      </datalist>
                      <div className="quick-obras">
                        {obras.slice(0, 6).map((obra) => (
                          <button
                            key={obra}
                            type="button"
                            className="chip-obra"
                            disabled={lendoPlaca}
                            onClick={() =>
                              setForm({ ...form, subestacao: obra })
                            }
                          >
                            {obra}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* SITUAÇÃO / STATUS */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <div className="rm-status-label-row">
                        <label htmlFor="relay-status">Situação / Status</label>
                        <span className="rm-status-pill-preview">
                          <span
                            className="rm-status-dot"
                            style={{
                              backgroundColor: getStatusDotColor(form.status),
                            }}
                          />
                        </span>
                      </div>
                      <input
                        type="text"
                        id="relay-status"
                        list="status-datalist"
                        className="form-control rm-input"
                        placeholder="Ex: Em Estoque, Em Operação..."
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                      <datalist id="status-datalist">
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} />
                        ))}
                      </datalist>
                      <div className="quick-obras">
                        {STATUS_OPTIONS.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className="chip-obra"
                            disabled={lendoPlaca}
                            onClick={() => setForm({ ...form, status: st })}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* BAY */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-bay">Bay</label>
                      <input
                        type="text"
                        id="relay-bay"
                        className="form-control rm-input"
                        placeholder="Ex: Alimentador 03 / +P02"
                        value={form.bay}
                        onChange={(e) =>
                          setForm({ ...form, bay: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* Nº OP. */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-numop">Nº Op.</label>
                      <input
                        type="text"
                        id="relay-numop"
                        className="form-control rm-input"
                        placeholder="Ex: 52-01 / 87T-01"
                        value={form.numOp}
                        onChange={(e) =>
                          setForm({ ...form, numOp: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* EQUIPAMENTO */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-equipamento">Equipamento</label>
                      <input
                        type="text"
                        id="relay-equipamento"
                        className="form-control rm-input"
                        placeholder="Ex: Relé de Proteção / Disjuntor"
                        value={form.equipamento}
                        onChange={(e) =>
                          setForm({ ...form, equipamento: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* MARCA */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-marca">Marca</label>
                      <input
                        type="text"
                        id="relay-marca"
                        className="form-control rm-input"
                        placeholder="Ex: SEL, ABB, Siemens, GE"
                        value={form.marca}
                        onChange={(e) =>
                          setForm({ ...form, marca: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* TIPO */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-tipo">Tipo</label>
                      <input
                        type="text"
                        id="relay-tipo"
                        className="form-control rm-input"
                        placeholder="Ex: Sobrecorrente / Diferencial"
                        value={form.tipo}
                        onChange={(e) =>
                          setForm({ ...form, tipo: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* MODELO */}
                  <div className="rm-field-block">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-modelo">Modelo</label>
                      <input
                        type="text"
                        id="relay-modelo"
                        className="form-control rm-input"
                        placeholder="Ex: SEL-751 / REF615"
                        value={form.modelo}
                        onChange={(e) =>
                          setForm({ ...form, modelo: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* Nº SÉRIE */}
                  <div className="rm-field-block rm-field-full">
                    <FieldIcon>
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
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-numserie">Nº Série</label>
                      <input
                        type="text"
                        id="relay-numserie"
                        className="form-control rm-input"
                        placeholder="Ex: 1182940021"
                        value={form.numSerie}
                        onChange={(e) =>
                          setForm({ ...form, numSerie: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>

                  {/* OBSERVAÇÃO */}
                  <div className="rm-field-block rm-field-full">
                    <FieldIcon>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </FieldIcon>
                    <div className="rm-field-content">
                      <label htmlFor="relay-observacao">Observação</label>
                      <textarea
                        id="relay-observacao"
                        className="form-control rm-input"
                        rows={2}
                        placeholder="Anotações técnicas, IP, grupo de ajuste..."
                        value={form.observacao}
                        onChange={(e) =>
                          setForm({ ...form, observacao: e.target.value })
                        }
                        disabled={lendoPlaca}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RODAPÉ */}
            <div className="modal-footer rm-modal-footer">
              <div className="rm-footer-left">
                <span className="rm-footer-count">
                  {totalFotos === 1
                    ? '1 foto no total'
                    : `${totalFotos} fotos no total`}
                </span>
                {totalFotos > 1 && (
                  <button
                    type="button"
                    className="rm-link-clear-all"
                    onClick={handleRemoveAllPhotos}
                    disabled={lendoPlaca}
                  >
                    Limpar todas
                  </button>
                )}
              </div>

              <div className="rm-footer-actions">
                <button
                  type="button"
                  className="btn-cancel rm-btn-cancel"
                  onClick={onClose}
                  disabled={lendoPlaca}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-save rm-btn-save"
                  disabled={saving || lendoPlaca}
                >
                  {saving ? 'Salvando...' : 'Salvar Ficha'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* OVERLAY DE CARREGAMENTO ENQUANTO LÊ A PLACA */}
      {lendoPlaca && (
        <div className="ocr-loading-overlay">
          <div className="ocr-spinner-wrapper">
            <div className="ocr-spinner-ring" />
            <div className="ocr-logo-circle">
              <img src="/img/background-removed.png" alt="CPFL Paulista" />
            </div>
          </div>
          <p className="ocr-loading-text">
            Lendo placa{ocrProgresso > 0 ? `... ${ocrProgresso}%` : '...'}
          </p>
        </div>
      )}
    </>
  );
}