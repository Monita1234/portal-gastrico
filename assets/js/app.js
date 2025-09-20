// --- utilidades
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

let currentSection = "inicio";

// ===== enrutador de secciones (muestra y carga contenido si falta)
function showSection(id) {
  // ocultar todas
  $$(".section").forEach(s => s.classList.remove("active"));
  // activar destino
  const target = document.getElementById(id);
  if (!target) return;
  target.classList.add("active");
  currentSection = id;

  // estados activos en menú superior y lateral
  $$(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.section === id));
  $$(".side-link").forEach(a => a.classList.toggle("active", a.dataset.section === id));

  // render lazy: solo la primera vez
  if (!target.dataset.loaded) {
    renderSection(id, target);
    target.dataset.loaded = "1";
  }
}

// ===== delegación global de clicks (funciona aunque el DOM cambie)
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-section]");
  if (!link) return;
  e.preventDefault();
  const id = link.dataset.section;
  if (id) showSection(id);
});

// ===== modal simple (para videos / PDFs)
const modal = $("#modal");
const mBody = $("#modalBody");
const mTitle = $("#modalTitle");
const mFoot = $("#modalFoot");

function openModal(title, html, footHTML = "") {
  mTitle.textContent = title;
  mBody.innerHTML = html;
  mFoot.innerHTML = footHTML;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  mBody.innerHTML = "";
  mFoot.innerHTML = "";
}
document.addEventListener("click", e => {
  if (e.target.matches("[data-close-modal]") || e.target === modal?.querySelector(".modal-backdrop")) {
    closeModal();
  }
});

// ===== videos (IDs en español)
const YT = {
  anatomia:     { id: "wF-ag1guQKA", t: "Anatomía del estómago (ES)" },
  endoscopia:   { id: "VF8dDn1kHOI", t: "Endoscopia diagnóstica (ES)" },
  radioterapia: { id: "JheFXZxBMUE", t: "Radioterapia (ES)" },
};
function openVideo(key) {
  const v = YT[key]; if (!v) return;
  openModal(v.t, `
    <div style="position:relative; padding-bottom:56.25%; height:0;">
      <iframe src="https://www.youtube.com/embed/${v.id}?autoplay=1"
        title="${v.t}" style="position:absolute; inset:0; width:100%; height:100%; border:0;"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
  `, `<button class="btn outline" data-close-modal>Cerrar</button>`);
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-open-video]");
  if (t) { e.preventDefault(); openVideo(t.dataset.openVideo); }
});

// ===== PDFs (usa funciones expuestas en pdfs.js)
function openPdfModal(key) {
  try {
    const { url, name } = getPdfUrl(key);
    openModal("Documento PDF",
      `<embed src="${url}#toolbar=1&navpanes=0" type="application/pdf" style="width:100%; height:70vh; border:0;" />`,
      `<a class="btn" href="${url}" download="${name}">⬇️ Descargar (${name})</a>
       <button class="btn outline" data-close-modal>Cerrar</button>`);
  } catch (err) {
    openModal("PDF no disponible", `<p style="margin:0">No se pudo abrir el documento.</p>`,
      `<button class="btn outline" data-close-modal>Cerrar</button>`);
  }
}

// ===== contenido de cada sección (texto + imágenes + acciones)
function renderSection(id, el) {
  switch (id) {
    case "anatomia":
      el.innerHTML = `
        <h1 class="section-title">Anatomía y fisiología del estómago</h1>
        <div class="grid cols-2">
          <div class="feature">
            <h3>Regiones y funciones</h3>
            <p><strong>Cardias</strong>, <strong>fundus</strong>, <strong>cuerpo</strong>, <strong>antro</strong> y <strong>píloro</strong>.
               Funciones: <em>almacenamiento</em>, <em>secreción</em> (HCl/pepsina) y <em>motilidad</em>.</p>
            <button class="btn outline" data-open-video="anatomia">Ver video en español</button>
          </div>
          <div class="feature">
            <img src="assets/img/anatomia.svg" alt="Anatomía" style="width:100%; height:220px; object-fit:contain" />
          </div>
        </div>`;
      break;

    case "factores":
      el.innerHTML = `
        <h1 class="section-title">Factores de riesgo</h1>
        <div class="grid cols-3">
          <div class="feature"><strong>Helicobacter pylori</strong> — principal factor (tipo intestinal).</div>
          <div class="feature"><strong>Tabaquismo</strong> — daño mucoso y ↑ riesgo.</div>
          <div class="feature"><strong>Dieta alta en sal</strong> — favorece colonización y lesión.</div>
          <div class="feature"><strong>Genética</strong> — p.ej., mutación <code>CDH1</code>.</div>
          <div class="feature"><strong>Procesados</strong> — nitratos/nitritos.</div>
          <div class="feature"><strong>Baja ingesta de frutas</strong> — menos antioxidantes.</div>
        </div>`;
      break;

    case "sintomas":
      el.innerHTML = `
        <h1 class="section-title">Signos y síntomas</h1>
        <div class="grid cols-2">
          <div class="feature"><strong>Comunes:</strong> dispepsia, saciedad temprana, pérdida de peso.</div>
          <div class="feature"><strong>Alarma:</strong> anemia, hematemesis/melena, disfagia progresiva.</div>
        </div>`;
      break;

    case "diagnostico":
      el.innerHTML = `
        <h1 class="section-title">Métodos diagnósticos</h1>
        <div class="grid cols-2">
          <div class="feature">
            <h3>Enfoque</h3>
            <p><strong>Endoscopia con biopsia</strong> (estándar de oro). <strong>EUS</strong> para T/N.
               <strong>TC</strong> y <strong>PET-TC</strong> para extensión.</p>
            <div class="btn-row">
              <button class="btn" id="btnPDFNCCN">📄 Guías NCCN 2024 (PDF)</button>
              <button class="btn outline" data-open-video="endoscopia">Ver video en español</button>
            </div>
          </div>
          <div class="feature">
            <img src="assets/img/diagnostico.svg" alt="Diagnóstico" style="width:100%; height:220px; object-fit:contain" />
          </div>
        </div>`;
      $("#btnPDFNCCN")?.addEventListener("click", () => openPdfModal("nccn"));
      break;

    case "estadificacion":
      el.innerHTML = `
        <h1 class="section-title">Estadificación TNM</h1>
        <div class="grid cols-3">
          <div class="feature"><h4>T (tumor)</h4>T1: mucosa/submucosa · T2: muscular · T3: subserosa · T4: serosa/adyacentes.</div>
          <div class="feature"><h4>N (ganglios)</h4>N0: 0 · N1: 1–2 · N2: 3–6 · N3: ≥7.</div>
          <div class="feature"><h4>M (metástasis)</h4>M0: no · M1: sí.</div>
        </div>`;
      break;

    case "tratamiento":
      el.innerHTML = `
        <h1 class="section-title">Tratamiento</h1>
        <div class="grid cols-2">
          <div class="feature">
            <h3>Estrategia</h3>
            <p><strong>Cirugía</strong> (gastrectomía + linfadenectomía), <strong>quimioterapia perioperatoria</strong> (FLOT),
               <strong>radioterapia</strong> selectiva y <strong>terapias dirigidas</strong> según biomarcadores.</p>
            <div class="btn-row">
              <button class="btn" id="btnPDFFLOT">📄 Protocolo FLOT (PDF)</button>
              <button class="btn outline" data-open-video="radioterapia">Radioterapia (video)</button>
            </div>
          </div>
          <div class="feature">
            <img src="assets/img/tratamiento.svg" alt="Tratamiento" style="width:100%; height:220px; object-fit:contain" />
          </div>
        </div>`;
      $("#btnPDFFLOT")?.addEventListener("click", () => openPdfModal("flot"));
      break;

    case "prevencion":
      el.innerHTML = `
        <h1 class="section-title">Prevención</h1>
        <div class="grid cols-3">
          <div class="feature"><strong>Erradicar H. pylori</strong> (terapia guiada por resistencia).</div>
          <div class="feature"><strong>Dieta saludable</strong> y menos sal/procesados.</div>
          <div class="feature"><strong>No fumar</strong> y alcohol con moderación.</div>
          <div class="feature"><strong>Tamizaje</strong> endoscópico en alto riesgo.</div>
        </div>`;
      break;

    case "impacto":
      el.innerHTML = `
        <h1 class="section-title">Impacto en salud pública</h1>
        <div class="feature">
          Alta carga en Asia oriental y región andina. En Colombia (incl. Nariño) influye ambiente y diagnóstico tardío.
        </div>`;
      break;

    case "casos":
      el.innerHTML = `
        <h1 class="section-title">Casos clínicos</h1>
        <div class="grid cols-2">
          <div class="feature">
            <h3>Caso 1 — Detección temprana</h3>
            Mujer 52 a., T1aN0. Resección endoscópica curativa.
            <button class="btn outline" id="btnCaso1">Descargar caso (PDF)</button>
          </div>
          <div class="feature">
            <h3>Caso 2 — Avanzado</h3>
            Hombre 65 a., metástasis. Manejo paliativo.
            <button class="btn outline" id="btnCaso2">Descargar caso (PDF)</button>
          </div>
        </div>`;
      $("#btnCaso1")?.addEventListener("click", () => openPdfModal("epidemiologia"));
      $("#btnCaso2")?.addEventListener("click", () => openPdfModal("epidemiologia"));
      break;

    case "recursos":
      el.innerHTML = `
        <h1 class="section-title">Recursos</h1>
        <div class="grid cols-2">
          <div class="feature">
            <h3>PDFs</h3>
            <ul>
              <li><button class="btn link" id="dlNCCN">📄 Guías NCCN 2024</button></li>
              <li><button class="btn link" id="dlEPI">📄 Epidemiología en Colombia</button></li>
              <li><button class="btn link" id="dlFLOT">📄 Protocolo FLOT</button></li>
            </ul>
          </div>
          <div class="feature">
            <h3>Videos (ES)</h3>
            <ul>
              <li><button class="btn link" data-open-video="anatomia">Anatomía del estómago</button></li>
              <li><button class="btn link" data-open-video="endoscopia">Endoscopia diagnóstica</button></li>
              <li><button class="btn link" data-open-video="radioterapia">Radioterapia</button></li>
            </ul>
          </div>
        </div>`;
      $("#dlNCCN")?.addEventListener("click", () => openPdfModal("nccn"));
      $("#dlEPI")?.addEventListener("click", () => openPdfModal("epidemiologia"));
      $("#dlFLOT")?.addEventListener("click", () => openPdfModal("flot"));
      break;
  }
}

// ===== arranque
document.addEventListener("DOMContentLoaded", () => {
  showSection("inicio");
});
