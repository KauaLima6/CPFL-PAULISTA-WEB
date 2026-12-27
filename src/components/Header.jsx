export default function Header({
  activeNav,
  session,
  canEdit,
  onExportExcel,
  onNewRelay,
  onLogout,
  ultimaSessao,
  onOpenMenu,
}) {
  const firstName = (session?.user?.name || "").trim().split(/\s+/)[0];
  const greetingText =
    session?.mode === "demo"
      ? "Modo Demonstração"
      : `Olá, ${firstName || "Técnico"}`;

  return (
    <header className="home-header">
      <div className="home-header-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onOpenMenu}
          aria-label="Abrir menu"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </button>

        <div className="home-header-avatar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
          </svg>
        </div>

        <div className="home-header-greeting">
          <strong>{greetingText}!</strong>
          <span>Bem-vindo(a) ao sistema da CPFL Paulista</span>
        </div>
      </div>

      <div className="home-header-right">
        {/* Botões que aparecem apenas na aba Relés de Proteção */}
        {activeNav === "reles" && (
          <>
            <div className="home-header-actions">
              <button
                type="button"
                className="hh-btn hh-btn-excel"
                onClick={onExportExcel}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M3 15h18M9 3v18" />
                </svg>
                Exportar Excel (.xlsx)
              </button>

              {canEdit && (
                <button
                  type="button"
                  className="hh-btn hh-btn-new"
                  onClick={onNewRelay}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  Novo Relé
                </button>
              )}
            </div>
            <span className="home-header-divider" />
          </>
        )}

        <div className="home-header-session">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2.1"
          >
            <path
              d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Z"
              strokeLinejoin="round"
            />
            <path
              d="m9 12 2 2 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="home-header-session-text">
            <div className="home-header-status">
              <strong>Sessão ativa</strong>
              <span className="home-session-dot" />
            </div>
            <small>{ultimaSessao || "Sistema online"}</small>
          </div>
        </div>

        <span className="home-header-divider" />

        <button type="button" className="home-header-logout" onClick={onLogout}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{canEdit ? "Sair" : "Fazer Login"}</span>
        </button>
      </div>
    </header>
  );
}