import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AuthScreen from "./components/AuthScreen";
import Header from "./components/Header";
import RelayModal from "./components/RelayModal";
import ViewModal from "./components/ViewModal";
import Footer from "./components/Footer";
import ConfirmModal from "./components/ConfirmModal";
import ReportsView from "./components/ReportsView";
import HomeView from "./components/HomeView";
import MaintenanceView from "./components/MaintenanceView";

import {
  apiRequest,
  normalizeRelay,
  serializeRelayPayload,
} from "./services/api";
import {
  DEFAULT_OBRAS,
  STATUS_OPTIONS,
  createPlaceholderRelayImage,
  detectBrandBadge,
  exportRelaysToExcel,
  getAgoraBrasilia,
  getStatusClass,
  resizeImageFile,
  resizeMultipleImageFiles,
} from "./utils/helpers";

function formatarDataSessao(data = new Date()) {
  const dia = data.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${dia} às ${hora}`;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [relays, setRelays] = useState([]);
  const [loadingRelays, setLoadingRelays] = useState(false);
  const [ultimaSessao, setUltimaSessao] = useState(() => {
  const agora = formatarDataSessao();
  localStorage.setItem("cpfl_sessao_ativa", agora);
  return agora;
});

const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("inicio"); // 'inicio' | 'reles' | 'relatorios' | 'manutencao'

  const [search, setSearch] = useState("");
  const [obraFilter, setObraFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [relayModalOpen, setRelayModalOpen] = useState(false);
  const [editingRelay, setEditingRelay] = useState(null);
  const [capturedInitialPhoto, setCapturedInitialPhoto] = useState("");
  const [viewingRelay, setViewingRelay] = useState(null);
  const [relayParaExcluir, setRelayParaExcluir] = useState(null);

  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef(null);

  const newRelayCameraRef = useRef(null);
  const addPhotosInputRef = useRef(null);
  const relayTargetForPhotoRef = useRef(null);

  const canEdit = session?.mode === "user" && Boolean(session?.token);
  const isDemo = session?.mode === "demo";

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

  const loadRelays = useCallback(async () => {
    setLoadingRelays(true);
    try {
      const data = await apiRequest("/relays", {}, session?.token);
      setRelays(data.map(normalizeRelay));
    } catch (error) {
      showToast("❌ Não foi possível carregar os relés: " + error.message);
    } finally {
      setLoadingRelays(false);
    }
  }, [session?.token, showToast]);

  useEffect(() => {
  if (session) {
    loadRelays();
  }
}, [session, loadRelays]);

function handleDemoLogin() {
  const agora = formatarDataSessao();
  localStorage.setItem("cpfl_sessao_ativa", agora);
  setUltimaSessao(agora);

  setSession({
    mode: "demo",
    user: {
      name: "Visitante — Modo Demonstração",
      mat: "DEMO",
      base: "Acesso para visualização",
      email: "",
    },
  });
  showToast("Modo demonstração: somente visualização.");
}

  function handleLogout() {
    setSession(null);
    setRelays([]);
    setActiveNav("inicio");
    setSearch("");
    setObraFilter("");
    setStatusFilter("");
    setRelayModalOpen(false);
    setEditingRelay(null);
    setCapturedInitialPhoto("");
    setViewingRelay(null);
    setRelayParaExcluir(null);
  }
  const totalReles = relays.length;
  const emOperacao = relays.filter((r) =>
    String(r.status || "").toLowerCase().includes("opera")
  ).length;
  const emManutencao = relays.filter((r) =>
    String(r.status || "").toLowerCase().includes("manut")
  ).length;
  const emComissionamento = relays.filter((r) =>
    String(r.status || "").toLowerCase().includes("comiss")
  ).length;

  const pct = (val) => (totalReles > 0 ? Math.round((val / totalReles) * 100) : 0);
  const firstName = (session?.user?.name || "").trim().split(/\s+/)[0] || "Técnico";

  const allObras = useMemo(() => {
    const fromRelays = relays
      .map((r) => (r.subestacao || "").trim().toUpperCase())
      .filter(Boolean);
    return Array.from(new Set([...DEFAULT_OBRAS, ...fromRelays])).sort();
  }, [relays]);

  const allStatuses = useMemo(() => {
    const fromRelays = relays
      .map((r) => (r.status || "").trim())
      .filter(Boolean);
    return Array.from(new Set([...STATUS_OPTIONS, ...fromRelays]));
  }, [relays]);

  const kpis = useMemo(() => {
    const uniqueObras = new Set(
      relays.map((r) => (r.subestacao || "").toUpperCase()).filter(Boolean),
    );
    const emOperacao = relays.filter((r) =>
      (r.status || "").toLowerCase().includes("operação"),
    ).length;
    const emEstoque = relays.filter((r) =>
      (r.status || "").toLowerCase().includes("estoque"),
    ).length;

    return {
      total: relays.length,
      operacao: emOperacao,
      subestacoes: uniqueObras.size,
      estoque: emEstoque,
    };
  }, [relays]);

  const filteredRelays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return relays.filter((r) => {
      const matchSearch =
        !q ||
        r.subestacao.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.bay.toLowerCase().includes(q) ||
        r.numOp.toLowerCase().includes(q) ||
        r.equipamento.toLowerCase().includes(q) ||
        r.marca.toLowerCase().includes(q) ||
        r.tipo.toLowerCase().includes(q) ||
        r.modelo.toLowerCase().includes(q) ||
        r.numSerie.toLowerCase().includes(q) ||
        r.observacao.toLowerCase().includes(q);

        const ITEMS_PER_PAGE = 6;
const [currentPage, setCurrentPage] = useState(1);

useEffect(() => {
  setCurrentPage(1);
}, [searchTerm, obraFilter, statusFilter]);

const totalPages = Math.ceil(filteredRelays.length / ITEMS_PER_PAGE);
const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
const paginatedRelays = filteredRelays.slice(
  startIndex,
  startIndex + ITEMS_PER_PAGE
);

const goToPage = (page) => {
  setCurrentPage(page);
  document.querySelector(".relays-grid")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};

      const matchObra =
        !obraFilter || r.subestacao.toUpperCase() === obraFilter;

      const matchStatus =
        !statusFilter || r.status.toLowerCase() === statusFilter.toLowerCase();

      return matchSearch && matchObra && matchStatus;
    });
  }, [relays, search, obraFilter, statusFilter]);

  function triggerNewRelayCamera() {
    if (!canEdit) {
      showToast("🔒 Apenas técnicos podem cadastrar equipamentos.");
      return;
    }
    if (newRelayCameraRef.current) {
      newRelayCameraRef.current.value = "";
      newRelayCameraRef.current.click();
    }
  }

  async function handleInitialPlaquetaCaptured(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Selecione um arquivo de imagem válido.");
      return;
    }

    try {
      const compressedPhoto = await resizeImageFile(file, 850);
      setEditingRelay(null);
      setCapturedInitialPhoto(compressedPhoto);
      setRelayModalOpen(true);
    } catch (err) {
      showToast("❌ " + err.message);
    } finally {
      e.target.value = "";
    }
  }

  function triggerAddMorePhotos(relay) {
    if (!canEdit) {
      showToast("🔒 Apenas técnicos podem adicionar fotos.");
      return;
    }
    relayTargetForPhotoRef.current = relay;
    if (addPhotosInputRef.current) {
      addPhotosInputRef.current.value = "";
      addPhotosInputRef.current.click();
    }
  }

  async function handleMorePhotosCaptured(e) {
    const targetRelay = relayTargetForPhotoRef.current;
    const files = e.target.files;
    if (!targetRelay || !files || files.length === 0) return;

    try {
      const novasFotos = await resizeMultipleImageFiles(files);
      if (novasFotos.length === 0) return;

      const updatedForm = {
        ...targetRelay,
        fotos: [...(targetRelay.fotos || []), ...novasFotos],
      };

      const payload = serializeRelayPayload(updatedForm);
      await apiRequest(
        `/relays/${targetRelay.id}`,
        { method: "PUT", body: JSON.stringify(payload) },
        session.token,
      );

      showToast(
        `✅ ${novasFotos.length} foto(s) adicionada(s) em ${targetRelay.subestacao}!`,
      );
      await loadRelays();
      setViewingRelay(null);
    } catch (error) {
      showToast("❌ Erro ao adicionar fotos: " + error.message);
    } finally {
      relayTargetForPhotoRef.current = null;
      e.target.value = "";
    }
  }

  async function handleRemoveSinglePhoto(targetRelay, photoIndex) {
    if (!canEdit) return;

    try {
      const updatedFotos = (targetRelay.fotos || []).filter(
        (_, idx) => idx !== photoIndex,
      );
      const updatedForm = {
        ...targetRelay,
        fotos: updatedFotos,
      };

      const payload = serializeRelayPayload(updatedForm);
      await apiRequest(
        `/relays/${targetRelay.id}`,
        { method: "PUT", body: JSON.stringify(payload) },
        session.token,
      );

      showToast("🗑️ Foto removida do equipamento.");
      await loadRelays();
      setViewingRelay((prev) =>
        prev ? { ...prev, fotos: updatedFotos } : null,
      );
    } catch (error) {
      showToast("❌ Erro ao remover foto: " + error.message);
    }
  }

  function openEditRelayModal(relay) {
    if (!canEdit) {
      showToast("🔒 Apenas técnicos podem editar equipamentos.");
      return;
    }
    setViewingRelay(null);
    setCapturedInitialPhoto("");
    setEditingRelay(relay);
    setRelayModalOpen(true);
  }

  async function handleSaveRelay(formData, id) {
    try {
      const agora = getAgoraBrasilia();

      const nomeUsuario =
        session?.user?.name ||
        session?.user?.nome ||
        session?.user?.email ||
        "Equipe CPFL";

      const dadosComAutor = {
        ...formData,
        updatedAt: agora,
        ...(id
          ? {
              editedBy: nomeUsuario,
              editedAt: agora,
            }
          : {
              createdBy: nomeUsuario,
              editedBy: null,
              editedAt: null,
            }),
      };

      const payload = serializeRelayPayload(dadosComAutor);

      if (id) {
        await apiRequest(
          `/relays/${id}`,
          { method: "PUT", body: JSON.stringify(payload) },
          session.token,
        );
        showToast("✅ Equipamento atualizado com sucesso!");
      } else {
        await apiRequest(
          "/relays",
          { method: "POST", body: JSON.stringify(payload) },
          session.token,
        );
        showToast(`✅ Cadastrado em ${formData.subestacao}!`);
      }

      setRelayModalOpen(false);
      setEditingRelay(null);
      setCapturedInitialPhoto("");
      await loadRelays();
    } catch (error) {
      showToast("❌ " + error.message);
    }
  }

  function handleDeleteRelay(relay) {
    if (!canEdit) {
      showToast("🔒 Modo demonstração: exclusão bloqueada.");
      return;
    }
    setRelayParaExcluir(relay);
  }

  async function confirmarExclusao() {
    if (!relayParaExcluir) return;
    const relay = relayParaExcluir;
    setRelayParaExcluir(null);

    try {
      await apiRequest(
        `/relays/${relay.id}`,
        { method: "DELETE" },
        session.token,
      );
      setViewingRelay(null);
      await loadRelays();
      showToast("🗑️ Equipamento removido.");
    } catch (error) {
      showToast("❌ " + error.message);
    }
  }

  const [maintenances, setMaintenances] = useState(() => {
    try {
      const saved = localStorage.getItem("cpfl_maintenances");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cpfl_maintenances", JSON.stringify(maintenances));
  }, [maintenances]);

  const applyingMaintenanceRef = useRef(false);
  const failedRetryAtRef = useRef(new Map());

  useEffect(() => {
    if (!canEdit || relays.length === 0) return;

    const parseScheduledAt = (dateStr, timeStr) => {
      const [y, m, d] = (dateStr || "").split("-").map(Number);
      if (!y || !m || !d) return null;
      const [hh, mm] = (timeStr || "00:00").trim().split(":").map(Number);
      return new Date(
        y,
        m - 1,
        d,
        Number.isFinite(hh) ? hh : 0,
        Number.isFinite(mm) ? mm : 0,
        0,
      );
    };

    const applyScheduledMaintenances = async () => {
      if (applyingMaintenanceRef.current) return;

      const now = new Date();
      const nowMs = now.getTime();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      const dueItems = maintenances.filter((m) => {
        if (m.autoApplied) return false;
        const st = (m.status || "").toLowerCase();
        if (st.includes("conclu")) return false;
        if (!m.dataProgramada) return false;

        const retryAfter = failedRetryAtRef.current.get(m.id) || 0;
        if (nowMs < retryAfter) return false;

        const hasTime = Boolean(m.horario && m.horario.trim());
        if (!hasTime) {
          return m.dataProgramada <= todayStr;
        }

        const scheduledAt = parseScheduledAt(m.dataProgramada, m.horario);
        return Boolean(scheduledAt && scheduledAt.getTime() <= nowMs);
      });

      if (dueItems.length === 0) return;

      applyingMaintenanceRef.current = true;
      const appliedIds = new Set();

      try {
        for (const match of dueItems) {
          try {
            const relay = relays.find(
              (r) =>
                String(r.id) === String(match.relayId) ||
                (match.relayTag &&
                  (String(r.numOp) === String(match.relayTag) ||
                    r.modelo === match.relayTag)),
            );
            if (!relay) {
              failedRetryAtRef.current.set(match.id, nowMs + 15000);
              continue;
            }

            const novaSubestacao =
              match.destino && match.destino.trim()
                ? match.destino.trim().toUpperCase()
                : relay.subestacao;

            const acaoEscolhida = (match.tipo || "").trim();
            const novoStatus =
              acaoEscolhida && acaoEscolhida.toLowerCase() !== "transferência"
                ? acaoEscolhida
                : relay.status;

            const mudou =
              novaSubestacao !== relay.subestacao ||
              novoStatus !== relay.status;

            if (mudou) {
              const agora = getAgoraBrasilia();
              const nomeUsuario =
                match.scheduledBy ||
                session?.user?.name ||
                session?.user?.nome ||
                session?.user?.email ||
                "Equipe CPFL";

              const payload = serializeRelayPayload({
                ...relay,
                subestacao: novaSubestacao,
                status: novoStatus,
                observacao: match.observacoes || relay.observacao,
                updatedAt: agora,
                editedBy: nomeUsuario,
                editedAt: agora,
              });

              await apiRequest(
                `/relays/${relay.id}`,
                { method: "PUT", body: JSON.stringify(payload) },
                session.token,
              );
            }

            appliedIds.add(match.id);
            failedRetryAtRef.current.delete(match.id);
          } catch (itemError) {
            failedRetryAtRef.current.set(match.id, nowMs + 15000);
            showToast(
              `❌ Erro ao aplicar relé ${match.relayTag}: ${itemError.message}`,
            );
          }
        }

        if (appliedIds.size > 0) {
          await loadRelays();
          setMaintenances((prev) =>
            prev.map((m) =>
              appliedIds.has(m.id)
                ? { ...m, status: "Concluída", autoApplied: true }
                : m,
            ),
          );
          showToast(
            `✅ ${appliedIds.size} manutenção(ões) aplicada(s) automaticamente.`,
          );
        }
      } finally {
        applyingMaintenanceRef.current = false;
      }
    };

    applyScheduledMaintenances();
    const interval = setInterval(applyScheduledMaintenances, 1000);
    return () => clearInterval(interval);
  }, [
    maintenances,
    relays,
    canEdit,
    session?.token,
    session?.user,
    loadRelays,
    showToast,
  ]);

  async function handleScheduleMaintenance(data) {
    if (!canEdit) {
      showToast("🔒 Apenas técnicos podem programar manutenções.");
      return;
    }

    const {
      relay,
      origem,
      destino,
      tipo,
      dataProgramada,
      horario,
      observacoes,
      relayTag,
      relayModelo,
    } = data;

    const nomeUsuario =
      session?.user?.name ||
      session?.user?.nome ||
      session?.user?.email ||
      "Equipe CPFL";

    const newEntry = {
      id: Date.now(),
      relayId: relay.id,
      relayTag,
      relayModelo,
      origem,
      destino,
      tipo,
      dataProgramada,
      horario: horario || "",
      observacoes: observacoes || "",
      status: "Pendente",
      autoApplied: false,
      scheduledBy: nomeUsuario,
      createdAt: getAgoraBrasilia(),
    };

    setMaintenances((prev) => [newEntry, ...prev]);
    showToast(
      `📅 Programado para ${dataProgramada}${
        horario ? ` às ${horario}` : ""
      }. O cadastro do relé só será alterado nesse momento.`,
    );
  }

  function handleUpdateMaintenanceStatus(id, newStatus) {
    setMaintenances((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m)),
    );
    showToast("Status da manutenção atualizado!");
  }

  function handleDeleteMaintenance(id) {
    setMaintenances((prev) => prev.filter((m) => m.id !== id));
    showToast("🗑️ Manutenção removida.");
  }

  function handleExportExcel() {
    if (filteredRelays.length === 0) {
      showToast("Nenhum equipamento para exportar.");
      return;
    }
    exportRelaysToExcel(filteredRelays);
    showToast("📊 Planilha Excel gerada com sucesso!");
  }

  return (
    <div className="app-root">
      <input
        ref={newRelayCameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInitialPlaquetaCaptured}
        style={{ display: "none" }}
      />
      <input
        ref={addPhotosInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        onChange={handleMorePhotosCaptured}
        style={{ display: "none" }}
      />

      {!session ? (
        <AuthScreen
          onLoginSuccess={setSession}
          onDemoLogin={handleDemoLogin}
          showToast={showToast}
        />
      ) : (
        <>
         <div className="app-shell">
  {/* Fundo escuro atrás da sidebar quando aberta no celular */}
  <div
    className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
    onClick={() => setSidebarOpen(false)}
  />

  {/* Sidebar esquerda */}
  <aside className={`app-sidebar ${sidebarOpen ? "open" : ""}`}>
    {/* Botão X para fechar no celular */}
    <button
      type="button"
      className="sidebar-close-btn"
      onClick={() => setSidebarOpen(false)}
      aria-label="Fechar menu"
    >
      ×
    </button>

    <div className="sidebar-brand">
      <img
        src="/img/background-removed.png"
        alt="CPFL Paulista"
        className="sidebar-logo-img"
      />
    </div>

    <nav className="sidebar-nav">
      <button
        type="button"
        className={`sidebar-item ${activeNav === "inicio" ? "active" : ""}`}
        onClick={() => {
          setActiveNav("inicio");
          setSidebarOpen(false);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 3 3 10.5h2.5V20h5v-5.5h3V20h5v-9.5H21L12 3Z" />
        </svg>
        <span>Início</span>
      </button>

      <button
        type="button"
        className={`sidebar-item ${activeNav === "reles" ? "active" : ""}`}
        onClick={() => {
          setActiveNav("reles");
          setSidebarOpen(false);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
        >
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 8h8M8 12h8M8 16h5" strokeLinecap="round" />
        </svg>
        <span>Relés de Proteção</span>
      </button>

      <button
        type="button"
        className={`sidebar-item ${activeNav === "relatorios" ? "active" : ""}`}
        onClick={() => {
          setActiveNav("relatorios");
          setSidebarOpen(false);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M4 19h4V9H4v10Zm6 0h4V5h-4v14Zm6 0h4v-7h-4v7Z" />
        </svg>
        <span>Relatórios</span>
      </button>

      <button
        type="button"
        className={`sidebar-item ${activeNav === "manutencao" ? "active" : ""}`}
        onClick={() => {
          setActiveNav("manutencao");
          setSidebarOpen(false);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M8 2v4M16 2v4M3 9h18" strokeLinecap="round" />
        </svg>
        <span>Programar Manutenção</span>
      </button>
    </nav>
  </aside>

            {/* Área principal à direita */}
            <div className="app-content-area">
              <Header
                activeNav={activeNav}
                session={session}
                canEdit={canEdit}
                onExportExcel={handleExportExcel}
                onNewRelay={triggerNewRelayCamera}
                onLogout={handleLogout}
                ultimaSessao={ultimaSessao}
                onOpenMenu={() => setSidebarOpen(true)}
              />

              {isDemo && (
  <div className="readonly-banner">
    <span className="readonly-dot" />
    <span className="readonly-text">
      <strong>Modo Demonstração ativo</strong> — visualização liberada, cadastro e edição bloqueados.
    </span>
  </div>
)}

              {activeNav === "inicio" && (
                <main className="main-container">
                  <HomeView
                    relays={relays}
                    maintenances={maintenances}
                    onNavigate={setActiveNav}
                    onExportExcel={handleExportExcel}
                    userName={session?.user?.name || "Técnico"}
                  />
                </main>
              )}

              {activeNav === "reles" && (
                <>
                  <section className="hero-banner">
                    <img
                      src="./img/opa.jpeg"
                      alt="CPFL Paulista - Energia que conecta você a um futuro melhor"
                      className="hero-banner-bg"
                    />
                    <img
    src="./img/background-removed.png"
    alt="CPFL Paulista"
    className="hero-banner-logo"
  />
                  </section>

                  <main className="main-container">
                    <section className="kpi-grid">
                      <div
                        className="kpi-card kpi-blue"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveNav("relatorios")}
                        onKeyDown={(e) =>
                          e.key === "Enter" && setActiveNav("relatorios")
                        }
                        title="Ver detalhes em Relatórios"
                      >
                        <div className="kpi-icon-circle cyan">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.3"
                          >
                            <path
                              d="M3 12h4l3-7 4 14 3-7h4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="kpi-info">
                          <div className="kpi-label">Total de Relés</div>
                          <div className="kpi-value">{kpis.total}</div>
                        </div>
                        <span className="kpi-arrow" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                          >
                            <path
                              d="M9 18l6-6-6-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>

                      <div
                        className="kpi-card kpi-green"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveNav("relatorios")}
                        onKeyDown={(e) =>
                          e.key === "Enter" && setActiveNav("relatorios")
                        }
                        title="Ver detalhes em Relatórios"
                      >
                        <div className="kpi-icon-circle green">
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                          </svg>
                        </div>
                        <div className="kpi-info">
                          <div className="kpi-label">Em Operação</div>
                          <div className="kpi-value">{kpis.operacao}</div>
                        </div>
                        <span className="kpi-arrow" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                          >
                            <path
                              d="M9 18l6-6-6-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>

                      <div
                        className="kpi-card kpi-orange"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveNav("relatorios")}
                        onKeyDown={(e) =>
                          e.key === "Enter" && setActiveNav("relatorios")
                        }
                        title="Ver detalhes em Relatórios"
                      >
                        <div className="kpi-icon-circle orange">
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          >
                            <path
                              d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="kpi-info">
                          <div className="kpi-label">Subestações</div>
                          <div className="kpi-value">{kpis.subestacoes}</div>
                        </div>
                        <span className="kpi-arrow" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                          >
                            <path
                              d="M9 18l6-6-6-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>

                      <div
                        className="kpi-card kpi-purple"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveNav("relatorios")}
                        onKeyDown={(e) =>
                          e.key === "Enter" && setActiveNav("relatorios")
                        }
                        title="Ver detalhes em Relatórios"
                      >
                        <div className="kpi-icon-circle purple">
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          >
                            <path
                              d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="kpi-info">
                          <div className="kpi-label">Em Estoque</div>
                          <div className="kpi-value">{kpis.estoque}</div>
                        </div>
                        <span className="kpi-arrow" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                          >
                            <path
                              d="M9 18l6-6-6-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>
                    </section>

                    <section className="filters-bar">
                      <div className="search-input-wrapper">
                        <svg
                          className="search-icon"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                        >
                          <circle cx="11" cy="11" r="7.5" />
                          <path d="M21 21l-4.4-4.4" strokeLinecap="round" />
                        </svg>
                        <input
                          type="text"
                          className="form-control search-input"
                          placeholder="Buscar por Subestação, Situação, Bay, Nº Op., Equipamento, Marca, Modelo ou Nº Série..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>

                      <div className="filter-select-wrapper">
                        <svg
                          className="filter-left-icon"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M8 21l4-16 4 16" />
                          <path d="M6 10h12" />
                          <path d="M7.5 15h9" />
                          <path d="M9 10l6 5M15 10l-6 5" />
                          <path d="M9 5h6" />
                        </svg>
                        <select
                          className="form-control filter-select"
                          value={obraFilter}
                          onChange={(e) => setObraFilter(e.target.value)}
                        >
                          <option value="">Todas as Subestações</option>
                          {allObras.map((obra) => (
                            <option key={obra} value={obra}>
                              {obra}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="filter-select-wrapper">
                        <svg
                          className="filter-left-icon"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                        </svg>
                        <select
                          className="form-control filter-select"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="">Todas as Situações</option>
                          {allStatuses.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </section>

                   <section className="relays-grid">
  {loadingRelays ? (
    <div className="empty-state">
      <h3>Carregando equipamentos...</h3>
    </div>
  ) : filteredRelays.length === 0 ? (
    <div className="empty-state">
      <h3>Nenhum equipamento encontrado</h3>
      <p>
        Clique em "+ Novo Relé" para fotografar a plaqueta e
        cadastrar.
      </p>
    </div>
  ) : (
    paginatedRelays.map((r) => {
      const mainPhoto =
        r.fotos?.[0] ||
        createPlaceholderRelayImage(
          r.numOp || r.equipamento,
          r.subestacao,
        );
                          const brand = detectBrandBadge(r.marca, r.modelo);
                          const totalPhotos = r.fotos?.length || 0;

                          return (
                            <article
                              key={r.id}
                              className="relay-card relay-card-v2"
                            >
                              {/* Topo azul-marinho */}
                              <div className="relay-card-top">
                                <span className="obra-badge">
                                  <span className="obra-dot" />
                                  {r.subestacao || "SUBESTAÇÃO NÃO INFORMADA"}
                                </span>
                                <span
                                  className={`status-pill ${getStatusClass(r.status)}`}
                                >
                                  {r.status || "Em Estoque"}
                                </span>
                              </div>

                              {/* Foto ocupando toda a largura */}
                              <div
                                className="relay-photo-banner"
                                onClick={() => setViewingRelay(r)}
                              >
                                <img
                                  src={mainPhoto}
                                  alt={`Foto ${r.subestacao}`}
                                  loading="lazy"
                                />
                                <span className="zoom-hint">
                                  {totalPhotos > 1
                                    ? `Ver ${totalPhotos} fotos`
                                    : "Ampliar"}
                                </span>
                              </div>

                              {/* Corpo com specs + botões à direita */}
                              <div className="relay-info-section">
                                <div className="relay-info-list">
                                  <div className="info-line">
                                    <svg
                                      className="info-icon"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.1"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M8 21l4-16 4 16" />
                                      <path d="M6 10h12" />
                                      <path d="M7.5 15h9" />
                                      <path d="M9 10l6 5M15 10l-6 5" />
                                      <path d="M9 5h6" />
                                    </svg>
                                    <span>
                                      <strong>Bay:</strong> {r.bay || "—"}
                                    </span>
                                    <span className="info-sep">|</span>
                                    <span>
                                      <strong>Nº Op.:</strong> {r.numOp || "—"}
                                    </span>
                                  </div>

                                  <div className="info-line">
                                    <svg
                                      className="info-icon"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                    >
                                      <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.1 13.7-2.6-2.6 1.2-1.2 1.4 1.4 3.6-3.6 1.2 1.2-4.8 4.8z" />
                                    </svg>
                                    <span>
                                      <strong>Equipamento:</strong>{" "}
                                      {r.equipamento || "—"}
                                    </span>
                                    <span className="info-sep">|</span>
                                    <span>
                                      <strong>Marca:</strong> {r.marca || "—"}
                                    </span>
                                  </div>

                                  <div className="info-line">
                                    <svg
                                      className="info-icon"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                    >
                                      <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.05 7.05 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.7 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.4 1.05.72 1.63.94l.36 2.54c.05.24.25.42.5.42h3.84c.25 0 .45-.18.5-.42l.36-2.54c.58-.23 1.12-.54 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
                                    </svg>
                                    <span>
                                      <strong>Tipo:</strong> {r.tipo || "—"}
                                    </span>
                                  </div>

                                  <div className="info-line">
                                    <svg
                                      className="info-icon"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.1"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                      <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
                                    </svg>
                                    <span>
                                      <strong>Modelo:</strong> {r.modelo || "—"}
                                    </span>
                                    <span className="info-sep">|</span>
                                    <span>
                                      <strong>Nº série:</strong>{" "}
                                      {r.numSerie || "—"}
                                    </span>
                                  </div>
                                </div>

                                {canEdit && (
                                  <div className="photo-side-actions-v2">
                                    <button
                                      type="button"
                                      className="btn-v2 btn-v2-edit"
                                      onClick={() => openEditRelayModal(r)}
                                    >
                                      <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.3"
                                      >
                                        <path
                                          d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      </svg>
                                      <span>Editar</span>
                                    </button>

                                    <button
                                      type="button"
                                      className="btn-v2 btn-v2-photos"
                                      onClick={() => triggerAddMorePhotos(r)}
                                    >
                                      <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                      >
                                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                        <circle cx="12" cy="13" r="4" />
                                      </svg>
                                      <span>Fotos</span>
                                    </button>

                                    <button
                                      type="button"
                                      className="btn-v2 btn-v2-delete"
                                      onClick={() => handleDeleteRelay(r)}
                                    >
                                      <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                      >
                                        <path
                                          d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      </svg>
                                      <span>Excluir</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Barra inferior azul-clara */}
                              <div
                                className={`relay-bottom-strip wave-${brand?.type || "default"}`}
                              >
                                {/* Onda decorativa dinâmica conforme a cor da marca */}
                                <svg
                                  className="relay-bottom-wave"
                                  viewBox="0 0 180 64"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                >
                                  <path d="M0,64 C48,60 88,42 124,20 C145,7 164,1 180,0 L180,64 Z" />
                                </svg>

                                <div className="relay-bottom-left">
                                  <span className="bottom-numop">
                                    {r.numOp || "—"}
                                  </span>
                                  <span className="bottom-sep" />
                                  <div className="bottom-bay">
                                    <small>BAY</small>
                                    <strong>{r.bay || "—"}</strong>
                                  </div>
                                  <span className="bottom-sep" />
                                  <span className="bottom-equip">
                                    {r.equipamento || "Equipamento"}
                                  </span>
                                </div>

                                <div className="relay-bottom-brand">
                                  {brand &&
                                    (brand.logo &&
                                    brand.type !== "siemens" &&
                                    brand.type !== "ge" ? (
                                      <img
                                        src={brand.logo}
                                        alt={brand.label}
                                        className={`brand-logo-img brand-logo-${brand.type}`}
                                      />
                                    ) : (
                                      <span
                                        className={`brand-mark brand-${brand.type}`}
                                        style={
                                          brand.type === "siemens"
                                            ? {
                                                color: "#008B8B",
                                                fontFamily:
                                                  "'Segoe UI', Arial, Helvetica, sans-serif",
                                                fontSize: "1.05rem",
                                                fontWeight: 900,
                                                letterSpacing: "-0.02em",
                                                textTransform: "uppercase",
                                                border: "none",
                                                background: "transparent",
                                                padding: 0,
                                                lineHeight: 1,
                                              }
                                            : brand.type === "ge"
                                              ? {
                                                  color: "#6D28D9",
                                                  fontFamily:
                                                    "'Segoe UI', Arial, Helvetica, sans-serif",
                                                  fontSize: "0.95rem",
                                                  fontWeight: 800,
                                                  fontStyle: "italic",
                                                  letterSpacing: "-0.03em",
                                                  border: "none",
                                                  borderRadius: 0,
                                                  background: "transparent",
                                                  padding: 0,
                                                  lineHeight: 1,
                                                }
                                              : undefined
                                        }
                                      >
                                        {brand.type === "ge"
                                          ? "General Electric"
                                          : brand.label}
                                      </span>
                                    ))}
                                </div>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </section>
  {/* 👇 COLA O CÓDIGO DO PASSO 3.2 AQUI 👇 */}
  {totalPages > 1 && (
    <nav className="pagination-bar" aria-label="Paginação de relés">
      <button
        type="button"
        className="page-btn"
        onClick={() => goToPage(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
      >
        &lt;
      </button>

      {Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return (
          <button
            key={page}
            type="button"
            className={`page-btn ${currentPage === page ? "active" : ""}`}
            onClick={() => goToPage(page)}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        className="page-btn"
        onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
      >
        &gt;
      </button>
    </nav>
  )}
                  </main>
                </>
              )}

              {activeNav === "relatorios" && (
                <main className="main-container">
                  <ReportsView relays={relays} allStatuses={allStatuses} />
                </main>
              )}

              {activeNav === "manutencao" && (
                <main className="main-container">
                  <MaintenanceView
                    relays={relays}
                    allObras={allObras}
                    maintenances={maintenances}
                    canEdit={canEdit}
                    onScheduleMaintenance={handleScheduleMaintenance}
                    onUpdateMaintenanceStatus={handleUpdateMaintenanceStatus}
                    onDeleteMaintenance={handleDeleteMaintenance}
                    showToast={showToast}
                  />
                </main>
              )}
            </div>
          </div>

          <Footer />

          <RelayModal
            isOpen={relayModalOpen}
            relay={editingRelay}
            initialPhoto={capturedInitialPhoto}
            obras={allObras}
            onClose={() => {
              setRelayModalOpen(false);
              setEditingRelay(null);
              setCapturedInitialPhoto("");
            }}
            onSave={handleSaveRelay}
            showToast={showToast}
          />

          <ViewModal
            relay={viewingRelay}
            canEdit={canEdit}
            onClose={() => setViewingRelay(null)}
            onEdit={openEditRelayModal}
            onDelete={handleDeleteRelay}
            onAddMorePhotos={triggerAddMorePhotos}
            onRemovePhoto={handleRemoveSinglePhoto}
          />

          <ConfirmModal
            aberto={Boolean(relayParaExcluir)}
            titulo="Excluir equipamento?"
            mensagem={`Deseja realmente excluir este equipamento de ${relayParaExcluir?.subestacao || ""}?`}
            textoConfirmar="Sim, excluir"
            textoCancelar="Cancelar"
            onCancelar={() => setRelayParaExcluir(null)}
            onConfirmar={confirmarExclusao}
          />
        </>
      )}

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
