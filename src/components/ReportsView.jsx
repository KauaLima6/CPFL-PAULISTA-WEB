import { useMemo, useState } from "react";

export default function ReportsView({ relays = [], allStatuses = [] }) {
  const [selectedObra, setSelectedObra] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [includeResumo, setIncludeResumo] = useState(true);
  const [includeLista, setIncludeLista] = useState(true);
  const [includeFotos, setIncludeFotos] = useState(true);
  const [customTitle, setCustomTitle] = useState(
    "Relatório de Campo - Obras 2026",
  );
  const [responsavel, setResponsavel] = useState("Eng. Mateus Silva");

  // Lista única de obras/subestações
  const subestacoesList = useMemo(() => {
    const set = new Set(
      relays
        .map((r) => (r.subestacao || "").trim().toUpperCase())
        .filter(Boolean),
    );
    return Array.from(set).sort();
  }, [relays]);

  // Lista única de status (usa allStatuses ou extrai dos relés)
  const statusOptions = useMemo(() => {
    const set = new Set(allStatuses.filter(Boolean));
    relays.forEach((r) => {
      if (r.status) set.add(r.status.trim());
    });
    return Array.from(set);
  }, [relays, allStatuses]);

  // Relés filtrados para o relatório
  const filteredRelays = useMemo(() => {
    return relays.filter((r) => {
      const sub = (r.subestacao || "").trim().toUpperCase();
      const st = (r.status || "").trim().toLowerCase();

      const matchObra = !selectedObra || sub === selectedObra;
      const matchStatus =
        !selectedStatus || st === selectedStatus.toLowerCase();

      return matchObra && matchStatus;
    });
  }, [relays, selectedObra, selectedStatus]);

  // Contadores do Resumo Executivo
  const summaryStats = useMemo(() => {
    const total = filteredRelays.length;
    const emAndamento = filteredRelays.filter((r) => {
      const st = (r.status || "").toLowerCase();
      return (
        st.includes("andamento") ||
        st.includes("comissionamento") ||
        st.includes("manutenção")
      );
    }).length;
    const concluidos = filteredRelays.filter((r) => {
      const st = (r.status || "").toLowerCase();
      return st.includes("conclu") || st.includes("operação");
    }).length;

    return { total, emAndamento, concluidos };
  }, [filteredRelays]);

  // Amostra de fotos das plaquetas (até 3)
  const samplePhotos = useMemo(() => {
    return filteredRelays
      .flatMap((r) =>
        (r.fotos || []).map((src) => ({
          src,
          label: `${r.subestacao || "SE"} - ${r.bay || r.numOp || "Plaqueta"}`,
        })),
      )
      .slice(0, 3);
  }, [filteredRelays]);

  const dataAtual = new Date().toLocaleDateString("pt-BR");

  const handleGenerateReport = () => {
    window.print();
  };

  return (
    <div className="reports-central">
      {/* Topo: Título + Botão Gerar Relatório */}
      <div className="reports-central-header">
        <div className="reports-central-heading">
          <h2 className="reports-central-title">Central de Relatórios</h2>
          <p className="reports-central-subtitle">
            Gere relatórios técnicos das subestações em PDF
          </p>
        </div>

        <button
          type="button"
          className="reports-generate-btn"
          onClick={handleGenerateReport}
        >
          <span>📄</span>
          <span>Gerar Relatório</span>
        </button>
      </div>

      {/* Grid principal: Configuração (esq) + Pré-visualização (dir) */}
      <div className="reports-central-grid">
        {/* Card de Configuração */}
        <section className="reports-config-card">
          <h3 className="reports-card-title">Configuração do Relatório</h3>

          <div className="reports-field">
            <label htmlFor="report-obra">Obra / Subestação</label>
            <select
              id="report-obra"
              value={selectedObra}
              onChange={(e) => setSelectedObra(e.target.value)}
            >
              <option value="">Todas as Obras (Geral)</option>
              {subestacoesList.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="reports-field">
            <label htmlFor="report-status">Status dos Equipamentos</label>
            <select
              id="report-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">Todos os Status</option>
              {statusOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="reports-field">
            <span className="reports-field-label">Incluir no Relatório</span>

            <label className="reports-checkbox">
              <input
                type="checkbox"
                checked={includeResumo}
                onChange={(e) => setIncludeResumo(e.target.checked)}
              />
              <span>Resumo Executivo (Gráficos e Totais)</span>
            </label>

            <label className="reports-checkbox">
              <input
                type="checkbox"
                checked={includeLista}
                onChange={(e) => setIncludeLista(e.target.checked)}
              />
              <span>Lista Detalhada de Equipamentos</span>
            </label>

            <label className="reports-checkbox">
              <input
                type="checkbox"
                checked={includeFotos}
                onChange={(e) => setIncludeFotos(e.target.checked)}
              />
              <span>Fotos das Plaquetas (Anexo)</span>
            </label>
          </div>

          <div className="reports-field">
            <label htmlFor="report-title">Título Personalizado</label>
            <input
              id="report-title"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
            />
          </div>

          <div className="reports-field">
            <label htmlFor="report-resp">Responsável Técnico</label>
            <input
              id="report-resp"
              type="text"
              value={responsavel}
              onChange={(e) => setResponsavel(e.target.value)}
            />
          </div>
        </section>

        {/* Card de Pré-visualização */}
        <section className="reports-preview-card">
          <div className="reports-preview-topbar">
            <h3 className="reports-card-title">Pré-visualização do Documento</h3>
            <div className="reports-preview-actions">
              <button
                type="button"
                className="reports-icon-btn"
                title="Imprimir"
                onClick={handleGenerateReport}
              >
                🖨️
              </button>
              <button
                type="button"
                className="reports-icon-btn"
                title="Baixar PDF"
                onClick={handleGenerateReport}
              >
                ⬇️
              </button>
            </div>
          </div>

          {/* Folha branca do documento */}
          <div className="reports-paper">
            <div className="reports-paper-header">
              <div className="reports-paper-brand">
                <div className="reports-paper-logo">R&amp;L</div>
                <div>
                  <strong>R&amp;L ENGENHARIA</strong>
                  <span>SISTEMAS DE PROTEÇÃO E CONTROLE</span>
                </div>
              </div>

              <div className="reports-paper-meta">
                <strong>{customTitle || "RELATÓRIO TÉCNICO DE CAMPO"}</strong>
                <span>Obra: {selectedObra || "Todas as Obras"}</span>
                <span>
                  Data: {dataAtual} • {responsavel || "Responsável não informado"}
                </span>
              </div>
            </div>

            <hr className="reports-paper-divider" />

            {includeResumo && (
              <div className="reports-paper-section">
                <h4>1. Resumo Executivo</h4>
                <div className="reports-paper-kpis">
                  <div className="reports-paper-kpi">
                    <span>TOTAL DE RELÉS</span>
                    <strong>{summaryStats.total}</strong>
                  </div>
                  <div className="reports-paper-kpi is-amber">
                    <span>EM ANDAMENTO</span>
                    <strong>{summaryStats.emAndamento}</strong>
                  </div>
                  <div className="reports-paper-kpi is-green">
                    <span>CONCLUÍDOS</span>
                    <strong>{summaryStats.concluidos}</strong>
                  </div>
                </div>
              </div>
            )}

            {includeLista && (
              <div className="reports-paper-section">
                <h4>2. Lista de Equipamentos (Amostra)</h4>
                <div className="reports-paper-table-wrap">
                  <table className="reports-paper-table">
                    <thead>
                      <tr>
                        <th>Subestação</th>
                        <th>Bay</th>
                        <th>Equipamento</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRelays.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="reports-paper-empty">
                            Nenhum equipamento encontrado para este filtro.
                          </td>
                        </tr>
                      ) : (
                        filteredRelays.slice(0, 5).map((r) => {
                          const isDone =
                            (r.status || "").toLowerCase().includes("operação") ||
                            (r.status || "").toLowerCase().includes("conclu");
                          return (
                            <tr key={r.id}>
                              <td>{r.subestacao || "—"}</td>
                              <td>{r.bay || "—"}</td>
                              <td>{r.equipamento || r.modelo || "—"}</td>
                              <td>
                                <span
                                  className={`reports-paper-badge ${
                                    isDone ? "is-done" : "is-progress"
                                  }`}
                                >
                                  {r.status || "—"}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {includeFotos && (
              <div className="reports-paper-section">
                <h4>3. Galeria de Evidências (Amostra)</h4>
                <div className="reports-paper-gallery">
                  {samplePhotos.length > 0 ? (
                    samplePhotos.map((photo, idx) => (
                      <div key={idx} className="reports-paper-photo">
                        <img src={photo.src} alt={photo.label} />
                        <span>{photo.label}</span>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="reports-paper-placeholder">📷 Foto 1</div>
                      <div className="reports-paper-placeholder">📷 Foto 2</div>
                      <div className="reports-paper-placeholder">📷 Foto 3</div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}