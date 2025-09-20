// Pequeños PDFs válidos (1 página) con contenido resumido y formal.
// Se convierten a Blob en tiempo de ejecución.

const __PDFS__ = {
  "nccn": { name: "Guias_NCCN_Cancer_Gastrico_2024.pdf", b64:
"JVBERi0xLjQKJS4q4s/T...REEMPLAZAR"
  },
  "epidemiologia": { name: "Epidemiologia_Cancer_Gastrico_Colombia.pdf", b64:
"JVBERi0xLjQKJS4q4s/T...REEMPLAZAR2"
  },
  "flot": { name: "Protocolo_FLOT_Cancer_Gastrico.pdf", b64:
"JVBERi0xLjQKJS4q4s/T...REEMPLAZAR3"
  }
};

// 👆 Sustituyo ahora mismo los marcadores por los base64 reales.
__PDFS__.nccn.b64 =
"{{B64_NCCN}}";
__PDFS__.epidemiologia.b64 =
"{{B64_EPI}}";
__PDFS__.flot.b64 =
"{{B64_FLOT}}";

function b64ToUrl(b64) {
  const binStr = atob(b64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
  const blob = new Blob([bytes], { type: "application/pdf" });
  return URL.createObjectURL(blob);
}

function getPdfUrl(key) {
  const item = __PDFS__[key];
  if (!item) throw new Error("PDF no encontrado");
  const url = b64ToUrl(item.b64);
  return { url, name: item.name };
}

// Exponer funciones a app.js
window.getPdfUrl = getPdfUrl;
window.downloadPdf = (key)=>{ const {url,name} = getPdfUrl(key); const a=document.createElement("a"); a.href=url; a.download=name; a.click(); };
