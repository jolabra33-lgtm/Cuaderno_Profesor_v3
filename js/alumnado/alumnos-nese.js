/* ============================================================================
   Cuaderno del profesor · Alumnado NESE: plan de seguimiento curricular adaptado
   js/alumnado/alumnos-nese.js
   ============================================================================ */

/* =================================================================
   ALUMNOS NESE — plan de seguimiento curricular adaptado para
   alumnado NESE, organizado por grupo. Cada plan copia uno de los
   3 modelos de NESE_MODELOS (según ciclo elegido) y se rellena con
   I/P/A por trimestre. Vive en state.planesNESE (top-level, se
   incluye solo con Exportar/Importar copia).
   ================================================================= */
const NE_VALORES=[
  {id:"",label:"—"},
  {id:"I",label:"Iniciado"},
  {id:"P",label:"En proceso"},
  {id:"A",label:"Alcanzado"}
];
function neValorColor(v){ return v==="A"?"#16a34a":v==="P"?"#b45309":v==="I"?"#2563eb":"var(--mut)"; }
function neAlumno(p){ const g=state.grupos.find(x=>x.id===p.grupoId); if(!g) return null; const al=g.alumnos.find(x=>x.id===p.alumnoId); return al?{al,g}:null; }
function neNombre(p){ const alV=neAlumno(p); return alV?alV.al.nombre:(p.alumnoNombre||"(sin asignar)"); }
function neCicloSugerido(al){
  const n=al.neseNivel||"";
  if(["1º de Primaria","2º de Primaria"].includes(n)) return "1";
  if(["3º de Primaria","4º de Primaria"].includes(n)) return "2";
  if(["5º de Primaria","6º de Primaria"].includes(n)) return "3";
  if(n==="1º de ESO") return "4";
  if(n==="2º de ESO") return "5";
  if(n==="Altas Capacidades") return "altas";
  return "";
}
/* Competencias clave que aparecen en las filas (columna CC), en el orden oficial; «CMCT» es la sigla anterior a STEM. */
const NE_CC_EXTRA={CMCT:"Competencia matemática y competencias básicas en ciencia y tecnología (sigla anterior; hoy STEM)"};
function neCcDeFilas(filas){
  const usadas=new Set();
  (filas||[]).forEach(f=>String(f.cc||"").split(/[,;/]/).map(x=>x.trim()).filter(Boolean).forEach(x=>usadas.add(x)));
  const orden=[...Object.keys(COMP_CLAVE),...Object.keys(NE_CC_EXTRA)];
  return [...usadas].sort((a,b)=>(orden.indexOf(a)<0?99:orden.indexOf(a))-(orden.indexOf(b)<0?99:orden.indexOf(b))||a.localeCompare(b));
}
function neCcNombre(c){ return COMP_CLAVE[c]||NE_CC_EXTRA[c]||""; }
function nePlanDe(alumnoId){ return (state.planesNESE||[]).find(p=>p.alumnoId===alumnoId); }
function neResumenPlan(p){
  let i=0,pr=0,a=0;
  (p.filas||[]).forEach(f=>{ [f.v1,f.v2,f.v3].forEach(v=>{ if(v==="I")i++; else if(v==="P")pr++; else if(v==="A")a++; }); });
  return {i,pr,a};
}
window.neTab=k=>{ state.ui.neTab=k; if(k==="lista") state.ui.neId=""; save(); render(); };
window.neIrLista=()=>{ state.ui.neTab="lista"; state.ui.neId=""; save(); render(); };
window.neAbrirDetalle=id=>{ state.ui.neTab="detalle"; state.ui.neId=id; save(); render(); };
window.neAbrirDesdeOtroModo=id=>{ state.ui.appMode="nese"; state.ui.neTab="detalle"; state.ui.neId=id; save(); render(); };
window.neAbrirModalCrear=(grupoId,alumnoId)=>{ state.ui.neModalCrear={grupoId,alumnoId}; save(); render(); };
window.neCerrarModalCrear=()=>{ state.ui.neModalCrear=null; save(); render(); };

function renderNeseApp(){
  const app=document.getElementById("app");
  app.innerHTML=`<div class="card" style="padding:12px 16px">
    <div class="flex" style="justify-content:space-between">
      <div><strong style="font-size:15px">🧩 Alumnos NESE</strong><span style="color:var(--mut);font-size:13px"> · seguimiento curricular adaptado</span></div>
      <button class="ghost" style="border:1px solid var(--line)" onclick="irInicio()">🏠 Inicio</button>
    </div>
  </div><div id="neRoot"></div>`;
  const root=document.getElementById("neRoot");
  if(state.ui.neTab==="detalle" && state.ui.neId && (state.planesNESE||[]).find(p=>p.id===state.ui.neId)){
    renderNeDetalleHTML(root);
  }else{
    renderNeListaHTML(root);
  }
  if(state.ui.neModalCrear) root.insertAdjacentHTML("beforeend", neRenderModalCrearHTML());
}

function renderNeListaHTML(root){
  const gruposConNese=state.grupos.map(g=>({g, alumnos:g.alumnos.filter(a=>a.nese)})).filter(x=>x.alumnos.length);
  const totalNese=gruposConNese.reduce((s,x)=>s+x.alumnos.length,0);
  const totalPlanes=(state.planesNESE||[]).length;
  if(!gruposConNese.length){
    root.innerHTML=vacioHTML("Todavía no hay alumnado marcado como NESE. Márcalo desde Evaluación por Competencias → Alumnado (columna NESE), y aparecerá aquí automáticamente.","globo");
    return;
  }
  const bloques=gruposConNese.map(({g,alumnos})=>{
    const filas=alumnos.map(al=>{
      const p=nePlanDe(al.id);
      if(!p){
        return `<div class="row" style="justify-content:space-between">
          <div><strong>${esc(al.nombre)}</strong>${al.neseNivel?` <span class="sub">· nivel de referencia: ${esc(al.neseNivel)}</span>`:""}</div>
          <button class="btn small" onclick="neAbrirModalCrear('${g.id}','${al.id}')">+ Crear plan</button>
        </div>`;
      }
      const r=neResumenPlan(p);
      const badgeTxt=p.tipo==="altas"?"🌟 Altas Capacidades":`Modelo ${p.ciclo} · ${NE_MODELO_LABELS[p.ciclo]||""}`;
      return `<div class="row" style="justify-content:space-between;cursor:pointer" onclick="neAbrirDetalle('${p.id}')">
        <div><strong>${esc(al.nombre)}</strong> <span class="badge">${badgeTxt}</span></div>
        <div class="flex" style="gap:6px">
          ${p.tipo==="altas"?`<span class="sub" style="margin:0">${p.medidasTomadas?"con medidas registradas":"plan en blanco"}</span>`:`
          <span class="pill" style="background:#dbeafe;color:#1d4ed8">${r.i} I</span>
          <span class="pill" style="background:#fef3c7;color:#92400e">${r.pr} P</span>
          <span class="pill" style="background:#dcfce7;color:#166534">${r.a} A</span>`}
        </div>
      </div>`;
    }).join("");
    return `<div class="card">
      <h2 style="font-size:15px">${esc(g.nombre)}</h2>
      <div class="grid" style="gap:8px;margin-top:8px">${filas}</div>
    </div>`;
  }).join("");
  root.innerHTML=`
  <div class="card">
    <div class="flex" style="gap:16px">
      <div><div class="big" style="font-size:24px">${totalNese}</div><div class="sub" style="margin:0">Alumnado NESE</div></div>
      <div><div class="big" style="font-size:24px">${totalPlanes}</div><div class="sub" style="margin:0">Con plan creado</div></div>
    </div>
  </div>
  ${bloques}`;
}

function neRenderModalCrearHTML(){
  const {grupoId,alumnoId}=state.ui.neModalCrear;
  const g=state.grupos.find(x=>x.id===grupoId); const al=g?g.alumnos.find(x=>x.id===alumnoId):null;
  if(!al) return "";
  const sugerido=neCicloSugerido(al);
  return `<div class="modal-overlay" onclick="if(event.target===this) neCerrarModalCrear()">
    <div class="modal-box" style="max-width:480px">
      <div class="flex" style="justify-content:space-between;align-items:flex-start">
        <h2 style="font-size:17px">Nuevo plan NESE — ${esc(al.nombre)}</h2>
        <button class="modal-close" onclick="neCerrarModalCrear()">×</button>
      </div>
      <p class="sub" style="margin-top:6px">Elige el modelo según el nivel de competencia curricular real del alumno/a (no su curso de matrícula).${al.neseNivel?` Su nivel de referencia actual es <strong>${esc(al.neseNivel)}</strong>.`:""}</p>
      <div class="grid" style="gap:8px;margin-top:8px" id="neCicloOpciones">
        ${["1","2","3","4","5"].map(c=>{
          const label="Modelo "+c+" · "+NE_MODELO_LABELS[c];
          return `<button class="chip ${c===sugerido?"on":""}" style="text-align:left;padding:10px 14px;justify-content:flex-start" data-tipo="curricular" data-ciclo="${c}" onclick="document.querySelectorAll('#neCicloOpciones .chip').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${label}${c===sugerido?" — sugerido":""}</button>`;
        }).join("")}
        <button class="chip ${sugerido==="altas"?"on":""}" style="text-align:left;padding:10px 14px;justify-content:flex-start" data-tipo="altas" onclick="document.querySelectorAll('#neCicloOpciones .chip').forEach(b=>b.classList.remove('on'));this.classList.add('on')">🌟 Altas Capacidades · Plan en blanco${sugerido==="altas"?" — sugerido":""}</button>
      </div>
      <p class="sub" style="margin-top:6px">Para Altas Capacidades no se parte de ningún modelo curricular: se crea un plan en blanco con un espacio libre para ir anotando las medidas y actuaciones que se apliquen.</p>
      <div class="grid" style="gap:10px;margin-top:14px">
        <label style="font-size:12.5px;color:var(--mut);font-weight:500">Necesidad educativa específica (breve)
          <input class="in" style="width:100%;margin-top:4px" id="neNNecesidad" placeholder="Ej. discapacidad intelectual leve, TEA…">
        </label>
        <label style="font-size:12.5px;color:var(--mut);font-weight:500">Medidas de acceso previstas
          <input class="in" style="width:100%;margin-top:4px" id="neNMedidas" placeholder="Ej. apoyo PT dentro del aula, materiales adaptados…">
        </label>
        <label style="font-size:12.5px;color:var(--mut);font-weight:500">Fecha de inicio
          <input class="in" style="width:100%;margin-top:4px" type="date" id="neNFecha" value="${agHoyStr()}">
        </label>
      </div>
      <div class="flex" style="justify-content:flex-end;margin-top:18px">
        <button class="ghost" onclick="neCerrarModalCrear()">Cancelar</button>
        <button class="btn" onclick="neCrearPlan()">Crear plan</button>
      </div>
    </div>
  </div>`;
}
window.neCrearPlan=()=>{
  const {grupoId,alumnoId}=state.ui.neModalCrear;
  const g=state.grupos.find(x=>x.id===grupoId); const al=g.alumnos.find(x=>x.id===alumnoId);
  const opcionBtn=document.querySelector('#neCicloOpciones .chip.on');
  if(!opcionBtn){ mostrarAviso("Elige uno de los tres modelos, o la opción de Altas Capacidades."); return; }
  const tipo=opcionBtn.dataset.tipo||"curricular";
  const ciclo=tipo==="curricular"?opcionBtn.dataset.ciclo:"";
  const necesidadEspecifica=document.getElementById("neNNecesidad").value.trim();
  const medidasAcceso=document.getElementById("neNMedidas").value.trim();
  const fechaInicio=document.getElementById("neNFecha").value;
  const filas=[];
  if(tipo==="curricular"){
    NESE_MODELOS[ciclo].forEach(bloque=>{
      bloque.filas.forEach(f=>{
        filas.push({ id:uid(), bloque:bloque.titulo, saber:f.saber, criterio:f.criterio, ce:f.ce, cc:f.cc, v1:"", v2:"", v3:"" });
      });
    });
  }
  const cat=typeof getCatalogo==="function"? getCatalogo(g.catalogoKey) : null;
  const p={ id:uid(), grupoId, alumnoId, alumnoNombre:al.nombre, materia:(cat&&cat.materia)||"", tipo, ciclo, necesidadEspecifica, medidasAcceso, fechaInicio, filas,
    medidasTomadas:"", valoracion1T:"", valoracion2T:"", valoracion3T:"", valoracionFinal:"" };
  if(!Array.isArray(state.planesNESE)) state.planesNESE=[];
  state.planesNESE.push(p);
  state.ui.neModalCrear=null; state.ui.neTab="detalle"; state.ui.neId=p.id;
  save(); render();
};

function renderNeDetalleHTML(root){
  const p=(state.planesNESE||[]).find(x=>x.id===state.ui.neId);
  const alV=neAlumno(p);
  const cesUsadas=[...new Set(p.filas.map(f=>f.ce).filter(c=>c && c!=="Transversal"))];
  const ceDicc=NESE_CE[p.ciclo]||{};
  const ccUsadas=neCcDeFilas(p.filas);
  const ceRefHTML=(cesUsadas.length?`<div class="card">
    <h2 style="font-size:14.5px">Competencias específicas de este plan</h2>
    <div class="grid" style="gap:6px;margin-top:6px">
      ${cesUsadas.map(c=>`<div style="font-size:13px"><strong>${c}</strong> — ${esc(ceDicc[c]||"")}</div>`).join("")}
    </div>
  </div>`:"")+(ccUsadas.length?`<div class="card">
    <h2 style="font-size:14.5px">Competencias clave (columna CC)</h2>
    <div class="grid" style="gap:4px;margin-top:6px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
      ${ccUsadas.map(c=>`<div style="font-size:13px"><strong>${esc(c)}</strong> — ${esc(neCcNombre(c)||"(sin descripción)")}</div>`).join("")}
    </div>
  </div>`:"");
  const bloquesAgrupados=[];
  p.filas.forEach(f=>{
    let b=bloquesAgrupados.find(x=>x.titulo===f.bloque);
    if(!b){ b={titulo:f.bloque, filas:[]}; bloquesAgrupados.push(b); }
    b.filas.push(f);
  });
  const selectorHTML=(f,campo)=>`<select class="in" style="padding:4px 6px;font-size:12.5px" onchange="neSetValor('${f.id}','${campo}',this.value)">
    ${NE_VALORES.map(v=>`<option value="${v.id}" ${f[campo]===v.id?"selected":""} style="color:${neValorColor(v.id)}">${v.id||"—"}</option>`).join("")}
  </select>`;
  const bloquesHTML=bloquesAgrupados.map(b=>`
    <div class="card">
      <h2 style="font-size:15px">${esc(b.titulo)}</h2>
      <div style="overflow-x:auto"><table>
        <thead><tr><th>Saber básico</th><th>Criterio de evaluación</th><th>CE</th><th>CC</th><th>1T</th><th>2T</th><th>3T</th></tr></thead>
        <tbody>
          ${b.filas.map(f=>`<tr>
            <td style="min-width:170px">${esc(f.saber)}</td>
            <td style="min-width:220px;font-size:12.5px">${esc(f.criterio)}</td>
            <td style="font-size:12px">${esc(f.ce)}</td>
            <td style="font-size:12px">${esc(f.cc)}</td>
            <td>${selectorHTML(f,"v1")}</td>
            <td>${selectorHTML(f,"v2")}</td>
            <td>${selectorHTML(f,"v3")}</td>
          </tr>`).join("")}
        </tbody>
      </table></div>
    </div>`).join("");
  const leyendaHTML=`<div class="alert-box" style="align-items:center">
    📋 <strong>Escala:</strong>&nbsp; <strong>I</strong> = Iniciado &nbsp;·&nbsp; <strong>P</strong> = En proceso &nbsp;·&nbsp; <strong>A</strong> = Alcanzado
  </div>`;
  const medidasTomadasHTML=p.tipo==="altas"?`<div class="card">
    <h2 style="font-size:15px">Medidas y actuaciones aplicadas</h2>
    <p class="sub" style="margin:0 0 8px">Plan en blanco: ve anotando aquí, a medida que se apliquen, las medidas y actuaciones de atención a la Alta Capacidad llevadas a cabo con este alumno/a (enriquecimiento, ampliación curricular, flexibilización, agrupamientos flexibles, mentorías, participación en programas específicos…).</p>
    <textarea class="in" style="width:100%;min-height:240px;resize:vertical" id="neDMedidasTomadas" placeholder="Ve anotando aquí las medidas y actuaciones que se vayan aplicando…">${esc(p.medidasTomadas||"")}</textarea>
  </div>`:"";
  const valoracionesHTML=`<div class="card">
    <h2 style="font-size:15px">Valoración del aprovechamiento del plan</h2>
    <p class="sub" style="margin:0 0 8px">Valoración global de cómo avanza el plan en cada evaluación, además del detalle fila a fila de arriba.</p>
    <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Valoración 1ª evaluación
        <textarea class="in" style="width:100%;margin-top:4px;min-height:60px;resize:vertical" id="neDVal1T" placeholder="Cómo avanza el plan en la 1ª evaluación…">${esc(p.valoracion1T||"")}</textarea>
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Valoración 2ª evaluación
        <textarea class="in" style="width:100%;margin-top:4px;min-height:60px;resize:vertical" id="neDVal2T" placeholder="Cómo avanza el plan en la 2ª evaluación…">${esc(p.valoracion2T||"")}</textarea>
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Valoración 3ª evaluación
        <textarea class="in" style="width:100%;margin-top:4px;min-height:60px;resize:vertical" id="neDVal3T" placeholder="Cómo avanza el plan en la 3ª evaluación…">${esc(p.valoracion3T||"")}</textarea>
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Valoración final del curso
        <textarea class="in" style="width:100%;margin-top:4px;min-height:70px;resize:vertical" id="neDValFinal" placeholder="Valoración global del aprovechamiento del plan a lo largo de todo el curso…">${esc(p.valoracionFinal||"")}</textarea>
      </label>
    </div>
  </div>`;
  root.innerHTML=`
  <div class="card">
    <div class="flex" style="justify-content:space-between;flex-wrap:wrap;gap:10px">
      <button class="ghost" style="border:1px solid var(--line)" onclick="neIrLista()">← Alumnos NESE</button>
      <div class="flex">
        <div class="flex" style="gap:4px">
          <button class="ghost small" style="border:1px solid var(--line)" onclick="neImprimirInforme('${p.id}','1')">Informe 1ª ev.</button>
          <button class="ghost small" style="border:1px solid var(--line)" onclick="neImprimirInforme('${p.id}','2')">2ª ev.</button>
          <button class="ghost small" style="border:1px solid var(--line)" onclick="neImprimirInforme('${p.id}','3')">3ª ev.</button>
          <button class="btn small" onclick="neImprimirInforme('${p.id}','final')">🖨️ Informe final</button>
        </div>
        <button class="ghost danger" onclick="neEliminarPlan('${p.id}')">Eliminar</button>
      </div>
    </div>
    <div class="grid" style="gap:12px;margin-top:14px;max-width:640px">
      <div style="font-size:15px;font-weight:700">${esc(neNombre(p))}${alV?neseBadgeHTML(alV.al)+` <span class="sub" style="font-weight:400">· ${esc(alV.g.nombre)}</span>`:""} <span class="badge">${p.tipo==="altas"?"🌟 Altas Capacidades":`Modelo ${p.ciclo} · ${NE_MODELO_LABELS[p.ciclo]||""}`}</span></div>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Materia
        <input class="in" style="width:100%;margin-top:4px" id="neDMateria" value="${esc(p.materia||"")}" placeholder="${esc(neMateriaPorDefecto(p)||"Materia")}" aria-describedby="neDMateriaAyuda">
        <span id="neDMateriaAyuda" style="font-size:11.5px;font-weight:400">Sale en los informes. Vacía: ${esc(neMateriaPorDefecto(p)||"la del grupo")}.</span>
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Necesidad educativa específica
        <input class="in" style="width:100%;margin-top:4px" id="neDNecesidad" value="${esc(p.necesidadEspecifica||"")}">
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Medidas de acceso previstas
        <input class="in" style="width:100%;margin-top:4px" id="neDMedidas" value="${esc(p.medidasAcceso||"")}">
      </label>
      <label style="font-size:12.5px;color:var(--mut);font-weight:500">Fecha de inicio
        <input class="in" style="width:100%;margin-top:4px" type="date" id="neDFecha" value="${p.fechaInicio||""}">
      </label>
    </div>
  </div>
  ${p.tipo==="altas"?"":leyendaHTML}
  ${ceRefHTML}
  ${bloquesHTML}
  ${medidasTomadasHTML}
  ${valoracionesHTML}`;
  const campo=(id,fn)=>document.getElementById(id).addEventListener("change",e=>{ fn(e.target.value); save(); });
  campo("neDMateria",v=>{ if(v.trim()) p.materia=v.trim(); else delete p.materia; });
  campo("neDNecesidad",v=>p.necesidadEspecifica=v.trim());
  campo("neDMedidas",v=>p.medidasAcceso=v.trim());
  campo("neDFecha",v=>p.fechaInicio=v);
  if(p.tipo==="altas") campo("neDMedidasTomadas",v=>p.medidasTomadas=v);
  campo("neDVal1T",v=>p.valoracion1T=v);
  campo("neDVal2T",v=>p.valoracion2T=v);
  campo("neDVal3T",v=>p.valoracion3T=v);
  campo("neDValFinal",v=>p.valoracionFinal=v);
}
window.neSetValor=(filaId,campo,valor)=>{
  const p=(state.planesNESE||[]).find(x=>x.id===state.ui.neId);
  const f=p.filas.find(x=>x.id===filaId);
  if(f){ f[campo]=valor; save(); }
};
window.neEliminarPlan=async id=>{
  if(!await confirmar("¿Eliminar este plan NESE? No se puede deshacer.")) return;
  state.planesNESE=(state.planesNESE||[]).filter(x=>x.id!==id);
  state.ui.neTab="lista"; state.ui.neId="";
  save(); render();
  mostrarToast("Plan eliminado","info");
};
/* Materia del plan: la escrita en el plan o, si no, la del catálogo del grupo (p. ej. «Geografía e Historia»). */
function neMateriaPorDefecto(p){
  const alV=neAlumno(p), cat=alV&&typeof getCatalogo==="function"? getCatalogo(alV.g.catalogoKey) : null;
  return (cat&&cat.materia)||"";
}
function neMateria(p){ return String(p.materia||"").trim()||neMateriaPorDefecto(p); }

/* ---------- Informe del plan (por evaluación o final), A4 apaisado ----------
   Cabecera con el centro y los datos del alumno/a, la materia y el grupo; escala; resumen de valoraciones;
   competencias específicas y leyenda de competencias clave; una tabla por bloque (saber, criterio, competencia
   específica, competencias clave y valoración); valoración del periodo o del curso, y firmas. */
window.neImprimirInforme=(id,alcance)=>{
  const p=(state.planesNESE||[]).find(x=>x.id===id); if(!p) return;
  const alV=neAlumno(p), altas=p.tipo==="altas", fin=alcance==="final";
  const etiquetaEv={"1":"1.ª evaluación","2":"2.ª evaluación","3":"3.ª evaluación","final":"Curso completo"}[alcance];
  const tituloInf=fin? "Informe final del plan de seguimiento" : `Informe de la ${etiquetaEv}`;
  const materia=neMateria(p), curso=cursoEscolarEfectivo(null), profe=profesorNombreEfectivo(null);
  const grupo=alV? alV.g.nombre : "", nombre=neNombre(p);
  const campos=fin? ["v1","v2","v3"] : ["v"+alcance];
  const cesUsadas=[...new Set(p.filas.map(f=>f.ce).filter(c=>c && c!=="Transversal"))];
  const ceDicc=NESE_CE[p.ciclo]||{};
  const bloquesAgrupados=[];
  p.filas.forEach(f=>{
    let b=bloquesAgrupados.find(x=>x.titulo===f.bloque);
    if(!b){ b={titulo:f.bloque, filas:[]}; bloquesAgrupados.push(b); }
    b.filas.push(f);
  });
  const bloquesImpresos=[], filasImpresas=[];
  const pill=v=>v? `<span class="ne-pill ne-${v}">${v}</span>` : '<span class="ne-vacio">—</span>';
  let cuerpoBloques="";
  if(altas){
    cuerpoBloques=p.medidasTomadas? `<h2 class="ne-sec">Medidas y actuaciones aplicadas</h2><div class="ne-texto">${esc(p.medidasTomadas)}</div>` : '<p class="ne-nota">Todavía no se han registrado medidas.</p>';
  } else {
    const cabVal=fin? '<th class="ne-v">1.ª ev.</th><th class="ne-v">2.ª ev.</th><th class="ne-v">3.ª ev.</th>' : '<th class="ne-v" style="width:92px">Valoración</th>';
    cuerpoBloques=bloquesAgrupados.map(b=>{
      const filas=b.filas.filter(f=>campos.some(c=>f[c]));
      if(!filas.length) return "";
      bloquesImpresos.push(b.titulo); filasImpresas.push(...filas);
      return `<section class="ne-bloque"><h2 class="ne-sec">${esc(b.titulo)}</h2>
        <table class="ne-tabla"><thead><tr><th style="width:26%">Saber básico</th><th>Criterio de evaluación</th><th style="width:92px">Comp. específica</th><th style="width:118px">Comp. clave</th>${cabVal}</tr></thead><tbody>
        ${filas.map(f=>`<tr><td>${esc(f.saber)}</td><td class="ne-crit">${esc(f.criterio)}</td><td class="ne-cod">${esc(f.ce||"—")}</td><td class="ne-cod">${esc(f.cc||"—")}</td>${campos.map(c=>`<td class="ne-v">${pill(f[c])}</td>`).join("")}</tr>`).join("")}
        </tbody></table></section>`;
    }).join("");
    if(!cuerpoBloques) cuerpoBloques='<p class="ne-nota">Sin valoraciones registradas para este periodo.</p>';
  }
  // Resumen: cuántos criterios en cada nivel (por evaluación, o en las tres en el final).
  const cuenta=c=>({I:filasImpresas.filter(f=>f[c]==="I").length,P:filasImpresas.filter(f=>f[c]==="P").length,A:filasImpresas.filter(f=>f[c]==="A").length});
  const barra=k=>{ const t=k.I+k.P+k.A; if(!t) return '<span class="ne-vacio">Sin valoraciones</span>';
    return `<div class="ne-barra">${["A","P","I"].filter(x=>k[x]).map(x=>`<span class="ne-b-${x}" style="width:${k[x]/t*100}%"></span>`).join("")}</div>`; };
  const resumenHTML=altas||!filasImpresas.length? "" : `<h2 class="ne-sec">Resumen de la valoración</h2>
    <table class="ne-resumen"><thead><tr><th style="width:120px">${fin?"Evaluación":"Periodo"}</th><th class="ne-v">Alcanzado</th><th class="ne-v">En proceso</th><th class="ne-v">Iniciado</th><th>Distribución</th></tr></thead><tbody>
    ${campos.map((c,i)=>{ const k=cuenta(c); return `<tr><td><strong>${fin?["1.ª evaluación","2.ª evaluación","3.ª evaluación"][i]:etiquetaEv}</strong></td><td class="ne-v">${k.A}</td><td class="ne-v">${k.P}</td><td class="ne-v">${k.I}</td><td>${barra(k)}</td></tr>`; }).join("")}
    </tbody></table>`;
  const ceTabla=cesUsadas.length&&!altas? `<table class="ne-ref"><thead><tr><th style="width:80px">Código</th><th>Competencia específica</th></tr></thead><tbody>
    ${cesUsadas.map(c=>`<tr><td><strong>${c}</strong></td><td>${esc(ceDicc[c]||"")}</td></tr>`).join("")}
  </tbody></table>${p.filas.some(f=>f.ce==="Transversal")?'<p class="ne-nota">«Transversal»: saber común a todas las competencias específicas del plan.</p>':""}` : "";
  const ccImpresas=neCcDeFilas(filasImpresas);
  const parCc=c=>c?`<td style="width:70px"><strong>${esc(c)}</strong></td><td>${esc(neCcNombre(c)||"(sin descripción)")}</td>`:"<td></td><td></td>";
  const filasCc=[]; for(let i=0;i<ccImpresas.length;i+=2) filasCc.push(`<tr>${parCc(ccImpresas[i])}${parCc(ccImpresas[i+1])}</tr>`);
  const ccTabla=ccImpresas.length? `<table class="ne-ref ne-cc"><thead><tr><th>Código</th><th>Competencia clave</th><th>Código</th><th>Competencia clave</th></tr></thead><tbody>${filasCc.join("")}</tbody></table>
    <p class="ne-nota">«Comp. específica»: competencia específica de la materia (CE5, CE6…). «Comp. clave»: competencias clave del perfil de salida; en esa columna, <strong>CE</strong> es la competencia emprendedora.</p>` : "";
  let valoracionesBody="";
  if(fin){
    const partes=[["1.ª evaluación",p.valoracion1T],["2.ª evaluación",p.valoracion2T],["3.ª evaluación",p.valoracion3T],["Valoración final del curso",p.valoracionFinal]].filter(x=>x[1]);
    if(partes.length) valoracionesBody=`<h2 class="ne-sec">Valoración del aprovechamiento del plan</h2>${partes.map(([t,v])=>`<div class="ne-val"><div class="ne-val-t">${t}</div><div class="ne-texto">${esc(v)}</div></div>`).join("")}`;
  } else {
    const v=p["valoracion"+alcance+"T"];
    if(v) valoracionesBody=`<h2 class="ne-sec">Valoración de la evaluación</h2><div class="ne-val"><div class="ne-texto">${esc(v)}</div></div>`;
  }
  const hoy=new Date().toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
  const estilo=`<style>
    body{font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#1f2937;font-size:13px;line-height:1.45}
    .ne-cab{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:3px solid #1e3a5f;padding-bottom:10px;margin-bottom:14px}
    .ne-cab .ne-sup{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b7893a;font-weight:700}
    .ne-cab h1{font-size:21px;margin:2px 0 0;color:#1e3a5f}
    .ne-cab .ne-centro{text-align:right;font-size:12px;color:#475569}
    .ne-cab .ne-centro strong{display:block;font-size:13.5px;color:#1e3a5f;text-transform:uppercase;letter-spacing:.03em}
    .ne-datos{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;margin-bottom:12px}
    .ne-datos th{background:#eef2f7;color:#1e3a5f;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;padding:6px 10px;width:14%;border-bottom:1px solid #dbe2ea;font-weight:700}
    .ne-datos td{padding:6px 10px;border-bottom:1px solid #e5e7eb;font-size:13px}
    .ne-datos tr:last-child th,.ne-datos tr:last-child td{border-bottom:none}
    .ne-escala{display:flex;gap:14px;align-items:center;font-size:12px;color:#475569;margin:0 0 6px}
    h2.ne-sec{font-size:14px;color:#1e3a5f;margin:18px 0 8px;padding:5px 10px;background:#eef2f7;border-left:4px solid #1e3a5f;border-bottom:none;border-radius:0 6px 6px 0}
    table.ne-tabla,table.ne-ref,table.ne-resumen{width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:6px}
    .ne-tabla th,.ne-ref th,.ne-resumen th{background:#1e3a5f;color:#fff;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.03em;padding:6px 8px;font-weight:600}
    .ne-tabla td,.ne-ref td,.ne-resumen td{padding:6px 8px;border-bottom:1px solid #e2e8f0;vertical-align:top}
    .ne-tabla tbody tr:nth-child(even) td,.ne-ref tbody tr:nth-child(even) td{background:#f8fafc}
    .ne-crit{font-size:12px}.ne-cod{font-size:11.5px;white-space:nowrap;color:#334155}
    .ne-v{text-align:center!important;width:62px}
    .ne-pill{display:inline-block;min-width:26px;padding:2px 8px;border-radius:999px;font-weight:700;font-size:12px;color:#fff}
    .ne-A{background:#15803d}.ne-P{background:#c27c0e}.ne-I{background:#2563eb}
    .ne-vacio{color:#94a3b8}
    .ne-barra{display:flex;height:12px;border-radius:6px;overflow:hidden;background:#e5e7eb;min-width:180px}
    .ne-b-A{background:#15803d}.ne-b-P{background:#c27c0e}.ne-b-I{background:#2563eb}
    .ne-nota{font-size:11.5px;color:#64748b;margin:4px 0 0}
    .ne-val{border:1px solid #dbe2ea;border-radius:8px;padding:8px 12px;margin-bottom:8px;break-inside:avoid}
    .ne-val-t{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#1e3a5f;font-weight:700;margin-bottom:3px}
    .ne-texto{white-space:pre-wrap}
    .ne-firmas{display:flex;gap:40px;margin-top:34px;break-inside:avoid}
    .ne-firmas div{flex:1;text-align:center;font-size:12px;color:#334155}
    .ne-firmas .ne-linea{border-top:1px solid #475569;margin-top:46px;padding-top:4px}
    .ne-pie{margin-top:16px;font-size:10.5px;color:#94a3b8;border-top:1px solid #e5e7eb;padding-top:6px}
    table{break-inside:auto} tr{break-inside:avoid} h2,section>h2{break-after:avoid}
  </style>`;
  const body=`${estilo}
    <div class="ne-cab">
      <div><div class="ne-sup">Plan de seguimiento NESE${materia?" · "+esc(materia):""}</div><h1>${tituloInf}</h1></div>
      <div class="ne-centro">${state.centroNombre?`<strong>${esc(state.centroNombre)}</strong>`:""}${state.centroCodigo?`Código de centro: ${esc(state.centroCodigo)}<br>`:""}Curso escolar ${esc(curso)}</div>
    </div>
    <table class="ne-datos">
      <tr><th>Alumno/a</th><td><strong>${esc(nombre)}</strong></td><th>Grupo</th><td>${esc(grupo||"—")}</td></tr>
      <tr><th>Materia</th><td>${esc(materia||"—")}</td><th>Profesor/a</th><td>${esc(profe||"—")}</td></tr>
      <tr><th>Periodo</th><td>${etiquetaEv}</td><th>Inicio del plan</th><td>${fmt2(p.fechaInicio)}</td></tr>
      <tr><th>Necesidad educativa</th><td colspan="3">${esc(p.necesidadEspecifica||"—")}</td></tr>
      <tr><th>Medidas de acceso</th><td colspan="3">${esc(p.medidasAcceso||"—")}</td></tr>
      <tr><th>Modelo</th><td colspan="3">${altas?"Altas Capacidades — plan en blanco":`Modelo ${p.ciclo} · ${esc(NE_MODELO_LABELS[p.ciclo]||"")}`}</td></tr>
    </table>
    ${altas?"":`<div class="ne-escala"><strong style="color:#1e3a5f">Escala de valoración:</strong> ${pill("A")} Alcanzado ${pill("P")} En proceso ${pill("I")} Iniciado</div>`}
    ${resumenHTML}
    ${ceTabla?`<h2 class="ne-sec">Competencias específicas</h2>${ceTabla}`:""}
    ${ccTabla?`<h2 class="ne-sec">Competencias clave</h2>${ccTabla}`:""}
    ${cuerpoBloques}
    ${valoracionesBody}
    <div class="ne-firmas">
      <div><div class="ne-linea">El profesor / la profesora de ${esc(materia||"la materia")}${profe?`<br><strong>${esc(profe)}</strong>`:""}</div></div>
      <div><div class="ne-linea">Vº Bº Tutor/a del grupo</div></div>
    </div>
    <div class="ne-pie">Informe generado el ${hoy}. Documento interno del centro con datos personales del alumno/a: no lo difundas fuera de los cauces previstos.</div>`;
  const portada=generarPortadaHTML(`Plan de seguimiento NESE — ${nombre}`,
    [`Alumno/a: <strong>${esc(nombre)}</strong>${grupo?" · "+esc(grupo):""}`,
     materia?`Materia: <strong>${esc(materia)}</strong>`:"",
     `<strong>${fin?"Informe final · curso completo":tituloInf}</strong>`,
     `Curso escolar: <strong>${esc(curso)}</strong>`,
     profe?`Elaborado por: <strong>${esc(profe)}</strong>`:""],
    [resumenHTML?"Resumen de la valoración":"", ceTabla?"Competencias específicas":"", ccTabla?"Competencias clave":"", ...(altas?["Medidas y actuaciones aplicadas"]:bloquesImpresos), valoracionesBody?(fin?"Valoración del aprovechamiento del plan":"Valoración de la evaluación"):""],
    {compacta:!altas});
  // Apaisado: así caben el saber, el criterio, las competencias y las valoraciones sin cortar el texto.
  abrirVentanaInforme(`Plan NESE — ${nombre}${materia?" · "+materia:""} · ${etiquetaEv}`, body, {portada, landscape:!altas, maxWidth:altas?undefined:"100%"});
};

