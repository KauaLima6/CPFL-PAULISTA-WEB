import * as XLSX from "xlsx";

export const DEFAULT_OBRAS = [
  "SE VIRADOURO",
  "SE BEBEDOURO",
  "SE BARRETOS",
  "SE JABOTICABAL",
  "SE MONTE AZUL",
  "SE RIBEIRÃO PRETO",
];

export const STATUS_OPTIONS = [
  "Em Estoque",
  "Em Operação",
  "Em Comissionamento",
  "Em Manutenção",
  "Reserva / Sobressalente",
];

export const BRAND_LOGOS = {
  abb: "https://commons.wikimedia.org/wiki/Special:FilePath/ABB_logo.svg",
  siemens: "",
  ge: "",
  schneider:
    "https://commons.wikimedia.org/wiki/Special:FilePath/Schneider_Electric_2007.svg",
  sel: "", // Cole aqui o link da logo da SEL (ou ex: '/img/sel-logo.png')
};

export function getStatusClass(status = "") {
  const s = status.toLowerCase();
  if (s.includes("operação") || s.includes("operacao")) return "status-op";
  if (s.includes("comissionamento")) return "status-com";
  if (s.includes("manutenção") || s.includes("manutencao")) return "status-man";
  return "status-res";
}

export function detectBrandBadge(marca = "", modelo = "") {
  const m = String(marca || "")
    .toUpperCase()
    .trim();
  const text = `${m} ${String(modelo || "").toUpperCase()}`.trim();

  const matchBrand = (str) => {
    if (str.includes("ABB")) {
      return { type: "abb", label: "ABB", logo: BRAND_LOGOS.abb };
    }
    if (str.includes("SIEMENS") || str.includes("SIPROTEC")) {
      return { type: "siemens", label: "SIEMENS", logo: BRAND_LOGOS.siemens };
    }
    if (
      /\bGE\b/.test(str) ||
      str.includes("GENERAL ELECTRIC") ||
      str.includes("MULTILIN")
    ) {
      return { type: "ge", label: "GE", logo: BRAND_LOGOS.ge };
    }
    if (
      str.includes("SCHNEIDER") ||
      str.includes("SEPAM") ||
      str.includes("MICOM")
    ) {
      return {
        type: "schneider",
        label: "Schneider",
        logo: BRAND_LOGOS.schneider,
      };
    }
    if (/\bSEL\b/.test(str) || str.startsWith("SEL-")) {
      return { type: "sel", label: "SEL", logo: BRAND_LOGOS.sel };
    }
    return null;
  };

  return (
    matchBrand(m) ||
    matchBrand(text) ||
    (m ? { type: "generic", label: m, logo: "" } : null)
  );
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function createPlaceholderRelayImage(title, subestacao) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1D63B8"/>
          <stop offset="65%" stop-color="#60A5FA"/>
          <stop offset="100%" stop-color="#CBD5E1"/>
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#sky)"/>
      <rect y="235" width="640" height="85" fill="#475569"/>
      <g stroke="#E2E8F0" stroke-width="3" fill="none" opacity="0.85">
        <path d="M90 245 L110 80 L130 245 M80 120 L140 120 M75 160 L145 160"/>
        <path d="M290 245 L315 65 L340 245 M275 110 L355 110 M270 155 L360 155"/>
        <path d="M495 245 L515 85 L535 245 M485 125 L545 125 M480 165 L550 165"/>
      </g>
      <rect x="18" y="18" rx="8" width="260" height="54" fill="rgba(15, 23, 42, 0.72)"/>
      <text x="32" y="42" fill="#FFFFFF" font-family="sans-serif" font-weight="bold" font-size="16">${escapeXml(subestacao || "CPFL PAULISTA")}</text>
      <text x="32" y="61" fill="#93C5FD" font-family="sans-serif" font-size="12">${escapeXml(title || "Sem foto anexada")}</text>
    </svg>
  `;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

export function resizeImageFile(file, maxDim = 850) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler imagem."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function resizeMultipleImageFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) =>
    f.type.startsWith("image/"),
  );
  return Promise.all(files.map((file) => resizeImageFile(file, 850)));
}

export function exportRelaysToExcel(relays) {
  const rows = relays.map((r) => ({
    Subestação: r.subestacao,
    Situação: r.status,
    Bay: r.bay,
    "Nº Op.": r.numOp,
    Equipamento: r.equipamento,
    Marca: r.marca,
    Tipo: r.tipo,
    Modelo: r.modelo,
    "Nº Série": r.numSerie,
    Observação: r.observacao,
    "Qtd. Fotos": r.fotos?.length || 0,
    Responsável: r.createdBy,
    "Última Atualização": r.updatedAt,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Relés CPFL");

  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `CPFL_Reles_Protecao_${dateStr}.xlsx`);
}
export function getAgoraBrasilia() {
  return new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatarDataBrasilia(valor) {
  if (!valor) return "—";

  // Se já vier no formato "22/12/2026, 23:15" ou "22/12/2026 23:15", devolve limpo
  if (
    typeof valor === "string" &&
    /^\d{2}\/\d{2}\/\d{4}[,\s]+\d{2}:\d{2}/.test(valor)
  ) {
    return valor.replace(",", " às");
  }

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return String(valor);

  const partes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(data);

  const p = Object.fromEntries(partes.map((item) => [item.type, item.value]));
  return `${p.day}/${p.month}/${p.year} às ${p.hour}:${p.minute}`;
}
