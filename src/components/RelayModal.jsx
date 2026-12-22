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
  const subestacaoInputRef = useRef(null);
  const initialPhotoReadRef = useRef(null);

  async function analisarPlaca(imagem) {
    if (!imagem || lendoPlaca) return;

    setLendoPlaca(true);
    setOcrProgresso(0);

    try {
      const dados = await lerDadosDaPlaca(imagem, setOcrProgresso);
      const preenchidos = [];

      setForm((prev) => {
        const next = { ...prev };

        if (dados.numeroSerie && !prev.numSerie) {
          next.numSerie = dados.numeroSerie;
          preenchidos.push('Nº série');
        }
        if (dados.modelo && !prev.modelo) {
          next.modelo = dados.modelo;
          preenchidos.push('Modelo');
        }
        if (dados.fabricante && !prev.marca) {
          next.marca = dados.fabricante;
          preenchidos.push('Marca');
        }

        return next;
      });

      if (preenchidos.length > 0) {
        showToast(`✅ Preenchido automaticamente: ${preenchidos.join(', ')}.`);
      } else {
        showToast(
          'Nenhum campo reconhecido na foto. Confira se a placa está nítida e de perto.'
        );
      }
    } catch (err) {
      console.error('Erro ao ler a placa:', err);
      showToast('❌ Erro ao ler os dados da foto.');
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

      setForm((prev) => ({
        ...prev,
        fotos: [...prev.fotos, ...novasFotos],
      }));

      // Lê a imagem original (sem redução) para maior precisão no OCR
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
    setForm((prev) => ({
      ...prev,
      fotos: prev.fotos.filter((_, idx) => idx !== indexToRemove),
    }));
    showToast('Foto removida.');
  }

  function handleRemoveAllPhotos() {
    setForm((prev) => ({
      ...prev,
      fotos: [],
    }));
    showToast('Todas as fotos foram removidas.');
  }

  async function handleSubmit(e) {
    e.preventDefault();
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

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <div className="modal-header">
          <h3>
            {relay
              ? `Editar Equipamento — ${relay.subestacao}`
              : 'Cadastrar Equipamento'}
          </h3>
          <button type="button" className="btn-close-modal" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* 1. SUBESTAÇÃO (Único obrigatório) */}
            <div className="form-group">
              <label htmlFor="relay-subestacao">Subestação *</label>
              <input
                ref={subestacaoInputRef}
                type="text"
                id="relay-subestacao"
                list="obras-datalist"
                className="form-control"
                placeholder="Digite o nome da Subestação (Ex: SE VIRADOURO)"
                value={form.subestacao}
                onChange={(e) =>
                  setForm({ ...form, subestacao: e.target.value })
                }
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
                    onClick={() => setForm({ ...form, subestacao: obra })}
                  >
                    {obra}
                  </button>
                ))}
              </div>
            </div>

            {/* SITUAÇÃO / ESTOQUE */}
            <div className="form-group">
              <label htmlFor="relay-status">Situação / Status</label>
              <input
                type="text"
                id="relay-status"
                list="status-datalist"
                className="form-control"
                placeholder="Ex: Em Estoque, Em Operação, Em Manutenção..."
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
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
                    onClick={() => setForm({ ...form, status: st })}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* BAY e Nº OP. */}
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="relay-bay">Bay</label>
                <input
                  type="text"
                  id="relay-bay"
                  className="form-control"
                  placeholder="Ex: Alimentador 03 / +P02"
                  value={form.bay}
                  onChange={(e) => setForm({ ...form, bay: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="relay-numop">Nº Op.</label>
                <input
                  type="text"
                  id="relay-numop"
                  className="form-control"
                  placeholder="Ex: 52-01 / 87T-01"
                  value={form.numOp}
                  onChange={(e) => setForm({ ...form, numOp: e.target.value })}
                />
              </div>
            </div>

            {/* EQUIPAMENTO e MARCA */}
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="relay-equipamento">Equipamento</label>
                <input
                  type="text"
                  id="relay-equipamento"
                  className="form-control"
                  placeholder="Ex: Relé de Proteção / Disjuntor"
                  value={form.equipamento}
                  onChange={(e) =>
                    setForm({ ...form, equipamento: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label htmlFor="relay-marca">Marca</label>
                <input
                  type="text"
                  id="relay-marca"
                  className="form-control"
                  placeholder="Ex: SEL, ABB, Siemens, GE"
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                />
              </div>
            </div>

            {/* TIPO e MODELO */}
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="relay-tipo">Tipo</label>
                <input
                  type="text"
                  id="relay-tipo"
                  className="form-control"
                  placeholder="Ex: Sobrecorrente / Diferencial"
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="relay-modelo">Modelo</label>
                <input
                  type="text"
                  id="relay-modelo"
                  className="form-control"
                  placeholder="Ex: SEL-751 / REF615"
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                />
              </div>
            </div>

            {/* Nº SÉRIE */}
            <div className="form-group">
              <label htmlFor="relay-numserie">Nº série</label>
              <input
                type="text"
                id="relay-numserie"
                className="form-control"
                placeholder="Ex: 1182940021"
                value={form.numSerie}
                onChange={(e) => setForm({ ...form, numSerie: e.target.value })}
              />
            </div>

            {/* OBSERVAÇÃO */}
            <div className="form-group">
              <label htmlFor="relay-observacao">Observação</label>
              <textarea
                id="relay-observacao"
                className="form-control"
                rows={2}
                placeholder="Anotações técnicas, IP, grupo de ajuste..."
                value={form.observacao}
                onChange={(e) =>
                  setForm({ ...form, observacao: e.target.value })
                }
              />
            </div>

            {/* FOTOS */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Fotos ({form.fotos.length})</label>
              <div className="photo-upload-box">
                <div className="photo-upload-actions">
                  <label
                    htmlFor="modal-add-photos"
                    className="btn-add-photo-label"
                  >
                    + Adicionar Mais Fotos
                  </label>

                  {form.fotos.length > 0 && (
                    <button
                      type="button"
                      className="btn-clear-all-photos"
                      onClick={handleRemoveAllPhotos}
                    >
                      Remover todas
                    </button>
                  )}
                </div>

                {lendoPlaca && (
                  <p
                    style={{
                      fontSize: 13,
                      color: '#0b5ed7',
                      margin: '8px 0 4px',
                      fontWeight: 500,
                    }}
                  >
                    Lendo dados da placa... {ocrProgresso}%
                  </p>
                )}

                <input
                  type="file"
                  id="modal-add-photos"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handleAddPhotos}
                  style={{ display: 'none' }}
                />

                {form.fotos.length === 0 ? (
                  <p className="photo-hint">Nenhuma foto anexada.</p>
                ) : (
                  <div className="photos-gallery-grid">
                    {form.fotos.map((src, idx) => (
                      <div key={idx} className="photo-thumb-card">
                        <div className="photo-thumb-item">
                          <img src={src} alt={`Foto ${idx + 1}`} />
                        </div>
                        <button
                          type="button"
                          className="btn-remove-photo-text"
                          style={{ color: '#0b5ed7', marginBottom: 4 }}
                          disabled={lendoPlaca}
                          onClick={() => analisarPlaca(src)}
                        >
                          {lendoPlaca ? 'Lendo...' : 'Ler placa'}
                        </button>
                        <button
                          type="button"
                          className="btn-remove-photo-text"
                          onClick={() => handleRemovePhoto(idx)}
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}