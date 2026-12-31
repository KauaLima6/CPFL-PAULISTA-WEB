import { useMemo, useState } from "react";

const STATUS_COLORS = {
  "Em Operação": "#22C55E",
  "Em Comissionamento": "#F59E0B",
  "Em Manutenção": "#EF4444",
  "Reserva / Sobressalente": "#2563EB",
  "Em Estoque": "#7C3AED",
};

const BAR_COLORS = ["#10B981"];

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;

  const str = String(value).trim();

  // Formato brasileiro: DD/MM/YYYY ou DD/MM/YYYY HH:mm
  const brMatch = str.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:[,\sàs]+(\d{2}):(\d{2}))?/i,
  );
  if (brMatch) {
    const [, d, m, y, hh = "0", mm = "0"] = brMatch;
    const dt = new Date(
      Number(y),
      Number(m) - 1,
      Number(d),
      Number(hh),
      Number(mm),
    );
    return isNaN(dt.getTime()) ? null : dt;
  }

  const dt = new Date(str);
  return isNaN(dt.getTime()) ? null : dt;
}

function formatDateTime(value) {
  const dt = parseDateValue(value);
  if (!dt) return "—";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} - ${hh}:${min}`;
}

export default function ReportsView({ relays = [], allStatuses = [] }) {
  const [selectedSubestacao, setSelectedSubestacao] = useState("");
  const [showAllActivities, setShowAllActivities] = useState(false);

  const subestacoesList = useMemo(() => {
    const set = new Set(
      relays
        .map((r) => (r.subestacao || "").trim().toUpperCase())
        .filter(Boolean),
    );
    return Array.from(set).sort();
  }, [relays]);

  // KPIs de período (Hoje, 7 dias, Neste Mês, Total)
  const kpiStats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let hoje = 0;
    let seteDias = 0;
    let mes = 0;

    relays.forEach((r) => {
      const dt = parseDateValue(r.createdAt || r.updatedAt || r.editedAt);
      if (!dt) return;
      if (dt >= startOfToday) hoje += 1;
      if (dt >= sevenDaysAgo) seteDias += 1;
      if (dt >= startOfMonth) mes += 1;
    });

    const total = relays.length;
    const pct = (val) => (total > 0 ? Math.round((val / total) * 100) : 0);

    return {
      hoje,
      seteDias,
      mes,
      total,
      pctHoje: hoje > 0 ? pct(hoje) : 0,
      pctSeteDias: seteDias > 0 ? pct(seteDias) : 0,
      pctMes: mes > 0 ? pct(mes) : 0,
    };
  }, [relays]);

  // Distribuição por status (gráfico de rosca)
  const statusData = useMemo(() => {
    const counts = new Map();
    allStatuses.forEach((st) => {
      if (st) counts.set(st, 0);
    });

    relays.forEach((r) => {
      const st = (r.status || "Em Estoque").trim();
      counts.set(st, (counts.get(st) || 0) + 1);
    });

    const total = relays.length;
    return Array.from(counts.entries())
      .map(([label, count]) => ({
        label,
        count,
        percent: total > 0 ? (count / total) * 100 : 0,
        color: STATUS_COLORS[label] || "#64748B",
      }))
      .filter((item) => item.count > 0 || allStatuses.includes(item.label))
      .sort((a, b) => b.count - a.count);
  }, [relays, allStatuses]);

  // Cálculos SVG do Donut Chart
  const donutSegments = useMemo(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const total = relays.length;
    if (total === 0) return [];

    let offset = 0;
    return statusData
      .filter((s) => s.count > 0)
      .map((s) => {
        const dash = (s.count / total) * circumference;
        const seg = {
          ...s,
          dash,
          offset,
          circumference,
          radius,
        };
        offset += dash;
        return seg;
      });
  }, [statusData, relays.length]);

  // Relés por subestação
  const substationData = useMemo(() => {
    const map = new Map();
    relays.forEach((r) => {
      const name = (r.subestacao || "SUBESTAÇÃO NÃO INFORMADA")
        .trim()
        .toUpperCase();
      map.set(name, (map.get(name) || 0) + 1);
    });

    const total = relays.length;
    let items = Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    }));

    if (selectedSubestacao) {
      items = items.filter((item) => item.name === selectedSubestacao);
    }

    return items.sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    );
  }, [relays, selectedSubestacao]);

  // Últimas atividades (geradas a partir dos relés reais)
  const activities = useMemo(() => {
    const list = [];

    relays.forEach((r) => {
      const tag = r.numOp ? `TAG ${r.numOp}` : r.equipamento || "equipamento";
      const sub = r.subestacao ? `na ${r.subestacao}` : "";

      if (r.editedAt || r.editedBy) {
        list.push({
          id: `edit-${r.id}`,
          dateObj: parseDateValue(r.editedAt || r.updatedAt) || new Date(0),
          dateLabel: formatDateTime(r.editedAt || r.updatedAt),
          action: "Edição",
          badgeClass: "badge-edicao",
          details: `Atualização de dados do relé ${tag} ${sub}`.trim(),
        });
      }

      if (r.createdAt || r.updatedAt) {
        list.push({
          id: `create-${r.id}`,
          dateObj: parseDateValue(r.createdAt || r.updatedAt) || new Date(0),
          dateLabel: formatDateTime(r.createdAt || r.updatedAt),
          action: "Cadastro",
          badgeClass: "badge-cadastro",
          details: `Novo relé cadastrado ${sub || `(${tag})`}`.trim(),
        });
      }
    });

    list.sort((a, b) => b.dateObj - a.dateObj);
    return showAllActivities ? list : list.slice(0, 4);
  }, [relays, showAllActivities]);

  function handlePrintReport() {
    window.print();
  }

  return (
    <div className="reports-dashboard">
      {/* Barra superior (Desktop) com botão de Imprimir / PDF */}
      <div className="reports-top-actions">
        <button
          type="button"
          className="header-print-btn"
          onClick={handlePrintReport}
          title="Imprimir / Gerar PDF do Relatório"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>Imprimir / PDF</span>
        </button>
      </div>

      {/* Banner superior */}
      <section className="reports-hero-banner">
        <img
          src="/img/kaua.jpeg"
          alt="Segurança e Confiabilidade em cada detalhe da nossa rede"
          className="reports-hero-bg"
        />
        <div className="reports-hero-overlay" />
        <div className="reports-hero-content">
          <div className="reports-hero-bar" />
          <div>
            <h2 className="reports-hero-title">Segurança e Confiabilidade</h2>
            <p className="reports-hero-subtitle">
              em cada detalhe da nossa rede.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Cards de KPI */}
      <section className="reports-kpi-grid">
        <div className="r-kpi-card r-kpi-navy">
          <div className="r-kpi-icon">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path
                d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                strokeLinejoin="round"
              />
              <path
                d="M9 12l2 2 4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="r-kpi-text">
            <span className="r-kpi-label">Cadastrados Hoje</span>
            <div className="r-kpi-value-row">
              <strong>{kpiStats.hoje}</strong>
              <small className="r-kpi-trend">↑ +{kpiStats.pctHoje}%</small>
            </div>
          </div>
          <svg
            className="r-kpi-spark"
            viewBox="0 0 80 34"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 28 C12 26, 18 14, 28 20 C38 26, 46 18, 56 12 C66 6, 72 16, 78 6"
              stroke="rgba(125,211,252,0.55)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="r-kpi-card r-kpi-blue">
          <div className="r-kpi-icon">
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <rect x="3" y="4" width="18" height="17" rx="3" />
              <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" />
              <circle cx="8" cy="14" r="1" fill="currentColor" />
              <circle cx="12" cy="14" r="1" fill="currentColor" />
              <circle cx="16" cy="14" r="1" fill="currentColor" />
              <circle cx="8" cy="18" r="1" fill="currentColor" />
              <circle cx="12" cy="18" r="1" fill="currentColor" />
            </svg>
          </div>
          <div className="r-kpi-text">
            <span className="r-kpi-label">Últimos 7 Dias</span>
            <div className="r-kpi-value-row">
              <strong>{kpiStats.seteDias}</strong>
              <small className="r-kpi-trend">↑ +{kpiStats.pctSeteDias}%</small>
            </div>
          </div>
          <svg
            className="r-kpi-spark"
            viewBox="0 0 80 34"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 28 C14 26, 20 18, 30 22 C40 26, 48 16, 58 14 C68 12, 72 8, 78 4"
              stroke="rgba(186,230,253,0.65)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="r-kpi-card r-kpi-teal">
          <div className="r-kpi-icon">
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="r-kpi-text">
            <span className="r-kpi-label">Neste Mês</span>
            <div className="r-kpi-value-row">
              <strong>{kpiStats.mes}</strong>
              <small className="r-kpi-trend">↑ +{kpiStats.pctMes}%</small>
            </div>
          </div>
          <svg
            className="r-kpi-spark"
            viewBox="0 0 80 34"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 26 C12 24, 22 14, 34 18 C46 22, 54 12, 66 10 C72 9, 75 6, 78 4"
              stroke="rgba(167,243,208,0.65)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="r-kpi-card r-kpi-dark">
          <div className="r-kpi-icon">
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <rect x="4" y="3" width="16" height="6" rx="1.5" />
              <rect x="4" y="11" width="16" height="6" rx="1.5" />
              <path d="M8 21h8M12 17v4" strokeLinecap="round" />
              <circle cx="8" cy="6" r="1" fill="currentColor" />
              <circle cx="8" cy="14" r="1" fill="currentColor" />
            </svg>
          </div>
          <div className="r-kpi-text">
            <span className="r-kpi-label">Total de Relés</span>
            <div className="r-kpi-value-row">
              <strong>{kpiStats.total}</strong>
            </div>
          </div>
          <svg
            className="r-kpi-spark"
            viewBox="0 0 60 32"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="4"
              y="20"
              width="6"
              height="10"
              rx="2"
              fill="rgba(125,211,252,0.4)"
            />
            <rect
              x="14"
              y="15"
              width="6"
              height="15"
              rx="2"
              fill="rgba(125,211,252,0.5)"
            />
            <rect
              x="24"
              y="18"
              width="6"
              height="12"
              rx="2"
              fill="rgba(125,211,252,0.45)"
            />
            <rect
              x="34"
              y="10"
              width="6"
              height="20"
              rx="2"
              fill="rgba(125,211,252,0.65)"
            />
            <rect
              x="44"
              y="4"
              width="6"
              height="26"
              rx="2"
              fill="rgba(125,211,252,0.8)"
            />
          </svg>
        </div>
      </section>

      {/* Linha do meio: Status (Donut) + Relés por Subestação */}
      <section className="reports-middle-grid">
        <div className="reports-panel">
          <div className="reports-panel-header">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="#1D4ED8">
              <path d="M4 19h4V9H4v10Zm6 0h4V5h-4v14Zm6 0h4v-7h-4v7Z" />
            </svg>
            <h3>Status dos Relés</h3>
          </div>

          <div className="donut-layout">
            <div className="donut-wrapper">
              <svg viewBox="0 0 150 150" className="donut-svg">
                <circle
                  cx="75"
                  cy="75"
                  r="56"
                  fill="none"
                  stroke="#E6EEF8"
                  strokeWidth="22"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="75"
                    cy="75"
                    r={seg.radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeDasharray={`${seg.dash} ${seg.circumference - seg.dash}`}
                    strokeDashoffset={-seg.offset}
                    transform="rotate(-90 75 75)"
                  />
                ))}
              </svg>
              <div className="donut-center">
                <strong>{relays.length}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="donut-legend">
              {statusData.length === 0 ? (
                <p className="reports-empty-inline">Nenhum dado cadastrado.</p>
              ) : (
                statusData.map((item) => (
                  <div key={item.label} className="legend-row">
                    <span className="legend-left">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="legend-label">{item.label}</span>
                    </span>
                    <span className="legend-value">
                      {item.count} ({item.percent.toFixed(1).replace(".", ",")}
                      %)
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="reports-panel">
          <div className="reports-panel-header between">
            <div className="panel-title-group">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.3"
              >
                <path
                  d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                  strokeLinecap="round"
                />
              </svg>
              <h3>Relés por Subestação</h3>
            </div>

            <div className="panel-select-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#0F294E">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
              <select
                value={selectedSubestacao}
                onChange={(e) => setSelectedSubestacao(e.target.value)}
              >
                <option value="">Todas as Subestações</option>
                {subestacoesList.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="substation-list">
            {substationData.length === 0 ? (
              <p className="reports-empty-inline">
                Nenhuma subestação encontrada.
              </p>
            ) : (
              substationData.map((sub, idx) => (
                <div key={sub.name} className="substation-row">
                  <div className="substation-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1E3A8A"
                      strokeWidth="2"
                    >
                      <path
                        d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="substation-info">
                    <div className="substation-top">
                      <strong>{sub.name}</strong>
                      <span>
                        {sub.count} relé(s) • {sub.percent}%
                      </span>
                    </div>
                    <div className="substation-track">
                      <div
                        className="substation-fill"
                        style={{
                          width: `${Math.max(sub.percent, sub.count > 0 ? 6 : 0)}%`,
                          backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Últimas Atividades */}
      <section className="reports-panel activities-panel">
        <div className="reports-panel-header between">
          <div className="panel-title-group">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0F294E"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                d="M12 7v5l3 2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h3>Últimas Atividades</h3>
          </div>

          <button
            type="button"
            className="activities-more-btn"
            onClick={() => setShowAllActivities((prev) => !prev)}
          >
            {showAllActivities ? "Mostrar menos" : "Ver todos ›"}
          </button>
        </div>

        <div className="activities-body">
          <div className="activities-illustration" aria-hidden="true">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect
                x="14"
                y="10"
                width="32"
                height="44"
                rx="5"
                fill="#DBEAFE"
                stroke="#2563EB"
                strokeWidth="2.4"
              />
              <rect
                x="23"
                y="6"
                width="14"
                height="8"
                rx="3"
                fill="#93C5FD"
                stroke="#2563EB"
                strokeWidth="2.2"
              />
              <path
                d="M21 24h18M21 32h18M21 40h11"
                stroke="#2563EB"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle
                cx="44"
                cy="44"
                r="10"
                fill="#93C5FD"
                stroke="#1D4ED8"
                strokeWidth="2.4"
              />
              <path
                d="M40 44l3 3 5-6"
                stroke="#1D4ED8"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="activities-table-wrap">
            <table className="activities-table">
              <thead>
                <tr>
                  <th>Data/Hora</th>
                  <th>Ação</th>
                  <th>Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {activities.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="reports-empty-inline">
                      Nenhuma atividade registrada ainda.
                    </td>
                  </tr>
                ) : (
                  activities.map((act) => (
                    <tr key={act.id}>
                      <td className="act-date">{act.dateLabel}</td>
                      <td>
                        <span className={`act-badge ${act.badgeClass}`}>
                          {act.action}
                        </span>
                      </td>
                      <td className="act-details">{act.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}