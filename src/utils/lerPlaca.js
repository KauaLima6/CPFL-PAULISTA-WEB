import { createWorker } from 'tesseract.js';

const MARCAS_CONHECIDAS = [
  'SEL',
  'SCHWEITZER',
  'ABB',
  'SIEMENS',
  'GE',
  'GENERAL ELECTRIC',
  'SCHNEIDER',
  'ALSTOM',
  'AREVA',
  'WEG',
  'PEXTRON',
  'REASON',
  'TREETECH',
  'EATON',
  'TOSHIBA',
  'HITACHI',
  'MITSUBISHI',
  'ARTECHE',
];

/**
 * Converte a imagem para escala de cinza com contraste reforçado
 * para melhorar a leitura do Tesseract em placas de equipamentos.
 */
async function preprocessarImagem(imagem) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    let objectUrl = null;
    if (imagem instanceof File || imagem instanceof Blob) {
      objectUrl = URL.createObjectURL(imagem);
      img.src = objectUrl;
    } else {
      img.src = imagem;
    }

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        // Se a foto for pequena, aumenta um pouco para melhorar a nitidez das letras
        const scale = img.width < 1200 ? 1.5 : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Escala de cinza + aumento de contraste
        const contraste = 1.45;
        for (let i = 0; i < data.length; i += 4) {
          let cinza = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          cinza = (cinza - 128) * contraste + 128;
          cinza = Math.max(0, Math.min(255, cinza));
          data[i] = cinza;
          data[i + 1] = cinza;
          data[i + 2] = cinza;
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas);
      } catch {
        resolve(imagem);
      } finally {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      resolve(imagem);
    };
  });
}

function limparValor(valor) {
  if (!valor) return '';
  return valor
    .replace(/^[:\-–—.\s]+/, '')
    .replace(/[\s]+/g, ' ')
    .trim();
}

export async function lerDadosDaPlaca(imagem, aoAtualizarProgresso) {
  const imagemTratada = await preprocessarImagem(imagem);

  const worker = await createWorker(['por', 'eng'], 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && aoAtualizarProgresso) {
        aoAtualizarProgresso(Math.round(m.progress * 100));
      }
    },
  });

  try {
    const {
      data: { text },
    } = await worker.recognize(imagemTratada);

    console.log('=== TEXTO LIDO DA PLACA ===\n' + text);

    const extrair = (regex) => {
      const match = text.match(regex);
      return match ? limparValor(match[1]) : '';
    };

    const textoUpper = text.toUpperCase();

    // 1. Número de Série
    let numSerie = extrair(
      /(?:n[º°o.]?\s*(?:de\s*)?s[ée]rie|serial(?:\s*(?:no|num|number))?|s\/n|n\.?\s*s\.?|serie)\s*[:\-–.]?\s*([A-Z0-9][A-Z0-9\-/]{2,})/i
    );

    // 2. Modelo
    const modelo = extrair(
      /(?:modelo|model|mod\.?|cat(?:\.\s*no)?\.?|ref\.?|p\/n|part\s*no\.?)\s*[:\-–.]?\s*([A-Z0-9][A-Z0-9\-/.]{1,})/i
    );

    // 3. Marca / Fabricante (por rótulo ou por lista de marcas conhecidas)
    let marca = extrair(
      /(?:fabricante|marca|mfg\.?|manufacturer|brand)\s*[:\-–.]?\s*([A-Za-z0-9\s\-&]+?)(?:\n|$)/i
    );
    if (!marca) {
      const encontrada = MARCAS_CONHECIDAS.find((m) =>
        new RegExp(`\\b${m}\\b`, 'i').test(textoUpper)
      );
      if (encontrada) marca = encontrada;
    }

    // 4. Tipo
    const tipo = extrair(
      /(?:tipo|type|fun[çc][ãa]o)\s*[:\-–.]?\s*([A-Za-zÀ-ÿ0-9\s\-/.]+?)(?:\n|$)/i
    );

    // 5. Equipamento
    const equipamento = extrair(
      /(?:equipamento|equip\.?|descri[çc][ãa]o)\s*[:\-–.]?\s*([A-Za-zÀ-ÿ0-9\s\-/.]+?)(?:\n|$)/i
    );

    // 6. Nº Op.
    const numOp = extrair(
      /(?:n[º°o.]?\s*op\.?|opera[çc][ãa]o|tag|c[óo]d\.?\s*op\.?)\s*[:\-–.]?\s*([A-Z0-9\-/.]+)/i
    );

    // 7. Bay
    const bay = extrair(
      /(?:bay|painel|cub[íi]culo|alimentador|vao|v[ãa]o)\s*[:\-–.]?\s*([A-Za-zÀ-ÿ0-9\s\-/+]+?)(?:\n|$)/i
    );

    // 8. Subestação
    const subestacao = extrair(
      /(?:subesta[çc][ãa]o|s\.?e\.?)\s*[:\-–.]?\s*([A-Za-zÀ-ÿ0-9\s\-/]+?)(?:\n|$)/i
    );

    const resultado = {
      textoBruto: text,
      numSerie,
      modelo,
      marca,
      tipo,
      equipamento,
      numOp,
      bay,
      subestacao,
    };

    console.log('=== CAMPOS IDENTIFICADOS ===', resultado);
    return resultado;
  } finally {
    await worker.terminate();
  }
}