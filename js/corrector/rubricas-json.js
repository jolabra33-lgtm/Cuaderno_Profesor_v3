/* ============================================================================
   Cuaderno del profesor · Exportar e importar rúbricas en JSON
   js/corrector/rubricas-json.js
   ============================================================================

   Una rúbrica (por niveles de logro o por puntos) se guarda en un archivo .json para usarla en otro curso,
   otro año, otro dispositivo o pasársela a un compañero/a que use el Cuaderno. Al importarla entra en
   «Mis plantillas de rúbrica» (state.plantillasRubrica), que sirven para cualquier examen o trabajo de
   cualquier grupo y se editan como cualquier rúbrica una vez cargadas.

   Formato del archivo (una rúbrica):
     { tipo:"rubrica-cuaderno", version:1, nombre, descripcion?, rubrica:[ …como act.rubrica… ] }
   Varias rúbricas:
     { tipo:"plantillas-rubrica", version:1, plantillas:[{ nombre, descripcion?, rubrica }] }
   También se acepta un «paquete de examen» (tipo "paquete-examen"): se toma su rúbrica.

   Lo que llega de un archivo se reconstruye campo a campo (rjSanear): solo pasan los campos conocidos, con
   su tipo y un tamaño razonable; los colores solo #rrggbb; los ids se rehacen al usar la plantilla
   (cxClonarRubrica). Los criterios vinculados viajan en el archivo y, al usar la plantilla, solo se
   conservan si existen en el catálogo del grupo. */

const RJ_TIPO = "rubrica-cuaderno", RJ_TIPO_VARIAS = "plantillas-rubrica";

function _rjTexto(v, max) { return String(v == null ? "" : v).slice(0, max); }
function _rjNum(v, min, max, def) { const n = Number(v); return isFinite(n) ? Math.min(max, Math.max(min, n)) : def; }
function _rjId(v) { const s = String(v == null ? "" : v); return /^[A-Za-z0-9_.:-]{1,60}$/.test(s) ? s : uid(); }

/* Rúbrica limpia a partir de lo que venga en el archivo, o null si no se parece a una rúbrica. */
function rjSanear(rub) {
  if (!Array.isArray(rub) || !rub.length || rub.length > 60) return null;
  const item = (it, niveles) => {
    if (!it || typeof it !== "object") return null;
    const o = { id: _rjId(it.id), label: _rjTexto(it.label, 600), max: _rjNum(it.max, 0, 100, 0),
      desc: (Array.isArray(it.desc) ? it.desc : []).slice(0, 60).map(l => _rjTexto(l, 1000)).filter(l => l.trim()),
      links: (Array.isArray(it.links) ? it.links : []).slice(0, 40).filter(l => l && l.critId != null)
        .map(l => ({ critId: _rjTexto(l.critId, 40), peso: _rjNum(l.peso, 0, 100, 100) })) };
    if (it.descFmt === 2) o.descFmt = 2;
    if (niveles) {
      o.celdas = {};
      const c = it.celdas && typeof it.celdas === "object" ? it.celdas : {};
      niveles.forEach(l => { if (c[l.orig] != null) o.celdas[l.id] = _rjTexto(c[l.orig], 2000); });
    }
    return o;
  };
  const nodo = (n, prof) => {
    if (!n || typeof n !== "object") return null;
    const esNiv = n.formato === "niveles" && prof === 0;
    // «orig»: el id del archivo, para encontrar los descriptores de cada casilla aunque haya que cambiarlo.
    const niveles = esNiv ? (Array.isArray(n.niveles) ? n.niveles : []).slice(0, 8).filter(l => l && typeof l === "object").map((l, i) => ({
      orig: String(l.id), id: _rjId(l.id), nombre: _rjTexto(l.nombre, 60), valor: _rjNum(l.valor, 0, 1000, 0), color: cxnColor(l.color, i) })) : null;
    if (esNiv && !niveles.length) return null;
    const o = { id: _rjId(n.id), title: _rjTexto(n.title, 300),
      items: (Array.isArray(n.items) ? n.items : []).slice(0, 150).map(it => item(it, niveles)).filter(Boolean),
      subs: prof < CX_MAX_NIVELES - 1 ? (Array.isArray(n.subs) ? n.subs : []).slice(0, 60).map(s => nodo(s, prof + 1)).filter(Boolean) : [] };
    if (n.sinTitulo) o.sinTitulo = true;
    if (Number(n.elegir) > 0) o.elegir = Math.round(_rjNum(n.elegir, 0, 100, 0));
    if (["apartado", "pregunta", "subpregunta"].includes(n.tipo)) o.tipo = n.tipo;
    if (esNiv) { o.formato = "niveles"; o.niveles = niveles.map(({ orig, ...l }) => l); }
    return o;
  };
  const out = rub.map(n => nodo(n, 0)).filter(Boolean);
  if (!out.length || !cxItemsFlat(out).length) return null;
  if (out.some(n => n.formato === "niveles") && out.length !== 1) return null;   // la de niveles es una sola tabla
  return out;
}

/* Lista de { nombre, descripcion, rubrica } de un archivo ya leído (o un mensaje de error). */
function rjLeerArchivo(p) {
  if (!p || typeof p !== "object") return { error: "El archivo no tiene una rúbrica." };
  let lista;
  if (p.tipo === RJ_TIPO) lista = [p];
  else if (p.tipo === RJ_TIPO_VARIAS && Array.isArray(p.plantillas)) lista = p.plantillas;
  else if (p.tipo === "paquete-examen") lista = [{ nombre: p.nombre, rubrica: p.rubrica }];
  else return { error: "Este archivo no es una rúbrica del Cuaderno (ni un paquete de examen)." };
  const ok = [], malas = [];
  lista.slice(0, 200).forEach((x, i) => {
    const r = x && rjSanear(x.rubrica);
    const nombre = _rjTexto(x && x.nombre, 120).trim() || `Rúbrica importada ${i + 1}`;
    if (r) ok.push({ nombre, descripcion: _rjTexto(x.descripcion, 1000).trim(), rubrica: r }); else malas.push(nombre);
  });
  if (!ok.length) return { error: "No se ha encontrado ninguna rúbrica válida en el archivo." };
  return { lista: ok, malas };
}

function _rjSlug(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "rubrica"; }
function rjArchivoDe(nombre, rubrica, descripcion) {
  const o = { tipo: RJ_TIPO, version: 1, nombre: String(nombre || "Rúbrica"), rubrica: JSON.parse(JSON.stringify(rubrica)) };
  if (descripcion) o.descripcion = String(descripcion);
  return o;
}
async function _rjGuardar(obj, nombreArchivo) {
  await guardarArchivo(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }), nombreArchivo);
}

/* ---------- Exportar ---------- */
// La rúbrica que se está editando (la general o la del examen alternativo que esté abierto).
window.rjExportarRubricaEditor = async () => {
  const x = cxCtxEd(); if (!x) return;
  if (!cxItemsFlat(x.rub).length) { mostrarAviso("Esta rúbrica todavía no tiene categorías ni preguntas."); return; }
  const va = cxVarEditando(x.act), nombre = va ? `${x.act.nombre} · ${va.nombre || "alternativo"}` : x.act.nombre;
  await _rjGuardar(rjArchivoDe(nombre, x.rub), "rubrica-" + _rjSlug(nombre) + ".json");
  mostrarToast("⬇ Rúbrica exportada: guárdala para usarla en otro curso o dispositivo");
};
window.rjExportarPlantilla = async id => {
  const p = (state.plantillasRubrica || []).find(x => x.id === id); if (!p) return;
  await _rjGuardar(rjArchivoDe(p.nombre, p.rubrica, p.descripcion), "rubrica-" + _rjSlug(p.nombre) + ".json");
  mostrarToast(`⬇ «${p.nombre}» exportada`);
};
window.rjExportarTodas = async () => {
  const pl = state.plantillasRubrica || []; if (!pl.length) return;
  const obj = { tipo: RJ_TIPO_VARIAS, version: 1, plantillas: pl.map(p => ({ nombre: p.nombre, ...(p.descripcion ? { descripcion: p.descripcion } : {}), rubrica: p.rubrica })) };
  await _rjGuardar(obj, `rubricas-cuaderno-${pl.length}.json`);
  mostrarToast(`⬇ ${pl.length} plantilla${pl.length === 1 ? "" : "s"} exportada${pl.length === 1 ? "" : "s"}`);
};

/* ---------- Importar ---------- */
/* Añade las rúbricas a «Mis plantillas». Si ya hay una con el mismo nombre, pregunta si se sustituye o se
   conservan las dos (la nueva con «(2)»). Devuelve las plantillas añadidas o sustituidas. */
async function rjAnadirPlantillas(lista) {
  if (!Array.isArray(state.plantillasRubrica)) state.plantillasRubrica = [];
  const hechas = [];
  for (const x of lista) {
    const igual = state.plantillasRubrica.find(p => String(p.nombre).trim().toLowerCase() === x.nombre.toLowerCase());
    if (igual) {
      const op = await elegirOpcion("📥 Ya tienes esa plantilla", `Ya tienes una plantilla llamada «${igual.nombre}».`, [
        { value: "sustituir", label: "Sustituirla por la del archivo" }, { value: "ambas", label: "Conservar las dos" }, { value: "saltar", label: "No importar esta" }]);
      if (op === "sustituir") { igual.rubrica = x.rubrica; if (x.descripcion) igual.descripcion = x.descripcion; hechas.push(igual); continue; }
      if (op !== "ambas") continue;
      let n = 2; const base = x.nombre; while (state.plantillasRubrica.some(p => String(p.nombre).trim().toLowerCase() === `${base} (${n})`.toLowerCase())) n++;
      x.nombre = `${base} (${n})`;
    }
    const nueva = { id: uid(), nombre: x.nombre, rubrica: x.rubrica, ...(x.descripcion ? { descripcion: x.descripcion } : {}) };
    state.plantillasRubrica.push(nueva); hechas.push(nueva);
  }
  return hechas;
}
/* Abre el selector de archivos. destino: "editor" (además, la carga en la rúbrica que se está editando si es una
   sola), "nuevo" (la deja elegida en «Nuevo examen») o nada (solo a «Mis plantillas»). */
window.rjImportar = (destino) => {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (f.size > 5e6) { mostrarAviso("El archivo es demasiado grande para ser una rúbrica."); return; }
    let p; try { p = JSON.parse(await f.text()); } catch (e) { mostrarAviso("El archivo no es un JSON válido."); return; }
    await rjImportarObjeto(p, destino);
  };
  inp.click();
};
async function rjImportarObjeto(p, destino) {
  const r = rjLeerArchivo(p);
  if (r.error) { mostrarAviso(r.error); return []; }
  const hechas = await rjAnadirPlantillas(r.lista);
  if (!hechas.length) return [];
  save();
  const aviso = r.malas.length ? ` (${r.malas.length} no se ha${r.malas.length === 1 ? "" : "n"} podido leer: ${r.malas.join(", ")})` : "";
  if (destino === "editor" && hechas.length === 1 && cxCtxEd()) {
    const usar = await confirmar(`«${hechas[0].nombre}» se ha guardado en tus plantillas${aviso}.\n\n¿Quieres usarla ahora en esta rúbrica? Sustituye a la que hay.`, { titulo: "📥 Rúbrica importada", ok: "Usarla ahora", cancelar: "Solo guardarla", peligro: false });
    if (usar) { await cxPonerPlantillaEnEditor(hechas[0]); return hechas; }
  } else if (destino === "nuevo" && state.ui.corForm) {
    state.ui.corForm.plantillaId = hechas[hechas.length - 1].id; save();
  }
  render();
  mostrarToast(hechas.length === 1 ? `📥 «${hechas[0].nombre}» añadida a tus plantillas${aviso}` : `📥 ${hechas.length} rúbricas añadidas a tus plantillas${aviso}`);
  return hechas;
}
