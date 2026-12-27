export default function Sidebar({
  isOpen,
  onClose,
  activeNav,
  onSelectNav,
  logoSrc, // opcional: caminho da sua logo CPFL
}) {
  const menuItems = [
    {
      id: "inicio",
      label: "Início",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3 3 10h2v10h5v-6h4v6h5V10h2L12 3Z" />
        </svg>
      ),
    },
    {
      id: "reles",
      label: "Relés de Proteção",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Z" strokeLinejoin="round" />
          <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: "relatorios",
      label: "Relatórios",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 13h3v7H4v-7Zm6-5h3v12h-3V8Zm6-4h3v16h-3V4Z" />
        </svg>
      ),
    },
    {
      id: "manutencao",
      label: "Programar Manutenção",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  function handleNavClick(id) {
    onSelectNav(id);
    onClose(); // fecha automaticamente ao clicar em um item
  }

  return (
    <>
      {/* Fundo escuro atrás da sidebar quando aberta */}
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
      />

      <aside className={`cpfl-sidebar ${isOpen ? "open" : ""}`}>
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Fechar menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>

        <div className="sidebar-logo">
          {logoSrc ? (
            <img src={logoSrc} alt="CPFL Paulista" />
          ) : (
            <div className="sidebar-logo-fallback">
              <span className="logo-main">CPFL</span>
              <span className="logo-sub">PAULISTA</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-nav-item ${activeNav === item.id ? "active" : ""}`}
              onClick={() => handleNavClick(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Detalhe decorativo de torre no rodapé da sidebar */}
        <svg className="sidebar-tower" viewBox="0 0 120 140" fill="none" stroke="rgba(14, 116, 255, 0.35)" strokeWidth="2">
          <path d="M60 8 42 135M60 8l18 127M46 40h28M40 70h40M32 105h56M60 8 30 32M60 8l30 24M30 32l16 8M90 32l-16 8M26 60l14 10M94 60l-14 10M46 40l28 30M74 40 46 70M40 70l40 35M80 70 40 105" />
        </svg>
      </aside>
    </>
  );
}