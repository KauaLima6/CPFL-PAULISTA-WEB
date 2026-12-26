export default function Footer() {
  return (
    <footer className="cpfl-footer-dark">
      <div className="cpfl-footer-left">
        <img
          src="/img/background-removed.png"
          alt="CPFL Paulista"
          className="footer-logo-img"
        />
        <span className="footer-divider" aria-hidden="true" />
        <div className="footer-brand-info">
          <strong>Grupo CPFL Energia</strong>
          <span>Gestão de Equipamentos e Relés de Proteção</span>
        </div>
      </div>

      <div className="cpfl-footer-safe-pill">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="#0EA5E9"
          aria-hidden="true"
        >
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" />
          <path
            d="M9.5 12.2l1.8 1.8 3.7-3.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Juntos por uma energia mais segura</span>
      </div>
    </footer>
  );
}
