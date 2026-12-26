export default function Header({
  activeNav,
  session,
  canEdit,
  onExportExcel,
  onNewRelay,
  onLogout,
}) {
  const firstName = (session?.user?.name || "").trim().split(/\s+/)[0];
  const greetingText =
    session?.mode === "demo"
      ? "Modo Demonstração"
      : `Olá, ${firstName || "Técnico"}`;

  const lastUpdate =
    typeof __LAST_UPDATE__ !== "undefined" ? __LAST_UPDATE__ : "";

  if (activeNav === "inicio") {
    return (
      <header className="home-header">
        <div className="home-header-left">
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
          <span className="home-header-divider" />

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
              <small>{lastUpdate || "Sistema online"}</small>
            </div>
          </div>

          <span className="home-header-divider" />

          <button
            type="button"
            className="home-header-logout"
            onClick={onLogout}
          >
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

  return (
    <header className="app-header app-header-dark">
      <div className="header-container">
        <div className="header-brand-group">
          <div className="system-title system-title-dark">
            <svg
              className="shield-icon"
              viewBox="0 0 24 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id="shieldGrad"
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="28"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#00A8E8" />
                  <stop offset="100%" stopColor="#0055B8" />
                </linearGradient>
              </defs>
              <path
                d="M12 1L2 5.2V12.8C2 19.3 6.27 25.35 12 27C17.73 25.35 22 19.3 22 12.8V5.2L12 1Z"
                fill="url(#shieldGrad)"
              />
              <path
                d="M7.5 14.2L10.5 17.2L16.8 10.8"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Proteção e Controle</span>
          </div>
        </div>

        <div className="header-actions">
          <span className="user-pill user-pill-dark">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
            {greetingText}
          </span>

          <button
            type="button"
            className="btn-action btn-excel"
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

          {canEdit ? (
            <>
              <button
                type="button"
                className="btn-action btn-new-relay-dark"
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

              <button
                type="button"
                className="btn-action btn-logout-dark"
                onClick={onLogout}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Sair
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-action btn-new-relay-dark"
              onClick={onLogout}
            >
              🔐 Fazer Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}