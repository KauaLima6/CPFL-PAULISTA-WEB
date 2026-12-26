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
  const [tipo, setTipo] = useState("Comissionamento");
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
      setDestino(sub); // já pré-preenche igual (pode mudar ou manter a mesma)
    }
  }

  function resetForm() {
    setSelectedRelayId("");
    setOrigem("");
    setDestino("");
    setTipo("Comissionamento");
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
    if (!selectedRelayId || !origem || !destino || !dataProgramada) {
      showToast?.("Preencha o relé, a subestação, o destino e a data.");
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
        <img src="/img/frase.jpeg" alt="" className="mv-hero-bg" />
        <div className="mv-hero-overlay" />
        <div className="mv-hero-content">
          <div className="mv-hero-left">
            <div className="mv-hero-icon">
              <svg
                width="34"
                height="34"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="17" rx="3" />
                <path d="M8 2v4M16 2v4M3 9h18" strokeLinecap="round" />
                <circle cx="16.5" cy="16.5" r="3" />
                <path d="M16.5 15.2v1.3l1 .6" strokeLinecap="round" />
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
            <div className="mv-kpi-card">
              <div className="mv-kpi-icon blue">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.1"
                >
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <path d="M8 2v4M16 2v4M3 9h18" strokeLinecap="round" />
                </svg>
              </div>
              <div className="mv-kpi-info">
                <strong>{stats.total}</strong>
                <span>Manutenções Programadas</span>
              </div>
              <svg
                className="mv-spark"
                viewBox="0 0 80 30"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 26 C20 22, 34 12, 52 16 C64 19, 72 10, 78 6"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  fill="none"
                />
              </svg>
            </div>

            <div className="mv-kpi-card">
              <div className="mv-kpi-icon cyan">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2DD4BF"
                  strokeWidth="2.1"
                >
                  <path
                    d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2-2.8z"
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
                viewBox="0 0 80 30"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 26 C22 24, 34 14, 50 18 C64 21, 70 12, 78 8"
                  stroke="#2DD4BF"
                  strokeWidth="2.2"
                  fill="none"
                />
              </svg>
            </div>

            <div className="mv-kpi-card">
              <div className="mv-kpi-icon amber">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#FBBF24">
                  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 10.4 3.2 1.9-1 1.7L11 13.5V7h2v5.4Z" />
                </svg>
              </div>
              <div className="mv-kpi-info">
                <strong>{stats.aguardando}</strong>
                <span>Aguardando Execução</span>
              </div>
              <svg
                className="mv-spark"
                viewBox="0 0 80 30"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 25 C18 22, 30 16, 48 18 C62 20, 70 12, 78 7"
                  stroke="#FBBF24"
                  strokeWidth="2.2"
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

        {/* Painel direito: Formulário */}
        <aside className="mv-form-card">
          <div className="mv-form-header">
            <div className="mv-form-title">
              <div className="mv-hero-icon small">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.1"
                >
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <path d="M8 2v4M16 2v4M3 9h18" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <h3>Programar Manutenção</h3>
                <span>Defina os detalhes da manutenção do relé</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mv-form">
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
                      {r.numOp || r.modelo || r.equipamento || `Relé ${r.id}`} —{" "}
                      {r.subestacao}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mv-field">
                <span>Subestação</span>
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
              </label>
            </div>

            <div className="mv-field-row">
              <label className="mv-field">
                <span>Mover para</span>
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
              </label>
            </div>

            <div className="mv-field-row">
              <label className="mv-field">
                <span>Data Programada</span>
                <input
                  type="date"
                  value={dataProgramada}
                  onChange={(e) => setDataProgramada(e.target.value)}
                  required
                />
              </label>

              <label className="mv-field">
                <span>Horário (Opcional)</span>
                <input
                  type="time"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                />
              </label>
            </div>

            <label className="mv-field">
              <span>Observações</span>
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Ex: Comissionamento após manutenção preventiva."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
              <small className="mv-char-count">{observacoes.length}/500</small>
            </label>

            <div className="mv-form-actions">
              <button
                type="button"
                className="mv-btn-cancel"
                onClick={resetForm}
              >
                ✕ Cancelar
              </button>
              <button
                type="submit"
                className="mv-btn-submit"
                disabled={saving || !canEdit}
              >
                {saving ? "Agendando..." : "✓ Agendar Manutenção"}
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