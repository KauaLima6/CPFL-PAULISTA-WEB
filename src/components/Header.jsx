export default function Header({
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
