const API_URL =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:3000/api`;

const META_PREFIX = '__CPFL_META__:';

export async function apiRequest(endpoint, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao comunicar com a API.');
  }

  return data;
}

function parsePhotosField(rawPhoto) {
  if (!rawPhoto) return [];
  if (Array.isArray(rawPhoto)) return rawPhoto.filter(Boolean);

  const str = String(rawPhoto).trim();
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return [str];
    }
  }
  return [str];
}

function parseNotesMeta(rawNotes) {
  const str = String(rawNotes || '');
  if (str.startsWith(META_PREFIX)) {
    try {
      return JSON.parse(str.slice(META_PREFIX.length));
    } catch {
      return { observacao: str };
    }
  }
  return { observacao: str };
}

export function normalizeRelay(r) {
  const meta = parseNotesMeta(r.notes);
  const fotos = parsePhotosField(r.photo);

  const cleanTag = r.tag === 'A DEFINIR' ? '' : (r.tag || '');
  const cleanModel = r.model === 'A DEFINIR' ? '' : (r.model || '');

  return {
    id: String(r.id),
    subestacao: r.obra || '',
    status: r.status || 'Em Estoque',
    bay: meta.bay ?? r.panel ?? '',
    numOp: meta.numOp ?? cleanTag,
    equipamento: meta.equipamento ?? r.ansi ?? '',
    marca: meta.marca ?? '',
    tipo: meta.tipo ?? '',
    modelo: meta.modelo ?? cleanModel,
    numSerie: meta.numSerie ?? '',
    observacao: meta.observacao ?? '',
    fotos,
    createdBy: r.createdBy || r.created_by || '',
    editedBy: meta.editedBy || '',
    editedAt: meta.editedAt || '',
    updatedAt: r.updatedAt
      ? r.updatedAt
      : r.updated_at
        ? new Date(r.updated_at).toLocaleString('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            dateStyle: 'short',
            timeStyle: 'short',
          })
        : '',
  };
}

export function serializeRelayPayload(form) {
  const subestacao = (form.subestacao || '').trim().toUpperCase();
  const status = (form.status || '').trim() || 'Em Estoque';
  const bay = (form.bay || '').trim();
  const numOp = (form.numOp || '').trim().toUpperCase();
  const equipamento = (form.equipamento || '').trim();
  const marca = (form.marca || '').trim().toUpperCase();
  const tipo = (form.tipo || '').trim();
  const modelo = (form.modelo || '').trim();
  const numSerie = (form.numSerie || '').trim().toUpperCase();
  const observacao = (form.observacao || '').trim();
  const fotos = Array.isArray(form.fotos) ? form.fotos.filter(Boolean) : [];

  const meta = {
    bay,
    numOp,
    equipamento,
    marca,
    tipo,
    modelo,
    numSerie,
    observacao,
    editedBy: form.editedBy || '',
    editedAt: form.editedAt || '',
  };

  const combinedModel = [marca, modelo].filter(Boolean).join(' ') || 'A DEFINIR';

  return {
    obra: subestacao,
    tag: numOp || 'A DEFINIR',
    model: combinedModel,
    ansi: equipamento,
    panel: bay,
    voltage: tipo || '125 Vcc',
    status,
    notes: META_PREFIX + JSON.stringify(meta),
    photo: JSON.stringify(fotos),
  };
}