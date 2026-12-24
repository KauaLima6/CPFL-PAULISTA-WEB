import { useMemo, useState } from "react";
import { getStatusClass } from "../utils/helpers";

function parseRelayDate(value) {
  if (!value) return null;
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value;

  const str = String(value).trim();
  const iso = new Date(str);
  if (!Number.isNaN(iso.getTime())) return iso;

  // Fallback para formato brasileiro: DD/MM/AAAA ou DD/MM/AAAA HH:mm
  const match = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (match) {
    const [, dd, mm, yyyy] = match;
    const parsed = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

export default function ReportsView({ relays, allStatuses }) {
  const [subTab, setSubTab] = useState("situacao");

  const stats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let hoje = 0;
    let semana = 0;
    let mes = 0;
    let semData = 0;

    relays.forEach((r) => {
      const date = parseRelayDate(r.createdAt || r.created_at || r.updatedAt);
      if (!date) {
        semData += 1;
        return;
      }
      if (date >= startOfToday) hoje += 1;
      if (date >= startOfWeek) semana += 1;
      if (date >= startOfMonth) mes += 1;
    });

    const statusCountsMap = {};
    allStatuses.forEach((st) => {
      statusCountsMap[st] = 0;
    });
    relays.forEach((r) => {
      const key = (r.status || "Em Estoque").trim();
      statusCountsMap[key] = (statusCountsMap[key] || 0) + 1;
    });

    const byStatus = Object.entries(statusCountsMap)
      .map(([name, count]) => ({
        name,
        count,
        percent:
          relays.length > 0 ? Math.round((count / relays.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const subMap = {};
    relays.forEach((r) => {
      const key = (r.subestacao || "NÃO INFORMADA").trim().toUpperCase();
      subMap[key] = (subMap[key] || 0) + 1;
    });

    const bySubestacao = Object.entries(subMap)
      .map(([name, count]) => ({
        name,
        count,
        percent:
          relays.length > 0 ? Math.round((count / relays.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return { hoje, semana, mes, semData, byStatus, bySubestacao };
  }, [relays, allStatuses]);

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div>
          <h2>Dashboard de Relatórios</h2>
          <p>
            Acompanhamento de cadastros por período e distribuição por situação
          </p>
        </div>
        <div className="reports-total-badge">
          Total no sistema: <strong>{relays.length}</strong>
        </div>
      </div>

      {/* Cards de Cadastros: Dia / Semana / Mês */}
      <section className="reports-period-grid">
        <div className="report-period-card blue">
          <span className="report-period-label">Cadastrados Hoje</span>
          <strong className="report-period-value">{stats.hoje}</strong>
          <span className="report-period-hint">No dia de hoje</span>
        </div>

        <div className="report-period-card cyan">
          <span className="report-period-label">Últimos 7 Dias</span>
          <strong className="report-period-value">{stats.semana}</strong>
          <span className="report-period-hint">Acumulado da semana</span>
        </div>

        <div className="report-period-card green">
          <span className="report-period-label">Neste Mês</span>
          <strong className="report-period-value">{stats.mes}</strong>
          <span className="report-period-hint">Mês atual</span>
        </div>
      </section>

      {stats.semData > 0 && (
        <p className="reports-note">
          {stats.semData} equipamento(s) sem data registrada no banco não entram
          no recorte de período.
        </p>
      )}

      {/* Abas internas abaixo */}
      <div className="reports-panel">
        <div className="reports-subtabs">
          <button
            type="button"
            className={`reports-subtab ${subTab === "situacao" ? "active" : ""}`}
            onClick={() => setSubTab("situacao")}
          >
            Por Situação
          </button>
          <button
            type="button"
            className={`reports-subtab ${subTab === "subestacao" ? "active" : ""}`}
            onClick={() => setSubTab("subestacao")}
          >
            Por Subestação
          </button>
        </div>

        {subTab === "situacao" ? (
          <div className="reports-list">
            {stats.byStatus.map((item) => (
              <div key={item.name} className="report-bar-row">
                <div className="report-bar-top">
                  <span className={`status-pill ${getStatusClass(item.name)}`}>
                    {item.name}
                  </span>
                  <span className="report-bar-count">
                    <strong>{item.count}</strong> relé(s) • {item.percent}%
                  </span>
                </div>
                <div className="report-bar-track">
                  <div
                    className={`report-bar-fill ${getStatusClass(item.name)}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="reports-list">
            {stats.bySubestacao.length === 0 ? (
              <p className="reports-empty">
                Nenhuma subestação cadastrada ainda.
              </p>
            ) : (
              stats.bySubestacao.map((item) => (
                <div key={item.name} className="report-bar-row">
                  <div className="report-bar-top">
                    <span className="report-sub-name">{item.name}</span>
                    <span className="report-bar-count">
                      <strong>{item.count}</strong> relé(s) • {item.percent}%
                    </span>
                  </div>
                  <div className="report-bar-track">
                    <div
                      className="report-bar-fill status-res"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
