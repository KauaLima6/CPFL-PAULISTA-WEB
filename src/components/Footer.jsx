export default function Footer() {
  const anoAtual = new Date().getFullYear();

  return (
    <footer className="cpfl-footer cpfl-footer-dark">
      <div className="cpfl-footer-accent" />

      <div className="cpfl-footer-inner">
        <div className="cpfl-footer-brand">
          <div className="cpfl-footer-brand-text">
            <div className="cpfl-footer-title">
              <strong>Grupo CPFL Energia</strong>
            </div>
            <span className="cpfl-footer-subtitle">
              Gestão de Equipamentos e Relés de Proteção
            </span>
          </div>
        </div>

        <div className="cpfl-footer-right">
          <span className="cpfl-footer-safe-pill">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                d="M12 2 4 5.5v6c0 5.2 3.4 9.9 8 11.5 4.6-1.6 8-6.3 8-11.5v-6L12 2Z"
                strokeLinejoin="round"
              />
              <path
                d="m8.5 12 2.3 2.3 4.7-4.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Juntos por uma energia mais segura
          </span>

          <span className="cpfl-footer-meta">© {anoAtual} CPFL Energia</span>
        </div>
      </div>
    </footer>
  );
}
