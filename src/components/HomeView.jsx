import { useMemo } from "react";

export default function HomeView({
  relays = [],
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

  const quickActions = [
    {
      id: "reles",
      title: "Consultar Relés",
      desc: "Visualize informações dos relés de proteção",
      color: "#38BDF8",
      onClick: () => onNavigate?.("reles"),
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: "relatorios",
      title: "Relatórios",
      desc: "Acesse relatórios e indicadores",
      color: "#3B82F6",
      onClick: () => onNavigate?.("relatorios"),
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 19h4V10H4v9Zm6 0h4V5h-4v14Zm6 0h4v-6h-4v6Z" />
        </svg>
      ),
    },
    {
      id: "exportar",
      title: "Exportar Dados",
      desc: "Baixe informações em formato Excel",
      color: "#60A5FA",
      onClick: () => onExportExcel?.(),
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path
            d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: "configuracoes",
      title: "Configurações",
      desc: "Personalize suas preferências",
      color: "#7DD3FC",
      onClick: () => onNavigate?.("configuracoes"),
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51.31.13.65.2 1 .2H21a2 2 0 1 1 0 4h-.09c-.66 0-1.26.39-1.51 1Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="home-portal">
      {/* Banner principal */}
      <section className="hp-hero">
        <img src="/img/frase.jpeg" alt="" className="hp-hero-bg" />
        <div className="hp-hero-overlay" />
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

          <img
            src="/background-removed.png"
            alt="CPFL Paulista"
            className="hp-hero-logo"
          />
        </div>
      </section>

      {/* 5 KPIs */}
      <section className="hp-kpi-grid">
        <div className="hp-kpi-card">
          <div className="hp-kpi-icon blue">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d="M8 9h8M8 13h8M8 17h5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.total}</strong>
            <span>Total de Relés</span>
            <small className="blue">↑ 100% base</small>
          </div>
          <svg className="hp-spark" viewBox="0 0 64 26" fill="none">
            <path
              d="M2 22 C16 20, 24 12, 36 15 C48 18, 54 8, 62 4"
              stroke="#3B82F6"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon green">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                d="M8.5 12.5l2.5 2.5 4.5-5"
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
          <svg className="hp-spark" viewBox="0 0 64 26" fill="none">
            <path
              d="M2 21 C18 19, 26 14, 38 16 C48 18, 55 10, 62 6"
              stroke="#22C55E"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon amber">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path
                d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2-2.8z"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.emManutencao}</strong>
            <span>Em Manutenção</span>
            <small className="amber">↑ {stats.pctManutencao}%</small>
          </div>
          <svg className="hp-spark" viewBox="0 0 64 26" fill="none">
            <path
              d="M2 20 C14 22, 26 10, 40 16 C50 20, 56 12, 62 8"
              stroke="#F59E0B"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon purple">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path
                d="M4 20h16M7 20V8l5-4 5 4v12M10 12h4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.emObras}</strong>
            <span>Em Comissionamento</span>
            <small className="purple">↑ {stats.pctObras}%</small>
          </div>
          <svg className="hp-spark" viewBox="0 0 64 26" fill="none">
            <path
              d="M2 22 C16 18, 28 12, 42 15 C52 17, 57 9, 62 5"
              stroke="#A855F7"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="hp-kpi-card">
          <div className="hp-kpi-icon cyan">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path
                d="M12 2L5 22M12 2l7 20M7 14h10M8.5 9h7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="hp-kpi-info">
            <strong>{stats.subestacoes}</strong>
            <span>Subestações</span>
            <small className="cyan">Ativas</small>
          </div>
          <svg className="hp-spark" viewBox="0 0 64 26" fill="none">
            <path
              d="M2 20 C16 16, 28 18, 42 10 C52 6, 56 8, 62 4"
              stroke="#06B6D4"
              strokeWidth="2"
            />
          </svg>
        </div>
      </section>

      {/* Acesso Rápido */}
      <section className="hp-section">
        <div className="hp-section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#38BDF8">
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
              onClick={() => onNavigate?.("relatorios")}
            >
              Ver todos →
            </button>
          </div>
          <div className="hp-news-body">
            <img
              src="/img/frase.jpeg"
              alt="Comunicado"
              className="hp-news-thumb"
            />
            <div>
              <span className="hp-news-date">CPFL Paulista</span>
              <strong>Manutenção Programada</strong>
              <p>
                Olá, {userName}. Acompanhe os relés em manutenção e os
                comissionamentos ativos diretamente pela aba Relés de Proteção.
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
          <svg className="hp-status-wave" viewBox="0 0 280 42" fill="none">
            <path
              d="M0 34 C40 30, 70 18, 110 24 C150 30, 180 12, 220 18 C245 22, 265 14, 280 8"
              stroke="#22C55E"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </section>
    </div>
  );
}
