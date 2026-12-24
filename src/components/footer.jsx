export default function Footer() {
  const anoAtual = new Date().getFullYear();

  return (
    <footer className="cpfl-footer" style={{ background: '#002D72', color: '#FFFFFF', padding: '24px' }}>
      {/* Linha fina degradê no padrão da barra do topo */}
      <div className="cpfl-footer-accent" />

      <div className="cpfl-footer-inner"> 
        {/* Lado esquerdo: Marca + sistema */}
        <div className="cpfl-footer-brand">
          <div className="cpfl-footer-logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
            </svg>
          </div>

          <div className="cpfl-footer-brand-text">
            <div className="cpfl-footer-title">
              <strong>CPFL Paulista</strong>
              <span className="cpfl-footer-divider" />
              <span>Grupo CPFL Energia</span>
            </div>
            <span className="cpfl-footer-subtitle">
              Gestão de Equipamentos e Relés de Proteção
            </span>
          </div>
        </div>

        {/* Lado direito: Detalhe vetorial limpo + direitos */}
        <div className="cpfl-footer-right">
          <div className="cpfl-footer-skyline" aria-hidden="true">
            <svg
              width="128"
              height="34"
              viewBox="0 0 128 34"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Torre de transmissão + rede */}
              <path d="M2 32h124" />
              <path d="M18 32l4-18 4 18" />
              <path d="M16 20h12" />
              <path d="M19 26h6" />
              <path d="M22 14v-4" />
              <path d="M17 14h10" />
              {/* Fios */}
              <path d="M27 14c10 4 20 4 29 0" strokeOpacity="0.45" />
              {/* Subestação / prédios minimalistas */}
              <rect x="48" y="18" width="14" height="14" rx="1.5" />
              <path d="M52 22h2m4 0h2m-6 4h2m4 0h2" strokeOpacity="0.6" />
              <rect x="68" y="10" width="18" height="22" rx="1.5" />
              <path d="M73 15h8m-8 4h8m-8 4h8" strokeOpacity="0.55" />
              <path d="M94 32V20l8-5 8 5v12" />
              <circle cx="118" cy="21" r="4.5" />
              <path d="M118 25.5V32" />
            </svg>
          </div>

          <span className="cpfl-footer-meta">
            © {anoAtual} CPFL Energia • Uso interno
          </span>
        </div>
      </div>
    </footer>
  );
}