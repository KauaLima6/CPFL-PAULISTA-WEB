import { apiRequest } from "../services/api";

/**
 * Converte File/Blob ou dataURL em base64 (JPEG otimizado até 1600px)
 * para enviar rápido ao back-end mantendo os números bem nítidos.
 */
async function imagemParaBase64(imagem) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    let objectUrl = null;
    if (imagem instanceof File || imagem instanceof Blob) {
      objectUrl = URL.createObjectURL(imagem);
      img.src = objectUrl;
    } else {
      img.src = imagem;
    }

    img.onload = () => {
      try {
        const MAX_SIDE = 1600;
        let { width, height } = img;

        if (width > MAX_SIDE || height > MAX_SIDE) {
          const ratio = Math.min(MAX_SIDE / width, MAX_SIDE / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error("Não foi possível processar a imagem."));
    };
  });
}

export async function lerDadosDaPlaca(imagem, aoAtualizarProgresso) {
  if (aoAtualizarProgresso) aoAtualizarProgresso(20);

  const imageBase64 = await imagemParaBase64(imagem);

  if (aoAtualizarProgresso) aoAtualizarProgresso(50);

  const dados = await apiRequest("/ler-placa", {
    method: "POST",
    body: JSON.stringify({ imageBase64 }),
  });

  if (aoAtualizarProgresso) aoAtualizarProgresso(100);

  return {
    subestacao: dados.subestacao || "",
    bay: dados.bay || "",
    numOp: dados.numOp || "",
    equipamento: dados.equipamento || "",
    marca: dados.marca || "",
    tipo: dados.tipo || "",
    modelo: dados.modelo || "",
    numSerie: dados.numSerie || "",
  };
}
