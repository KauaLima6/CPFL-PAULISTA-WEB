import { useMemo } from "react";

export default function HomeView({
  relays = [],
  maintenances = [],
  onNavigate,
  onExportExcel,
  userName = "Técnico",
}) {
  const lastUpdate =
    typeof __LAST_UPDATE__ !== "undefined" ? __LAST_UPDATE__ : "—";

  const stats = useMemo(() => {
    const total = relays.length;
    const emOperacao = relays.filter((r) => r.status === "Em Operação").length;
    const emManutencao = relays.filter(
      (r) => r.status === "Em Manutenção",
    ).length;
    const emObras = relays.filter(
      (r) => r.status === "Em Comissionamento" || r.status === "Em Obras",
    ).length;
    const subestacoes = new Set(
      relays
        .map((r) => (r.subestacao || "").trim().toUpperCase())
        .filter(Boolean),
    ).size;

    const pct = (val) => (total > 0 ? Math.round((val / total) * 100) : 0);

    return {
      total,
      emOperacao,
      emManutencao,
      emObras,
      subestacoes,
      pctOperacao: pct(emOperacao),
      pctManutencao: pct(emManutencao),
      pctObras: pct(emObras),
    };
  }, [relays]);

  const nextMaintenance = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const ativas = maintenances
      .filter(
        (m) => m.status !== "Concluída" && (m.dataProgramada || "") >= today,
      )
      .sort((a, b) => {
        const da = `${a.dataProgramada} ${a.horario || "23:59"}`;
        const db = `${b.dataProgramada} ${b.horario || "23:59"}`;
        return da.localeCompare(db);
      });
    return ativas[0] || null;
  }, [maintenances]);

  const formatDateBR = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return y && m && d ? `${d}/${m}/${y}` : dateStr;
  };

  const quickActions = [
    {
      id: "reles",
      title: "Consultar Relés",
      desc: "Visualize informações dos relés de proteção",
      color: "#22A7FF",
      onClick: () => onNavigate?.("reles"),
      icon: (
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M20 20l-4.5-4.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: "relatorios",
      title: "Relatórios",
      desc: "Acesse relatórios e indicadores",
      color: "#22A7FF",
      onClick: () => onNavigate?.("relatorios"),
      icon: (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="13" width="4" height="8" rx="1.2" fill="#22A7FF" />
          <rect x="10" y="9" width="4" height="12" rx="1.2" fill="#22A7FF" />
          <rect x="17" y="4" width="4" height="17" rx="1.2" fill="#22A7FF" />
          <path
            d="M3 10c4-1 8-3.5 13-6"
            stroke="#7DD3FC"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: "exportar",
      title: "Exportar Dados",
      desc: "Baixe informações em formato Excel",
      color: "#22A7FF",
      onClick: () => onExportExcel?.(),
      icon: (
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        >
          <path
            d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 16.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
  id: "manutencao",
  title: "Manutenção",
  desc: "Deixe programado",
  color: "#22A7FF",
  onClick: () => onNavigate?.("manutencao"),
  icon: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="#22A7FF">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.05 7.05 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.7 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.4 1.05.72 1.63.94l.36 2.54c.05.24.25.42.5.42h3.84c.25 0 .45-.18.5-.42l.36-2.54c.58-.23 1.12-.54 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
    </svg>
  ),
},
  ];

  return (
    <div className="home-portal">
      {/* Banner principal */}
      <section className="hp-hero">
        <img src="/img/alice.jpeg" alt="" className="hp-hero-bg" />
        <div className="hp-hero-content">
          <div className="hp-hero-text">
            <h1>CPFL Paulista</h1>
            <h2>
              Energia que <span>conecta pessoas</span>
            </h2>
            <p>
              A CPFL Paulista faz parte do Grupo CPFL Energia, levando energia
              com qualidade, segurança e sustentabilidade para o interior de São
              Paulo.
            </p>
            <button
              type="button"
              className="hp-hero-btn"
              onClick={() => onNavigate?.("relatorios")}
            >
              Conheça mais <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5 KPIs */}
      <section className="hp-kpi-grid">
        <div className="hp-kpi-card">
          <div className="hp-kpi-icon blue">
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path
                d="M12 18h24v18H12V18Z"
                stroke="#22A7FF"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M8 36h32"
                stroke="#22A7FF"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M16 18V9m8 9V6m8 12V9"
                stroke="#22A7FF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M14 12h4m4-3h4m4 3h4"
                stroke="#22A7FF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M19 24v6m5-6v6m5-6v6"
                stroke="#22A7FF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.total}</strong>
            <span>Total de Relés</span>
            <small className="blue">↑ 100% base</small>
          </div>
          <svg
            className="hp-spark"
            viewBox="0 0 90 36"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="spBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22A7FF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#22A7FF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 32 C16 30, 24 22, 38 24 C50 26, 62 10, 76 14 C82 16, 86 12, 88 10 L88 36 L2 36 Z"
              fill="url(#spBlue)"
            />
            <path
              d="M2 32 C16 30, 24 22, 38 24 C50 26, 62 10, 76 14 C82 16, 86 12, 88 10"
              fill="none"
              stroke="#22A7FF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon green">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="9.5"
                stroke="#22E568"
                strokeWidth="2.6"
              />
              <path
                d="M8 12.4l2.7 2.7 5.6-5.8"
                stroke="#22E568"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.emOperacao}</strong>
            <span>Em Operação</span>
            <small className="green">↑ {stats.pctOperacao}%</small>
          </div>
          <svg
            className="hp-spark"
            viewBox="0 0 90 36"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="spGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22E568" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#22E568" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 32 C18 28, 30 20, 44 21 C56 22, 68 12, 88 8 L88 36 L2 36 Z"
              fill="url(#spGreen)"
            />
            <path
              d="M2 32 C18 28, 30 20, 44 21 C56 22, 68 12, 88 8"
              fill="none"
              stroke="#22E568"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon amber">
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path d="M10 31c0-9 6-16 14-16s14 7 14 16H10Z" fill="#FFB020" />
              <rect
                x="21"
                y="10"
                width="6"
                height="10"
                rx="2.5"
                fill="#FFC84D"
              />
              <path
                d="M16 17v9M32 17v9"
                stroke="#C77800"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="6"
                y="29"
                width="36"
                height="5"
                rx="2.5"
                fill="#FFA000"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.emManutencao}</strong>
            <span>Em Manutenção</span>
            <small className="amber">↑ {stats.pctManutencao}%</small>
          </div>
          <svg
            className="hp-spark"
            viewBox="0 0 90 36"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="spAmber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFB020" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFB020" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 32 C18 28, 28 20, 44 21 C58 22, 70 14, 88 8 L88 36 L2 36 Z"
              fill="url(#spAmber)"
            />
            <path
              d="M2 32 C18 28, 28 20, 44 21 C58 22, 70 14, 88 8"
              fill="none"
              stroke="#FFB020"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon purple">
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path
                d="M16 40V11l4 4v25M12 40h14"
                stroke="#B65CFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 15h28l-6-6H16l-6 6Z"
                stroke="#B65CFF"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M36 15v10m-3 0h6m-3 0v3"
                stroke="#B65CFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path d="M16 23h4m-4 7h4" stroke="#B65CFF" strokeWidth="2.2" />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.emObras}</strong>
            <span>Em Comissionamento</span>
            <small className="purple">↑ {stats.pctObras}%</small>
          </div>
          <svg
            className="hp-spark"
            viewBox="0 0 90 36"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="spPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B65CFF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#B65CFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 32 C16 30, 26 18, 40 20 C54 22, 66 8, 78 13 C83 15, 86 12, 88 9 L88 36 L2 36 Z"
              fill="url(#spPurple)"
            />
            <path
              d="M2 32 C16 30, 26 18, 40 20 C54 22, 66 8, 78 13 C83 15, 86 12, 88 9"
              fill="none"
              stroke="#B65CFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon cyan">
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path
                d="M8 38h32"
                stroke="#18D8D8"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M12 12h16M14 19h12M12 26h14"
                stroke="#18D8D8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M27 38l8-28 5 28"
                stroke="#18D8D8"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M30 24h9M31.5 18h6"
                stroke="#18D8D8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.subestacoes}</strong>
            <span>Subestações</span>
            <small className="cyan">Ativas</small>
          </div>
          <svg
            className="hp-spark"
            viewBox="0 0 90 36"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="spCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#18D8D8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#18D8D8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 33 C18 28, 32 21, 46 21 C60 21, 74 12, 88 6 L88 36 L2 36 Z"
              fill="url(#spCyan)"
            />
            <path
              d="M2 33 C18 28, 32 21, 46 21 C60 21, 74 12, 88 6"
              fill="none"
              stroke="#18D8D8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      {/* Acesso Rápido */}
      <section className="hp-section">
        <div className="hp-section-title">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
          </svg>
          <h3>Acesso Rápido</h3>
        </div>

        <div className="hp-quick-grid">
          {quickActions.map((item) => (
            <button
              key={item.id}
              type="button"
              className="hp-quick-card"
              onClick={item.onClick}
            >
              <div className="hp-quick-icon" style={{ color: item.color }}>
                {item.icon}
              </div>
              <div className="hp-quick-text">
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </div>
              <span className="hp-quick-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      {/* Rodapé informativo: Comunicados, Sobre e Status */}
      <section className="hp-bottom-grid">
        <div className="hp-info-card">
          <div className="hp-info-header">
            <div className="hp-info-title">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2"
              >
                <path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z" />
                <path d="M16 9a5 5 0 0 1 0 6" strokeLinecap="round" />
              </svg>
              <h4>Comunicados</h4>
            </div>
            <button
              type="button"
              className="hp-link-btn"
              onClick={() => onNavigate?.("manutencao")}
            >
              Ver todos →
            </button>
          </div>
          <div className="hp-news-body">
            <img
              src="./img/kk.jpeg"
              alt="Comunicado"
              className="hp-news-thumb"
            />
            <div>
              <span className="hp-news-date">
                {nextMaintenance
                  ? `${formatDateBR(nextMaintenance.dataProgramada)}${
                      nextMaintenance.horario
                        ? ` às ${nextMaintenance.horario}`
                        : ""
                    }`
                  : "CPFL Paulista"}
              </span>
              <strong>
                {nextMaintenance
                  ? `${nextMaintenance.tipo} — ${nextMaintenance.relayTag}`
                  : "Manutenção Programada"}
              </strong>
              <p>
                {nextMaintenance
                  ? nextMaintenance.origem === nextMaintenance.destino
                    ? `Subestação: ${nextMaintenance.origem}. ${
                        nextMaintenance.observacoes ||
                        "Sem observações adicionais."
                      }`
                    : `${nextMaintenance.origem} → ${nextMaintenance.destino}. ${
                        nextMaintenance.observacoes ||
                        "Sem observações adicionais."
                      }`
                  : `Olá, ${userName}. Nenhuma manutenção futura programada no momento.`}
              </p>
            </div>
          </div>
        </div>

        <div className="hp-info-card">
          <div className="hp-info-header">
            <div className="hp-info-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#E2E8F0">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-6h2zm0-8h-2V7h2z" />
              </svg>
              <h4>Sobre o Sistema</h4>
            </div>
          </div>
          <p className="hp-about-text">
            Este sistema foi desenvolvido para auxiliar na gestão e
            monitoramento dos relés de proteção da CPFL Paulista, com foco em
            segurança, eficiência e confiabilidade.
          </p>
          <button
            type="button"
            className="hp-link-btn"
            onClick={() => onNavigate?.("relatorios")}
          >
            Saiba mais sobre o sistema →
          </button>
        </div>

       <div className="hp-info-card hp-status-card">
          <div className="hp-status-main">
            <div className="hp-info-header">
              <div className="hp-info-title">
                <span className="hp-status-dot" />
                <h4>Status do Sistema</h4>
              </div>
            </div>
            <strong className="hp-status-ok">
              Todos os sistemas operacionais
            </strong>
            <span className="hp-status-date">
              Última atualização: {lastUpdate}
            </span>
          </div>

          <svg className="hp-status-wave" viewBox="0 0 280 42" fill="none">
            <path
              d="M0 34 C40 30, 70 18, 110 24 C150 30, 180 12, 220 18 C245 22, 265 14, 280 8"
              stroke="#22C55E"
              strokeWidth="2.5"
            />
          </svg>

          <div className="hp-status-shield" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Z"
                fill="#22E568"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="#062223"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
