import { useMemo, useState } from "react";

const ACTION_TYPES = [
  "Comissionamento",
  "Manutenção",
  "Preventiva",
  "Corretiva",
  "Transferência",
];

const STATUS_FILTERS = ["Agendada", "Pendente", "Em Andamento", "Concluída"];

function formatDateBR(dateStr) {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

function getBadgeClass(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("agendada")) return "mv-badge-blue";
  if (s.includes("andamento")) return "mv-badge-cyan";
  if (s.includes("conclu")) return "mv-badge-green";
  return "mv-badge-amber";
}

export default function MaintenanceView({
  relays = [],
  allObras = [],
  maintenances = [],
  canEdit = false,
  onScheduleMaintenance,
  onUpdateMaintenanceStatus,
  onDeleteMaintenance,
  showToast,
}) {
  const [search, setSearch] = useState("");
  const [obraFilter, setObraFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("todos");
  const [page, setPage] = useState(1);
  const [viewingItem, setViewingItem] = useState(null);

  const [selectedRelayId, setSelectedRelayId] = useState("");
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [tipo, setTipo] = useState("");
  const [dataProgramada, setDataProgramada] = useState("");
  const [horario, setHorario] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [saving, setSaving] = useState(false);

  const pageSize = 5;

  const obraOptions = useMemo(() => {
    const fromRelays = relays
      .map((r) => (r.subestacao || "").trim().toUpperCase())
      .filter(Boolean);
    return Array.from(new Set([...allObras, ...fromRelays])).sort();
  }, [allObras, relays]);

  const stats = useMemo(() => {
    const total = maintenances.length;
    const emAndamento = maintenances.filter(
      (m) => m.status === "Em Andamento",
    ).length;
    const aguardando = maintenances.filter(
      (m) => m.status === "Agendada" || m.status === "Pendente",
    ).length;
    return { total, emAndamento, aguardando };
  }, [maintenances]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    return [...maintenances]
      .sort((a, b) => {
        const da = `${a.dataProgramada || "9999-99-99"} ${a.horario || "23:59"}`;
        const db = `${b.dataProgramada || "9999-99-99"} ${b.horario || "23:59"}`;
        return da.localeCompare(db);
      })
      .filter((m) => {
        const matchSearch =
          !q ||
          (m.relayTag || "").toLowerCase().includes(q) ||
          (m.relayModelo || "").toLowerCase().includes(q) ||
          (m.origem || "").toLowerCase().includes(q) ||
          (m.destino || "").toLowerCase().includes(q) ||
          (m.tipo || "").toLowerCase().includes(q);

        const matchObra =
          !obraFilter || m.origem === obraFilter || m.destino === obraFilter;

        const matchStatus = !statusFilter || m.status === statusFilter;

        let matchPeriod = true;
        if (periodFilter === "proximos") {
          matchPeriod = (m.dataProgramada || "") >= today;
        } else if (periodFilter === "passados") {
          matchPeriod = (m.dataProgramada || "") < today;
        }

        return matchSearch && matchObra && matchStatus && matchPeriod;
      });
  }, [maintenances, search, obraFilter, statusFilter, periodFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function handleSelectRelay(id) {
    setSelectedRelayId(id);
    const relay = relays.find((r) => String(r.id) === String(id));
    if (relay) {
      const sub = (relay.subestacao || "").trim().toUpperCase();
      setOrigem(sub);
      setDestino("");
    } else {
      setOrigem("");
      setDestino("");
    }
  }

  function resetForm() {
    setSelectedRelayId("");
    setOrigem("");
    setDestino("");
    setTipo("");
    setDataProgramada("");
    setHorario("");
    setObservacoes("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canEdit) {
      showToast?.("🔒 Apenas técnicos podem programar manutenções.");
      return;
    }
   if (!selectedRelayId || !origem || !destino || !tipo || !dataProgramada) {
  showToast?.("Preencha o relé, origem, destino, tipo de ação e a data.");
  return;
}

    const relay = relays.find((r) => String(r.id) === String(selectedRelayId));
    if (!relay) return;

    const relayTag =
      relay.numOp || relay.modelo || relay.equipamento || `ID ${relay.id}`;

    setSaving(true);
    try {
      await onScheduleMaintenance?.({
        relay,
        origem: origem.trim().toUpperCase(),
        destino: destino.trim().toUpperCase(),
        tipo,
        dataProgramada,
        horario: horario.trim(),
        observacoes: observacoes.trim(),
        relayTag,
        relayModelo: relay.modelo || "",
      });
      resetForm();
      setPage(1);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mv-page">
      {/* Banner superior */}
      <section className="mv-hero">
        <svg
          className="mv-hero-towers"
          viewBox="0 0 600 180"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <path
            d="M0 78 Q180 105 340 62 T600 52 M0 98 Q190 125 340 82 T600 74"
            stroke="#38BDF8"
            strokeOpacity="0.22"
            strokeWidth="1.4"
          />
          <g
            stroke="#7DD3FC"
            strokeOpacity="0.26"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M350 180 L368 42 L386 180 M355 140 L381 140 M359 108 L377 108 M363 78 L373 78" />
            <path d="M342 62 L394 62 M348 84 L388 84 M357 140 L377 108 M381 140 L359 108" />
            <path d="M475 180 L498 24 L521 180 M481 134 L515 134 M486 98 L510 98 M491 66 L505 66" />
            <path d="M462 50 L534 50 M470 76 L526 76 M483 134 L510 98 M515 134 L486 98" />
          </g>
        </svg>

        <div className="mv-hero-content">
          <div className="mv-hero-left">
            <div className="mv-hero-icon">
              <svg width="50" height="50" viewBox="0 0 28 28" fill="none">
                <rect
                  x="3"
                  y="5.5"
                  width="18.5"
                  height="17"
                  rx="3.2"
                  fill="#0EA5E9"
                  fillOpacity="0.14"
                  stroke="#38BDF8"
                  strokeWidth="2.1"
                />
                <path
                  d="M8.5 3v4.5M16 3v4.5M3 10.5h18.5"
                  stroke="#38BDF8"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <rect
                  x="6.5"
                  y="13.5"
                  width="2.6"
                  height="2.6"
                  rx="0.6"
                  fill="#38BDF8"
                />
                <rect
                  x="11"
                  y="13.5"
                  width="2.6"
                  height="2.6"
                  rx="0.6"
                  fill="#38BDF8"
                />
                <rect
                  x="6.5"
                  y="17.5"
                  width="2.6"
                  height="2.6"
                  rx="0.6"
                  fill="#38BDF8"
                />
                <circle
                  cx="20.5"
                  cy="20"
                  r="5.2"
                  fill="#062152"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <path
                  d="M20.5 17.5V20l1.8 1.1"
                  stroke="#38BDF8"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h1>
                Programar <span>Manutenção</span>
              </h1>
              <p>
                Gerencie as manutenções programadas dos relés de proteção,
                definindo movimentações, comissionamentos e prazos.
              </p>
            </div>
          </div>

          <img
            src="/img/background-removed.png"
            alt="CPFL Paulista"
            className="mv-hero-logo"
          />
        </div>
      </section>

      {/* Conteúdo principal: Esquerda (KPIs + Filtros + Tabela) | Direita (Formulário) */}
      <div className="mv-layout">
        <div className="mv-main-col">
          {/* 3 KPIs */}
          <section className="mv-kpi-grid">
            <div className="mv-kpi-card mv-kpi-blue">
              <div className="mv-kpi-icon blue">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="4.5"
                    width="18"
                    height="16.5"
                    rx="3"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 2.5v4M16 2.5v4M3 9.5h18"
                    stroke="#38BDF8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <rect
                    x="7"
                    y="12.5"
                    width="2.5"
                    height="2.5"
                    rx="0.6"
                    fill="#38BDF8"
                  />
                  <rect
                    x="11"
                    y="12.5"
                    width="2.5"
                    height="2.5"
                    rx="0.6"
                    fill="#38BDF8"
                  />
                  <rect
                    x="15"
                    y="12.5"
                    width="2.5"
                    height="2.5"
                    rx="0.6"
                    fill="#38BDF8"
                  />
                  <rect
                    x="7"
                    y="16.2"
                    width="2.5"
                    height="2.5"
                    rx="0.6"
                    fill="#38BDF8"
                  />
                  <rect
                    x="11"
                    y="16.2"
                    width="2.5"
                    height="2.5"
                    rx="0.6"
                    fill="#38BDF8"
                  />
                </svg>
              </div>
              <div className="mv-kpi-info">
                <strong>{stats.total}</strong>
                <span>Manutenções Programadas</span>
              </div>
              <svg
                className="mv-spark"
                viewBox="0 0 90 36"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="mvSpBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 30 C18 26, 30 14, 48 18 C62 21, 74 10, 88 6 L88 36 L2 36 Z"
                  fill="url(#mvSpBlue)"
                />
                <path
                  d="M2 30 C18 26, 30 14, 48 18 C62 21, 74 10, 88 6"
                  stroke="#38BDF8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>

            <div className="mv-kpi-card mv-kpi-cyan">
              <div className="mv-kpi-icon cyan">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M14.7 6.3a4.2 4.2 0 0 0-5.7 5.7L4 17l3 3 5-5a4.2 4.2 0 0 0 5.7-5.7l-2.5 2.5-2.6-2.6 2.1-2.9Z"
                    fill="#22D3EE"
                    fillOpacity="0.22"
                    stroke="#22D3EE"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="mv-kpi-info">
                <strong>{stats.emAndamento}</strong>
                <span>Em Andamento</span>
              </div>
              <svg
                className="mv-spark"
                viewBox="0 0 90 36"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="mvSpCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 30 C20 26, 36 16, 52 19 C66 22, 76 12, 88 7 L88 36 L2 36 Z"
                  fill="url(#mvSpCyan)"
                />
                <path
                  d="M2 30 C20 26, 36 16, 52 19 C66 22, 76 12, 88 7"
                  stroke="#22D3EE"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>

            <div className="mv-kpi-card mv-kpi-amber">
              <div className="mv-kpi-icon amber">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="12"
                    cy="12"
                    r="9.2"
                    fill="#FBBF24"
                    fillOpacity="0.18"
                    stroke="#FBBF24"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M12 7v5.2l3.4 2"
                    stroke="#FBBF24"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="mv-kpi-info">
                <strong>{stats.aguardando}</strong>
                <span>Aguardando Execução</span>
              </div>
              <svg
                className="mv-spark"
                viewBox="0 0 90 36"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="mvSpAmber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 29 C18 24, 34 15, 50 18 C64 21, 74 12, 88 6 L88 36 L2 36 Z"
                  fill="url(#mvSpAmber)"
                />
                <path
                  d="M2 29 C18 24, 34 15, 50 18 C64 21, 74 12, 88 6"
                  stroke="#FBBF24"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
          </section>

          {/* Barra de filtros */}
          <section className="mv-filters">
            <div className="mv-search-wrap">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2.2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                placeholder="Buscar por TAG, Modelo, Subestação..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              value={obraFilter}
              onChange={(e) => {
                setObraFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas as Subestações</option>
              {obraOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos os Status</option>
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={periodFilter}
              onChange={(e) => {
                setPeriodFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="todos">Todos os Períodos</option>
              <option value="proximos">Próximas</option>
              <option value="passados">Anteriores</option>
            </select>
          </section>

          {/* Tabela */}
          <section className="mv-table-card">
            <div className="mv-table-scroll">
              <table className="mv-table">
                <thead>
                  <tr>
                    <th>Data Programada</th>
                    <th>Relé (TAG)</th>
                    <th>De (Origem)</th>
                    <th>Para (Destino)</th>
                    <th>Tipo</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="mv-empty">
                        Nenhuma manutenção programada encontrada.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {formatDateBR(item.dataProgramada)}
                          {item.horario ? (
                            <small className="mv-hour"> {item.horario}</small>
                          ) : null}
                        </td>
                        <td className="mv-tag">{item.relayTag}</td>
                        <td>{item.origem}</td>
                        <td>{item.destino}</td>
                        <td>{item.tipo}</td>
                        <td>
                          <span
                            className={`mv-badge ${getBadgeClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="mv-eye-btn"
                            title="Ver detalhes"
                            onClick={() => setViewingItem(item)}
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.1"
                            >
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mv-pagination">
              <span>
                Mostrando{" "}
                {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} a{" "}
                {Math.min(currentPage * pageSize, filtered.length)} de{" "}
                {filtered.length} registros
              </span>

              <div className="mv-page-btns">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      className={num === currentPage ? "active" : ""}
                      onClick={() => setPage(num)}
                    >
                      {num}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Painel direito: Formulário em grade 2 - 2 - 2 */}
        <aside className="mv-form-card">
          <div className="mv-form-header">
            <div className="mv-form-title">
              <div className="mv-form-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="4.5"
                    width="16"
                    height="15"
                    rx="3"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  <path
                    d="M7 2.5v3.5M15 2.5v3.5M3 9h16"
                    stroke="#38BDF8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="17.5"
                    cy="17.5"
                    r="4.5"
                    fill="#072252"
                    stroke="#38BDF8"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M17.5 15.5v2l1.4 1"
                    stroke="#38BDF8"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h3>Programar Manutenção</h3>
                <span>Agendar nova movimentação</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mv-form">
            {/* Linha 1: Relé (TAG) | Subestação de Origem */}
            <div className="mv-field-row">
              <label className="mv-field">
                <span>Relé (TAG)</span>
                <select
                  value={selectedRelayId}
                  onChange={(e) => handleSelectRelay(e.target.value)}
                  required
                >
                  <option value="">Selecione o relé...</option>
                  {relays.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.numOp || r.modelo || r.equipamento || `Relé ${r.id}`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mv-field">
                <span>Subestação de Origem</span>
                <select
                  value={origem}
                  onChange={(e) => setOrigem(e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {obraOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <select
  value={tipo}
  onChange={(e) => setTipo(e.target.value)}
  required
>
  <option value="">Selecione...</option>
  {ACTION_TYPES.map((t) => (
    <option key={t} value={t}>
      {t}
    </option>
  ))}
</select>
              </label>
            </div>

            {/* Linha 2: Subestação de Destino | Tipo de Ação */}
            <div className="mv-field-row">
              <label className="mv-field">
                <span>Subestação de Destino</span>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {obraOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mv-field">
                <span>Tipo de Ação</span>
                <div className="mv-input-icon-wrap">
                  <svg
                    className="mv-input-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  >
                    <path
                      d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2-2.8z"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    required
                  >
                    {ACTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            </div>

            {/* Linha 3: Data Programada | Horário */}
            <div className="mv-field-row">
              <label className="mv-field">
                <span>Data Programada</span>
                <div className="mv-input-icon-wrap">
                  <svg
                    className="mv-input-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  >
                    <rect x="3" y="4" width="18" height="17" rx="2.5" />
                    <path d="M8 2v4M16 2v4M3 9h18" strokeLinecap="round" />
                  </svg>
                  <input
                    type="date"
                    value={dataProgramada}
                    onChange={(e) => setDataProgramada(e.target.value)}
                    required
                  />
                </div>
              </label>

              <label className="mv-field">
                <span>Horário</span>
                <div className="mv-input-icon-wrap">
                  <svg
                    className="mv-input-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path
                      d="M12 7v5l3 2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <input
                    type="time"
                    value={horario}
                    onChange={(e) => setHorario(e.target.value)}
                  />
                </div>
              </label>
            </div>

            {/* Observações */}
            <label className="mv-field">
              <span>Observações</span>
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Descreva os detalhes da movimentação ou manutenção..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
              <small className="mv-char-count">
                {observacoes.length}/500 caracteres
              </small>
            </label>

            {/* Botões */}
            <div className="mv-form-actions">
              <button
                type="button"
                className="mv-btn-cancel"
                onClick={resetForm}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="mv-btn-submit"
                disabled={saving || !canEdit}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {saving ? "Salvando..." : "Programar Manutenção"}
              </button>
            </div>
          </form>
        </aside>
      </div>

      {/* Modal de detalhes */}
      {viewingItem && (
        <div
          className="mv-modal-backdrop"
          onClick={() => setViewingItem(null)}
        >
          <div className="mv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mv-modal-head">
              <h3>Detalhes da Manutenção</h3>
              <button type="button" onClick={() => setViewingItem(null)}>
                ✕
              </button>
            </div>
            <div className="mv-modal-body">
              <p>
                <strong>Relé (TAG):</strong> {viewingItem.relayTag}
              </p>
              <p>
                <strong>Origem → Destino:</strong> {viewingItem.origem} →{" "}
                {viewingItem.destino}
              </p>
              <p>
                <strong>Tipo:</strong> {viewingItem.tipo}
              </p>
              <p>
                <strong>Data:</strong>{" "}
                {formatDateBR(viewingItem.dataProgramada)}
                {viewingItem.horario ? ` às ${viewingItem.horario}` : ""}
              </p>
              <p>
                <strong>Status:</strong> {viewingItem.status}
              </p>
              {viewingItem.observacoes && (
                <p>
                  <strong>Observações:</strong> {viewingItem.observacoes}
                </p>
              )}

              {canEdit && (
                <div className="mv-modal-actions">
                  <select
                    value={viewingItem.status}
                    onChange={(e) => {
                      const next = e.target.value;
                      onUpdateMaintenanceStatus?.(viewingItem.id, next);
                      setViewingItem((prev) => ({ ...prev, status: next }));
                    }}
                  >
                    {STATUS_FILTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="mv-btn-delete"
                    onClick={() => {
                      onDeleteMaintenance?.(viewingItem.id);
                      setViewingItem(null);
                    }}
                  >
                    Excluir
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}