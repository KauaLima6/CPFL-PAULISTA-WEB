import { useEffect, useRef, useState } from "react";
import { STATUS_OPTIONS, resizeMultipleImageFiles } from "../utils/helpers";
import { lerDadosDaPlaca } from "../utils/lerPlaca";

const EMPTY_FORM = {
  subestacao: "",
  status: "",
  bay: "",
  numOp: "",
  equipamento: "",
  marca: "",
  tipo: "",
  modelo: "",
  numSerie: "",
  observacao: "",
  fotos: [],
};

const READABLE_FIELDS = [
  "subestacao",
  "bay",
  "numOp",
  "equipamento",
  "marca",
  "tipo",
  "modelo",
  "numSerie",
];

const MAX_PHOTOS = 5;

function StatusChipIcon({ status = "" }) {
  const s = status.toLowerCase();
  if (s.includes("estoque")) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  if (s.includes("operação") || s.includes("operacao")) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    );
  }
  if (s.includes("comissionamento")) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    );
  }
  if (s.includes("manutenção") || s.includes("manutencao")) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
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
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [openDropdown, setOpenDropdown] = useState(null); // 'subestacao' | 'status' | null

  const subestacaoInputRef = useRef(null);
  const subestacaoWrapRef = useRef(null);
  const statusWrapRef = useRef(null);
  const initialPhotoReadRef = useRef(null);
  const ocrTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (ocrTimerRef.current) clearInterval(ocrTimerRef.current);
    };
  }, []);

  // Congela a rolagem da tela de fundo enquanto o modal estiver aberto
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Fecha o modal com a tecla Esc (igual ao botão X)
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape" && !lendoPlaca) {
        setOpenDropdown(null);
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, lendoPlaca, onClose]);

  // Fecha as listas suspensas ao clicar fora delas
  useEffect(() => {
    if (!openDropdown) return;
    function onClickOutside(e) {
      if (
        openDropdown === "subestacao" &&
        subestacaoWrapRef.current &&
        !subestacaoWrapRef.current.contains(e.target)
      ) {
        setOpenDropdown(null);
      }
      if (
        openDropdown === "status" &&
        statusWrapRef.current &&
        !statusWrapRef.current.contains(e.target)
      ) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [openDropdown]);

  async function analisarPlaca(imagem) {
    if (!imagem || lendoPlaca) return;

    if (ocrTimerRef.current) clearInterval(ocrTimerRef.current);

    setLendoPlaca(true);
    setOcrProgresso(0);

    let progressoAtual = 0;

    ocrTimerRef.current = setInterval(() => {
      progressoAtual = Math.min(
        95,
        progressoAtual + (progressoAtual < 60 ? 7 : 3),
      );
      setOcrProgresso(progressoAtual);
    }, 90);

    const atualizarProgressoReal = (valor) => {
      const numero = Math.round(Number(valor) || 0);
      if (numero > progressoAtual) {
        progressoAtual = Math.min(95, numero);
        setOcrProgresso(progressoAtual);
      }
    };

    try {
      const dados = await lerDadosDaPlaca(imagem, atualizarProgressoReal);

      if (ocrTimerRef.current) {
        clearInterval(ocrTimerRef.current);
        ocrTimerRef.current = null;
      }

      setOcrProgresso(100);
      await new Promise((resolve) => setTimeout(resolve, 180));

      const encontrouDados = READABLE_FIELDS.some((campo) =>
        Boolean(String(dados?.[campo] || "").trim()),
      );

      if (!encontrouDados) {
        showToast("❌ Falha ao ler foto.");
        return;
      }

      setForm((prev) => {
        const next = { ...prev };

        READABLE_FIELDS.forEach((campo) => {
          const valor = String(dados?.[campo] || "").trim();
          if (valor && !prev[campo]) {
            next[campo] = valor;
          }
        });

        return next;
      });
    } catch (err) {
      console.error("Erro ao ler a placa:", err);
      showToast("❌ " + (err?.message || "Falha ao ler foto."));
    } finally {
      if (ocrTimerRef.current) {
        clearInterval(ocrTimerRef.current);
        ocrTimerRef.current = null;
      }
      setLendoPlaca(false);
      setOcrProgresso(0);
    }
  }

  useEffect(() => {
    if (!isOpen) {
      initialPhotoReadRef.current = null;
      setOpenDropdown(null);
      return;
    }

    setSelectedPhotoIdx(0);
    setOpenDropdown(null);

    if (relay) {
      setForm({
        subestacao: relay.subestacao || "",
        status: relay.status || "Em Estoque",
        bay: relay.bay || "",
        numOp: relay.numOp || "",
        equipamento: relay.equipamento || "",
        marca: relay.marca || "",
        tipo: relay.tipo || "",
        modelo: relay.modelo || "",
        numSerie: relay.numSerie || "",
        observacao: relay.observacao || "",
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

  const safePhotoIdx =
    selectedPhotoIdx >= form.fotos.length ? 0 : selectedPhotoIdx;

  // Filtra as opções enquanto o usuário digita; se coincidir exatamente com um item, mostra todas
  const subestacaoQuery = form.subestacao.trim().toLowerCase();
  const subestacaoExactMatch = obras.some(
    (o) => o.trim().toLowerCase() === subestacaoQuery,
  );
  const filteredObras =
    !subestacaoQuery || subestacaoExactMatch
      ? obras
      : obras.filter((o) => o.toLowerCase().includes(subestacaoQuery));

  const statusQuery = form.status.trim().toLowerCase();
  const statusExactMatch = STATUS_OPTIONS.some(
    (st) => st.trim().toLowerCase() === statusQuery,
  );
  const filteredStatuses =
    !statusQuery || statusExactMatch
      ? STATUS_OPTIONS
      : STATUS_OPTIONS.filter((st) => st.toLowerCase().includes(statusQuery));

  async function handleAddPhotos(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const firstFile = files[0];
    const eraPrimeiraFoto = form.fotos.length === 0;

    try {
      const remaining = MAX_PHOTOS - form.fotos.length;
      if (remaining <= 0) {
        showToast(`Limite máximo de ${MAX_PHOTOS} fotos atingido.`);
        return;
      }

      const novasFotos = await resizeMultipleImageFiles(files);
      if (novasFotos.length === 0) {
        showToast("Selecione apenas arquivos de imagem.");
        return;
      }

      const fotosLimitadas = novasFotos.slice(0, remaining);
      if (novasFotos.length > remaining) {
        showToast(
          `Apenas ${remaining} foto(s) adicionada(s) (máximo ${MAX_PHOTOS}).`,
        );
      }

      setForm((prev) => {
        const updated = [...prev.fotos, ...fotosLimitadas];
        setSelectedPhotoIdx(updated.length - 1);
        return {
          ...prev,
          fotos: updated,
        };
      });

      if (eraPrimeiraFoto && firstFile && firstFile.type.startsWith("image/")) {
        analisarPlaca(firstFile);
      }
    } catch (err) {
      showToast("❌ " + err.message);
    } finally {
      e.target.value = "";
    }
  }

  function handleRemovePhoto(indexToRemove) {
    setForm((prev) => {
      const nextFotos = prev.fotos.filter((_, idx) => idx !== indexToRemove);
      setSelectedPhotoIdx((curr) => {
        if (nextFotos.length === 0) return 0;
        if (indexToRemove < curr) return curr - 1;
        if (curr >= nextFotos.length) return nextFotos.length - 1;
        return curr;
      });
      return {
        ...prev,
        fotos: nextFotos,
      };
    });
    showToast("Foto removida.");
  }

  function handleRemoveAllPhotos() {
    setForm((prev) => ({
      ...prev,
      fotos: [],
    }));
    setSelectedPhotoIdx(0);
    showToast("Todas as fotos foram removidas.");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (lendoPlaca) return;

    if (!form.subestacao.trim()) {
      showToast("Informe o nome da Subestação.");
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
    <>
      <div className="modal-backdrop">
        <div className="modal-box cm-modal-box">
          {/* CABEÇALHO */}
          <div className="cm-modal-header">
            <div className="cm-header-left">
              <div className="cm-header-icon">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
              <div className="cm-header-titles">
                <h3>
                  {relay
                    ? `Editar Equipamento — ${relay.subestacao}`
                    : "Cadastrar Equipamento"}
                </h3>
                <span>Preencha os dados do equipamento para continuar</span>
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
            <div className="cm-modal-body">
              {/* 1. SUBESTAÇÃO (CAMPO COM LISTA SUSPENSA) */}
              <div ref={subestacaoWrapRef} className="cm-dropdown-container">
                <label htmlFor="relay-subestacao" className="cm-section-label">
                  Subestação *
                </label>

                <div className="cm-input-wrap">
                  <span className="cm-input-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                  <input
                    ref={subestacaoInputRef}
                    type="text"
                    id="relay-subestacao"
                    className="form-control"
                    placeholder="Selecione ou digite a Subestação (Ex: SE VIRADOURO)"
                    autoComplete="off"
                    value={form.subestacao}
                    onFocus={() => setOpenDropdown("subestacao")}
                    onClick={() => setOpenDropdown("subestacao")}
                    onChange={(e) => {
                      setForm({ ...form, subestacao: e.target.value });
                      setOpenDropdown("subestacao");
                    }}
                    disabled={lendoPlaca}
                    required
                  />
                  <button
                    type="button"
                    className={`cm-input-chevron-btn ${openDropdown === "subestacao" ? "open" : ""}`}
                    tabIndex={-1}
                    disabled={lendoPlaca}
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === "subestacao" ? null : "subestacao",
                      )
                    }
                    aria-label="Mostrar subestações"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {openDropdown === "subestacao" && !lendoPlaca && (
                  <ul className="cm-dropdown-list" role="listbox">
                    {filteredObras.length > 0 ? (
                      filteredObras.map((obra) => {
                        const isActive =
                          form.subestacao.trim().toLowerCase() ===
                          obra.trim().toLowerCase();
                        return (
                          <li key={obra}>
                            <button
                              type="button"
                              className={`cm-dropdown-item ${isActive ? "active" : ""}`}
                              onClick={() => {
                                setForm({ ...form, subestacao: obra });
                                setOpenDropdown(null);
                              }}
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                              </svg>
                              <span>{obra}</span>
                            </button>
                          </li>
                        );
                      })
                    ) : (
                      <li className="cm-dropdown-empty">
                        Nenhuma subestação encontrada — continue digitando para
                        cadastrar nova.
                      </li>
                    )}
                  </ul>
                )}
              </div>

              {/* 2. SITUAÇÃO / STATUS (CAMPO COM LISTA SUSPENSA) */}
              <div ref={statusWrapRef} className="cm-dropdown-container">
                <label htmlFor="relay-status" className="cm-section-label">
                  Situação / Status
                </label>

                <div className="cm-input-wrap">
                  <span className="cm-input-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    id="relay-status"
                    className="form-control"
                    placeholder="Selecione ou digite a situação (Ex: Em estoque)"
                    autoComplete="off"
                    value={form.status}
                    onFocus={() => setOpenDropdown("status")}
                    onClick={() => setOpenDropdown("status")}
                    onChange={(e) => {
                      setForm({ ...form, status: e.target.value });
                      setOpenDropdown("status");
                    }}
                    disabled={lendoPlaca}
                  />
                  <button
                    type="button"
                    className={`cm-input-chevron-btn ${openDropdown === "status" ? "open" : ""}`}
                    tabIndex={-1}
                    disabled={lendoPlaca}
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === "status" ? null : "status",
                      )
                    }
                    aria-label="Mostrar opções de status"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {openDropdown === "status" && !lendoPlaca && (
                  <ul className="cm-dropdown-list" role="listbox">
                    {filteredStatuses.length > 0 ? (
                      filteredStatuses.map((st) => {
                        const isActive =
                          form.status.trim().toLowerCase() ===
                          st.trim().toLowerCase();
                        return (
                          <li key={st}>
                            <button
                              type="button"
                              className={`cm-dropdown-item ${isActive ? "active" : ""}`}
                              onClick={() => {
                                setForm({ ...form, status: st });
                                setOpenDropdown(null);
                              }}
                            >
                              <StatusChipIcon status={st} />
                              <span>{st}</span>
                            </button>
                          </li>
                        );
                      })
                    ) : (
                      <li className="cm-dropdown-empty">
                        Nenhum status encontrado — continue digitando para usar
                        personalizado.
                      </li>
                    )}
                  </ul>
                )}
              </div>

              {/* 3. GRADE DE CAMPOS */}
              <div className="cm-fields-grid">
                {/* BAY */}
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 17 12 22 22 17" />
                      <polyline points="2 12 12 17 22 12" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-bay">Bay</label>
                    <input
                      type="text"
                      id="relay-bay"
                      className="form-control"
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
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="4" y1="9" x2="20" y2="9" />
                      <line x1="4" y1="15" x2="20" y2="15" />
                      <line x1="10" y1="3" x2="8" y2="21" />
                      <line x1="16" y1="3" x2="14" y2="21" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-numop">Nº Op.</label>
                    <input
                      type="text"
                      id="relay-numop"
                      className="form-control"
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
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-equipamento">Equipamento</label>
                    <input
                      type="text"
                      id="relay-equipamento"
                      className="form-control"
                      placeholder="Ex: Relé de Proteção"
                      value={form.equipamento}
                      onChange={(e) =>
                        setForm({ ...form, equipamento: e.target.value })
                      }
                      disabled={lendoPlaca}
                    />
                  </div>
                </div>

                {/* MARCA */}
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-marca">Marca</label>
                    <input
                      type="text"
                      id="relay-marca"
                      className="form-control"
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
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <polyline points="9 12 11 14 15 10" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-tipo">Tipo</label>
                    <input
                      type="text"
                      id="relay-tipo"
                      className="form-control"
                      placeholder="Ex: Proteção / Sobrecorrente"
                      value={form.tipo}
                      onChange={(e) =>
                        setForm({ ...form, tipo: e.target.value })
                      }
                      disabled={lendoPlaca}
                    />
                  </div>
                </div>

                {/* MODELO */}
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-modelo">Modelo</label>
                    <input
                      type="text"
                      id="relay-modelo"
                      className="form-control"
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
                <div className="cm-field-row">
                  <span className="cm-field-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="3" y1="5" x2="3" y2="19" />
                      <line x1="7" y1="5" x2="7" y2="19" />
                      <line x1="10" y1="5" x2="10" y2="19" />
                      <line x1="14" y1="5" x2="14" y2="19" />
                      <line x1="18" y1="5" x2="18" y2="19" />
                      <line x1="21" y1="5" x2="21" y2="19" />
                    </svg>
                  </span>
                  <div className="cm-field-body">
                    <label htmlFor="relay-numserie">Nº série</label>
                    <input
                      type="text"
                      id="relay-numserie"
                      className="form-control"
                      placeholder="Ex: 1182940021"
                      value={form.numSerie}
                      onChange={(e) =>
                        setForm({ ...form, numSerie: e.target.value })
                      }
                      disabled={lendoPlaca}
                    />
                  </div>
                </div>
              </div>

              {/* OBSERVAÇÃO */}
              <div
                className="cm-field-row"
                style={{ alignItems: "flex-start" }}
              >
                <span className="cm-field-icon" style={{ marginTop: 18 }}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                  </svg>
                </span>
                <div className="cm-field-body">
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
                    disabled={lendoPlaca}
                  />
                </div>
              </div>

              {/* 4. FOTOS */}
              <div className="cm-photos-card">
                <div className="cm-photos-header">
                  <div className="cm-photos-title">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    <span>Fotos ({form.fotos.length})</span>
                  </div>

                  <span className="cm-photos-limit">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <span>Máximo de {MAX_PHOTOS} fotos</span>
                  </span>
                </div>

                <input
                  type="file"
                  id="modal-add-photos"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handleAddPhotos}
                  disabled={lendoPlaca}
                  style={{ display: "none" }}
                />

                <div className="cm-photos-content">
                  <div className="cm-photos-thumbs">
                    {form.fotos.map((src, idx) => {
                      const isActive = idx === safePhotoIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`cm-thumb-box ${isActive ? "active" : ""}`}
                          onClick={() => setSelectedPhotoIdx(idx)}
                          title={`Selecionar foto ${idx + 1}`}
                        >
                          <img src={src} alt={`Foto ${idx + 1}`} />
                          {isActive && (
                            <span className="cm-thumb-check">✓</span>
                          )}
                        </button>
                      );
                    })}

                    {form.fotos.length < MAX_PHOTOS && (
                      <label
                        htmlFor="modal-add-photos"
                        className="cm-add-more-box"
                      >
                        <span className="cm-add-more-plus">+</span>
                        <span>Adicionar mais fotos</span>
                      </label>
                    )}
                  </div>

                  {form.fotos.length > 0 && (
                    <div className="cm-photos-actions">
                      <button
                        type="button"
                        className="cm-chip"
                        disabled={lendoPlaca}
                        onClick={() => analisarPlaca(form.fotos[safePhotoIdx])}
                        title="Ler dados da placa na foto selecionada"
                      >
                        Ler placa
                      </button>

                      <button
                        type="button"
                        className="cm-btn-remove-photo"
                        onClick={handleRemoveAllPhotos}
                        disabled={lendoPlaca}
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
                        <span>Remover todas</span>
                      </button>

                      <button
                        type="button"
                        className="cm-btn-remove-photo"
                        onClick={() => handleRemovePhoto(safePhotoIdx)}
                        disabled={lendoPlaca}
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
              </div>
            </div>

            {/* RODAPÉ */}
            <div className="cm-modal-footer">
              <button
                type="button"
                className="cm-btn-cancel"
                onClick={onClose}
                disabled={lendoPlaca}
              >
                <span>✕</span>
                <span>Cancelar</span>
              </button>

              <button
                type="submit"
                className="cm-btn-save"
                disabled={saving || lendoPlaca}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                <span>{saving ? "Salvando..." : "Salvar Equipamento"}</span>
              </button>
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
          <p className="ocr-loading-text">Lendo placa... {ocrProgresso}%</p>
        </div>
      )}
    </>
  );
}
