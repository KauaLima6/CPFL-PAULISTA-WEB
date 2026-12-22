import { createWorker } from 'tesseract.js';

export async function lerDadosDaPlaca(imagem, aoAtualizarProgresso) {
  const worker = await createWorker('por', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && aoAtualizarProgresso) {
        aoAtualizarProgresso(Math.round(m.progress * 100));
      }
    },
  });

  try {
    const { data: { text } } = await worker.recognize(imagem);
    console.log('Texto lido da placa:', text); // útil para ajustar as regex depois

    const extrair = (regex) => {
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    return {
      textoBruto: text,
      numeroSerie: extrair(/(?:n[º°o.]?\s*s[ée]rie|s\/n|serial|n\.?s\.?)\s*[:\-]?\s*([A-Z0-9\-/]+)/i),
      modelo: extrair(/(?:modelo|model|mod\.?)\s*[:\-]?\s*([A-Z0-9\-/.]+)/i),
      fabricante: extrair(/(?:fabricante|marca|mfg|manufacturer)\s*[:\-]?\s*([A-Za-z0-9\s\-&]+?)(?:\n|$)/i),
    };
  } finally {
    await worker.terminate();
  }
}