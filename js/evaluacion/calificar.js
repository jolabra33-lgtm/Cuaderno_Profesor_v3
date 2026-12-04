/* ============================================================================
   Cuaderno del profesor · Calificar, entrada rápida de notas y marcas NP/Exento
   js/evaluacion/calificar.js
   ============================================================================ */

/* ---------- Calificar ---------- */
function renderCalificar(grupo){
  const c=document.getElementById("tabContent");
  const acts=actsTrim(grupo);
  if(!acts.length){ c.innerHTML=`<div class="card"><h2>Calificar</h2><p style="color:var(--mut);font-size:14px">No hay actividades en la ${TRIMESTRES[state.ui.trim]}. Créalas en Actividades (o cámbiales la evaluación allí).</p>${avisoEvaluacionSdaHTML(grupo,state.ui.trim)}</div>`; return; }
  if(!grupo.alumnos.length){ c.innerHTML='<div class="card"><h2>Calificar</h2><p style="color:var(--mut);font-size:14px">Añade antes alumnado.</p></div>'; return; }
  if(!acts.find(a=>a.id===state.ui.calAct)) state.ui.calAct=acts[0].id;
  const act=acts.find(a=>a.id===state.ui.calAct);
  if(act.rubrica){ renderCalificarRubrica(grupo,act,acts); return; }
  
  const isTable = state.ui.calViewMode === 'table';

  let htmlEditor = '';
  if(!isTable){
    /* v3: tarjeta compacta: nombre, nota del examen y NP/Exento en una línea; criterios debajo. */
    htmlEditor = `<div class="cal-lista">
      ${grupo.alumnos.map(al=>{
        const vc=act.esExamen? grupo.notasCuant?.[al.id]?.[act.id] : null;
        return `
        <div class="cal-tarjeta${_calSelDe(act.id).has(al.id)?" cal-elegida":""}">
          <div class="cal-cab">
            <input type="checkbox" class="cal-sel" data-al="${al.id}" ${_calSelDe(act.id).has(al.id)?"checked":""} onchange="calSelUno('${al.id}',this.checked)" aria-label="Seleccionar a ${esc(al.nombre)} para calificar a la vez">
            <div class="cal-nombre">${esc(al.nombre)}${neseBadgeHTML(al)}${marcaBadgeHTML(grupo,al.id,act.id)}${extraBadgeHTML(grupo,al.id,act)}</div>
            ${act.esExamen?`<label class="cal-cuant" title="Nota cuantitativa del examen: es la que cuenta para la nota numérica">Nota
              <input class="in" type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" data-cal-col="cuant" data-cal-al="${al.id}" placeholder="0–10" value="${vc==null?"":String(vc).replace(".",",")}" onchange="setNotaCuantExamen('${al.id}','${act.id}',this.value)"></label>`:""}
            <div class="cal-marcas">${marcaBotonesHTML(grupo,al.id,act.id)}</div>
          </div>
          ${act.criterios.length>1?(()=>{ const comun=_calNotaComun(grupo,act,al.id);
            return `<div class="cal-crit cal-todos" title="La misma valoración en los ${act.criterios.length} criterios de la actividad">
              <span class="cal-crit-id">Todos</span>
              <div class="cal-chips">${ESCALA.map(o=>`<button class="chip ${comun===o.v?"on":""}" onclick="setNotaTodos('${al.id}','${act.id}','${comun===o.v?"borrar":o.v}')">${o.etq} (${String(o.v).replace('.',',')})</button>`).join("")}</div>
            </div>`; })():""}
          ${act.criterios.map(l=>{
            const val=grupo.notas?.[al.id]?.[act.id]?.[l.critId];
            return `<div class="cal-crit">
              <span class="cal-crit-id">${critLinkHTML(grupo.catalogoKey,l.critId)}</span>
              <div class="cal-chips">${ESCALA.map(o=>`<button class="chip ${val===o.v?"on":""}" onclick="setNota('${al.id}','${act.id}','${l.critId}',${val===o.v?"''":o.v},true)">${o.etq} (${String(o.v).replace('.',',')})</button>`).join("")}</div>
            </div>`;}).join("")}
        </div>`;}).join("")}
    </div>`;
  } else {
    htmlEditor = `<div style="overflow-x:auto"><table>
      <thead>
        <tr>
          <th style="width:34px"><input type="checkbox" class="cal-sel-todos" ${grupo.alumnos.length&&grupo.alumnos.every(al=>_calSelDe(act.id).has(al.id))?"checked":""} onchange="calSelTodos(this.checked)" aria-label="Seleccionar a todo el grupo para calificar a la vez" title="Seleccionar a todos"></th>
          <th>Alumno/a</th>
          <th title="NP: no presentado (cuenta 0) · Exento: no cuenta">Marca</th>
          ${act.criterios.length>1?`<th style="min-width:110px" title="La misma valoración en los ${act.criterios.length} criterios de la actividad">Todos</th>`:""}
          ${act.esExamen?`<th style="min-width:150px">Nota cuantitativa <button class="ghost small" title="Llenar vacíos" onclick="massFillCuantExamen('${act.id}')">⚡</button><button class="ghost small" title="Pegar una columna de notas (desde Excel, Sheets…)" onclick="calPegarColumna('${act.id}','cuant')">📋</button></th>`:""}
          ${act.criterios.map(l=>`<th style="min-width:120px">${critLinkHTML(grupo.catalogoKey,l.critId)} <button class="ghost small" title="Llenar vacíos a todos en este criterio" onclick="massFill('${act.id}','${l.critId}')">⚡</button><button class="ghost small" title="Pegar una columna de valores (10, 7,5, 5, 0)" onclick="calPegarColumna('${act.id}','${l.critId}')">📋</button></th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${grupo.alumnos.map(al=>{
          const vc=act.esExamen? grupo.notasCuant?.[al.id]?.[act.id] : null;
          return `<tr class="${_calSelDe(act.id).has(al.id)?"cal-elegida":""}">
          <td><input type="checkbox" class="cal-sel" data-al="${al.id}" ${_calSelDe(act.id).has(al.id)?"checked":""} onchange="calSelUno('${al.id}',this.checked)" aria-label="Seleccionar a ${esc(al.nombre)} para calificar a la vez"></td>
          <td style="font-weight:500">${esc(al.nombre)}${neseBadgeHTML(al)}${extraBadgeHTML(grupo,al.id,act)}</td>
          <td><select class="in" style="font-size:14px;padding:5px 6px" onchange="setMarca('${al.id}','${act.id}',this.value)">
            <option value="">—</option><option value="NP" ${marcaDe(grupo,al.id,act.id)==="NP"?"selected":""}>NP</option><option value="EX" ${marcaDe(grupo,al.id,act.id)==="EX"?"selected":""}>Exento</option>
          </select></td>
          ${act.criterios.length>1?(()=>{ const comun=_calNotaComun(grupo,act,al.id);
            return `<td><select class="in" data-cal-col="todos" data-cal-al="${al.id}" style="width:100%;max-width:120px;font-size:16px;padding:6px 8px" aria-label="Misma valoración en todos los criterios: ${esc(al.nombre)}" onchange="setNotaTodos('${al.id}','${act.id}',this.value)">
                <option value="">${comun===null?"-":"·"}</option>
                ${ESCALA.map(o=>`<option value="${o.v}" ${comun===o.v?"selected":""}>${o.v}</option>`).join("")}
                <option value="borrar">✕ Borrar</option>
              </select></td>`; })():""}
          ${act.esExamen?`<td><input type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" data-cal-col="cuant" data-cal-al="${al.id}" class="in miniw" style="width:80px" value="${vc==null?"":String(vc).replace(".",",")}" onchange="setNotaCuantExamen('${al.id}','${act.id}',this.value)"></td>`:""}
          ${act.criterios.map(l=>{
             const val=grupo.notas?.[al.id]?.[act.id]?.[l.critId];
             return `<td><select class="in" data-cal-col="c_${l.critId}" data-cal-al="${al.id}" style="width:100%;max-width:140px;font-size:16px;padding:6px 8px" onchange="setNota('${al.id}','${act.id}','${l.critId}',this.value,false)">
                <option value="">-</option>
                ${ESCALA.map(o=>`<option value="${o.v}" ${val===o.v?'selected':''}>${o.v}</option>`).join("")}
              </select></td>`;
          }).join("")}
        </tr>`;}).join("")}
      </tbody>
    </table></div>`;
  }

  c.innerHTML=`<div class="card">
    <div class="flex" style="justify-content:space-between; margin-bottom:12px">
      <div>
        <h2>Calificar actividad</h2>
        <p class="sub" style="margin:0">Elige una actividad y asigna la valoración. Haz clic en ⚡ en modo tabla para calificar masivamente a los que no tengan nota. ${act.esExamen?"Los exámenes tienen una nota cuantitativa propia (cuenta para la nota numérica) además de la calificación de cada criterio (cuenta para las competencias).":""}</p>
      </div>
      <div class="flex" style="background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:4px">
         <button class="ghost ${!isTable?'on':''}" style="${!isTable?'background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.05);border-radius:4px':''}" onclick="setCalView('cards')">Tarjetas</button>
         <button class="ghost ${isTable?'on':''}" style="${isTable?'background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.05);border-radius:4px':''}" onclick="setCalView('table')">Tabla</button>
      </div>
    </div>
    <div class="flex" style="gap:8px;margin-bottom:16px;flex-wrap:wrap">
      <select class="in" id="calSel" style="min-width:260px">
        ${acts.map(a=>`<option value="${a.id}" ${a.id===act.id?"selected":""}>${a.recupera?"🔁 ":""}${esc(a.nombre)}</option>`).join("")}
      </select>
      ${act.recupera?"":`<button class="ghost" style="border:1px solid var(--line)" title="Sumar puntos a la nota de esta actividad (p. ej. +0,5 por presentarse voluntario/a)" onclick="abrirExtrasActividad('${act.id}')">➕ Puntos extra</button>`}
    </div>
    ${act.recupera?`<div class="alert-box" style="margin-bottom:12px">🔁 ${recResumenTexto(grupo,act)} Deja en blanco a quien no se presente.</div>`:""}
    <p class="sub" style="margin:-6px 0 10px;font-size:12.5px">${act.criterios.length>1?"<strong>Todos</strong> pone la misma valoración en los "+act.criterios.length+" criterios de la actividad. ":""}Marca la casilla de varios alumnos/as para calificarlos a la vez.</p>
    ${htmlEditor}
    <div id="calMasa" class="cal-masa" role="region" aria-label="Calificar a la vez al alumnado seleccionado" ${_calSelDe(act.id).size?"":"hidden"}>${_calMasaHTML(grupo,act)}</div>
  </div>`;
  document.getElementById("calSel").addEventListener("change",e=>{ state.ui.calAct=e.target.value; save(); render(); });
  calActivarNavegacion(c, act.id);
}
/* =================================================================
   v2 · ENTRADA RÁPIDA DE NOTAS
   - Intro (o ↓ en los campos de texto) baja al siguiente alumno/a en la
     misma columna; ↑ sube (Mayús+Intro también sube). Así se pasan las
     notas de un examen sin tocar el ratón.
   - Pegar en la columna de nota numérica varias líneas copiadas de
     Excel/Sheets las reparte hacia abajo, alumno a alumno.
   - 📋 en la cabecera: pegar una columna completa (también admite NP y
     Exento).
   ================================================================= */
function calActivarNavegacion(cont, actId){
  if(cont.__calNav) { cont.__calNavAct=actId; return; }
  cont.__calNav=true; cont.__calNavAct=actId;
  const campos=()=>[...cont.querySelectorAll("[data-cal-col]")];
  const mover=(el,dir)=>{
    const col=el.getAttribute("data-cal-col");
    const lista=campos().filter(x=>x.getAttribute("data-cal-col")===col);
    const i=lista.indexOf(el); const sig=lista[i+dir];
    if(sig){ sig.focus(); if(sig.select) try{ sig.select(); }catch(e){} sig.scrollIntoView({block:"nearest"}); }
    else if(dir>0){ el.blur(); }
  };
  cont.addEventListener("keydown",e=>{
    const el=e.target; if(!el || !el.hasAttribute || !el.hasAttribute("data-cal-col")) return;
    const esTexto=el.tagName==="INPUT";
    if(e.key==="Enter"){ e.preventDefault(); if(esTexto) el.dispatchEvent(new Event("change",{bubbles:true})); mover(el,e.shiftKey?-1:1); }
    else if(esTexto && e.key==="ArrowDown"){ e.preventDefault(); el.dispatchEvent(new Event("change",{bubbles:true})); mover(el,1); }
    else if(esTexto && e.key==="ArrowUp"){ e.preventDefault(); el.dispatchEvent(new Event("change",{bubbles:true})); mover(el,-1); }
  });
  cont.addEventListener("paste",e=>{
    const el=e.target; if(!el || !el.getAttribute || el.getAttribute("data-cal-col")!=="cuant") return;
    const txt=(e.clipboardData||window.clipboardData).getData("text");
    const lineas=txt.replace(/\r/g,"").split("\n"); if(lineas.length && lineas[lineas.length-1]==="") lineas.pop();
    if(lineas.length<2) return; // una sola nota: pegado normal
    e.preventDefault();
    calAplicarColumna(cont.__calNavAct,"cuant",lineas,el.getAttribute("data-cal-al"));
  });
}
function _valorPegado(t){
  t=String(t||"").split("\t")[0].trim();
  if(!t) return {tipo:"vacio"};
  const u=t.toUpperCase();
  if(u==="NP"||u==="N.P."||u==="NO PRESENTADO") return {tipo:"marca",v:"NP"};
  if(u==="EX"||u==="EXENTO"||u==="EXENTA") return {tipo:"marca",v:"EX"};
  const n=parseNotaTexto(t);
  return (n===undefined||n===null)?{tipo:"error",t}:{tipo:"nota",v:n};
}
function calAplicarColumna(actId,col,lineas,desdeAlId){
  const grupo=grupoActual(); const act=grupo&&grupo.actividades.find(a=>a.id===actId); if(!act) return;
  let i0=0; if(desdeAlId){ const k=grupo.alumnos.findIndex(a=>a.id===desdeAlId); if(k>=0) i0=k; }
  const errores=[]; let n=0;
  lineas.forEach((ln,j)=>{
    const al=grupo.alumnos[i0+j]; if(!al) return;
    const r=_valorPegado(ln);
    if(r.tipo==="vacio") return;
    if(r.tipo==="error"){ errores.push(`${al.nombre}: «${r.t}»`); return; }
    grupo.notas[al.id]=grupo.notas[al.id]||{}; grupo.notasCuant[al.id]=grupo.notasCuant[al.id]||{};
    if(r.tipo==="marca"){
      if(!grupo.marcas) grupo.marcas={}; grupo.marcas[al.id]=grupo.marcas[al.id]||{}; grupo.marcas[al.id][actId]=r.v; aplicarMarca(grupo,act,al.id);
    }else if(col==="cuant"){ grupo.notasCuant[al.id][actId]=r.v; quitarMarcaSiHay(grupo,al.id,actId); }
    else{ grupo.notas[al.id][actId]=grupo.notas[al.id][actId]||{}; grupo.notas[al.id][actId][col]=r.v; quitarMarcaSiHay(grupo,al.id,actId); }
    n++;
  });
  const sobrantes=Math.max(0,lineas.length-(grupo.alumnos.length-i0));
  save(); render();
  mostrarToast(`✓ ${n} nota${n===1?"":"s"} pegada${n===1?"":"s"}`);
  if(errores.length||sobrantes) mostrarAviso((errores.length?`No se han entendido ${errores.length} valor(es) (deben ser números de 0 a 10, NP o Exento):\n• ${errores.slice(0,12).join("\n• ")}`:"")+(sobrantes?`\n\nSobraban ${sobrantes} línea(s): hay más valores que alumnos.`:""));
}
window.calPegarColumna=(actId,col)=>{
  const grupo=grupoActual(); if(!grupo) return;
  const div=document.createElement("div"); div.className="modal-overlay";
  div.innerHTML=`<div class="modal-box" style="max-width:520px">
    <h2 style="font-size:17px">📋 Pegar columna</h2>
    <p class="sub">Pega aquí una columna copiada de Excel, Sheets o Numbers: <strong>un valor por línea, en el mismo orden que la lista de alumnado</strong> (${grupo.alumnos.length} alumnos, empezando por ${esc(grupo.alumnos[0]?grupo.alumnos[0].nombre:"—")}). Líneas en blanco = no se toca. Admite coma decimal, NP y Exento.</p>
    <textarea class="in" id="pegCol" rows="10" style="width:100%;font-family:ui-monospace,monospace"></textarea>
    <div class="flex" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="ghost" id="pegNo" style="border:1px solid var(--line)">Cancelar</button><button class="btn" id="pegSi">Aplicar</button></div>
  </div>`;
  document.body.appendChild(div);
  div.querySelector("#pegNo").onclick=()=>div.remove();
  div.querySelector("#pegSi").onclick=()=>{
    const lineas=div.querySelector("#pegCol").value.replace(/\r/g,"").split("\n");
    while(lineas.length && lineas[lineas.length-1].trim()==="") lineas.pop();
    div.remove();
    if(lineas.length) calAplicarColumna(actId,col,lineas,null);
  };
  setTimeout(()=>div.querySelector("#pegCol").focus(),30);
};

window.setNota=(alId,actId,cid,v,rerender)=>{
  const grupo=grupoActual();
  grupo.notas[alId]=grupo.notas[alId]||{}; grupo.notas[alId][actId]=grupo.notas[alId][actId]||{};
  const n=parseNotaTexto(v);
  if(n===undefined){ mostrarAviso("La nota debe ser un número entre 0 y 10."); render(); return; }
  if(n===null) delete grupo.notas[alId][actId][cid]; else grupo.notas[alId][actId][cid]=n;
  if(n!==null) quitarMarcaSiHay(grupo,alId,actId);
  save(); if(rerender) render();
};
/* ---------- Calificar de una vez: todos los criterios y varios alumnos/as ----------
   «Todos» pone la misma valoración en todos los criterios de la actividad a un alumno/a.
   La selección (casillas) es solo de esta pantalla y de esta actividad: no se guarda. */
let _calSel={act:"",ids:new Set()};
function _calSelDe(actId){ if(_calSel.act!==actId) _calSel={act:actId,ids:new Set()}; return _calSel.ids; }
// Valoración que tienen todos los criterios a la vez (o null si no la hay).
function _calNotaComun(grupo,act,alId){
  const o=grupo.notas?.[alId]?.[act.id]||{}, vs=act.criterios.map(l=>o[l.critId]);
  return vs.length&&vs.every(v=>v!=null&&v!==""&&v===vs[0])? vs[0] : null;
}
// Pone (o borra, con n=null) la misma nota en los criterios indicados (todos, si no se dicen).
function _calPonerCriterios(grupo,act,alIds,n,critIds){
  const crits=critIds||act.criterios.map(l=>l.critId);
  alIds.forEach(alId=>{
    grupo.notas[alId]=grupo.notas[alId]||{}; const o=grupo.notas[alId][act.id]=grupo.notas[alId][act.id]||{};
    crits.forEach(c=>{ if(n===null) delete o[c]; else o[c]=n; });
    if(n!==null) quitarMarcaSiHay(grupo,alId,act.id);
  });
}
window.setNotaTodos=(alId,actId,v)=>{
  if(v==="") return;
  const grupo=grupoActual(), act=grupo&&grupo.actividades.find(a=>a.id===actId); if(!act) return;
  const n=v==="borrar"? null : parseNotaTexto(v);
  if(n===undefined){ mostrarAviso("La nota debe ser un número entre 0 y 10."); render(); return; }
  _calPonerCriterios(grupo,act,[alId],n);
  save(); render();
};
function _calMasaHTML(grupo,act){
  const sel=_calSelDe(act.id), n=sel.size;
  if(!n) return "";
  return `<strong>${n} seleccionado${n===1?"":"s"}</strong>
    <label>Valoración <select class="in" id="calMasaNota">${ESCALA.map(o=>`<option value="${o.v}">${o.v} · ${o.etq}</option>`).join("")}<option value="otra">Otra nota…</option><option value="borrar">✕ Borrar</option></select></label>
    <label>en <select class="in" id="calMasaDonde">${act.criterios.length>1?`<option value="__todos">Todos los criterios</option>`:""}${act.criterios.map(l=>`<option value="${esc(l.critId)}">Criterio ${esc(l.critId)}</option>`).join("")}${act.esExamen?`<option value="__cuant">Nota del examen</option>`:""}</select></label>
    <button class="btn small" onclick="calMasaAplicar()">Aplicar</button>
    <span class="cal-masa-sep"></span>
    <button class="ghost small" onclick="calMasaMarca('NP')" title="No presentado: cuenta como 0">NP</button>
    <button class="ghost small" onclick="calMasaMarca('EX')" title="Exento: no cuenta para ellos">Exento</button>
    <button class="ghost small" onclick="calSelTodos(false)">Quitar selección</button>`;
}
function _calPintarMasa(){
  const grupo=grupoActual(), act=grupo&&grupo.actividades.find(a=>a.id===state.ui.calAct), box=document.getElementById("calMasa");
  if(!act||!box) return;
  const sel=_calSelDe(act.id);
  box.hidden=!sel.size; box.innerHTML=_calMasaHTML(grupo,act);
  document.querySelectorAll("#tabContent .cal-sel").forEach(cb=>{ const on=sel.has(cb.dataset.al); cb.checked=on; cb.closest("tr,.cal-tarjeta")?.classList.toggle("cal-elegida",on); });
  const todos=document.querySelector("#tabContent .cal-sel-todos"); if(todos) todos.checked=grupo.alumnos.length>0&&grupo.alumnos.every(al=>sel.has(al.id));
}
window.calSelUno=(alId,on)=>{ const sel=_calSelDe(state.ui.calAct); if(on) sel.add(alId); else sel.delete(alId); _calPintarMasa(); };
window.calSelTodos=on=>{ const grupo=grupoActual(), sel=_calSelDe(state.ui.calAct); sel.clear(); if(on&&grupo) grupo.alumnos.forEach(al=>sel.add(al.id)); _calPintarMasa(); };
window.calMasaAplicar=async()=>{
  const grupo=grupoActual(), act=grupo&&grupo.actividades.find(a=>a.id===state.ui.calAct); if(!act) return;
  const ids=grupo.alumnos.map(al=>al.id).filter(id=>_calSelDe(act.id).has(id)); if(!ids.length) return;
  let v=document.getElementById("calMasaNota").value; const donde=document.getElementById("calMasaDonde").value;
  if(v==="otra"){ v=await pedirTexto(donde==="__cuant"?"Nota del examen (0-10; vale la coma):":"Nota (0-10; vale la coma):"); if(v===null||!String(v).trim()) return; }
  const n=v==="borrar"? null : parseNotaTexto(v);
  if(n===undefined){ mostrarAviso("La nota debe ser un número entre 0 y 10."); return; }
  if(donde==="__cuant"){
    ids.forEach(id=>{ grupo.notasCuant[id]=grupo.notasCuant[id]||{}; if(n===null) delete grupo.notasCuant[id][act.id]; else { grupo.notasCuant[id][act.id]=n; quitarMarcaSiHay(grupo,id,act.id); } });
  } else _calPonerCriterios(grupo,act,ids,n,donde==="__todos"? null : [donde]);
  save(); render();
  const que=donde==="__cuant"?"la nota del examen":donde==="__todos"?"todos los criterios":"el criterio "+donde;
  mostrarToast(n===null?`✓ Borrado en ${que} a ${ids.length} alumno${ids.length===1?"":"s"}`:`✓ ${String(n).replace(".",",")} en ${que} a ${ids.length} alumno${ids.length===1?"":"s"}`);
};
window.calMasaMarca=tipo=>{
  const grupo=grupoActual(), act=grupo&&grupo.actividades.find(a=>a.id===state.ui.calAct); if(!act) return;
  const ids=grupo.alumnos.map(al=>al.id).filter(id=>_calSelDe(act.id).has(id)); if(!ids.length) return;
  ids.forEach(id=>_marcarAlumno(grupo,act,id,tipo));
  save(); render();
  mostrarToast(`✓ ${tipo==="NP"?"NP":"Exento"} a ${ids.length} alumno${ids.length===1?"":"s"}`);
};
window.setNotaCuantExamen=(alId,actId,v,rerender)=>{
  const grupo=grupoActual();
  grupo.notasCuant[alId]=grupo.notasCuant[alId]||{};
  const n=parseNotaTexto(v);
  if(n===undefined){ mostrarAviso("La nota del examen debe ser un número entre 0 y 10 (puedes usar coma: 7,5)."); render(); return; }
  if(n===null) delete grupo.notasCuant[alId][actId]; else grupo.notasCuant[alId][actId]=n;
  if(n!==null) quitarMarcaSiHay(grupo,alId,actId);
  save(); if(rerender) render();
};
/* =================================================================
   v1 · MARCAS NP / EXENTO por alumno y actividad (grupo.marcas).
   - NP (no presentado): la actividad cuenta como 0 en todos sus
     criterios y, si es examen, en la nota numérica.
   - Exento: la actividad no cuenta para ese alumno/a (queda sin nota,
     igual que si no existiera), pero queda registrado que es a propósito
     y el relleno masivo (⚡) ya no la rellena por error.
   Guardar una nota a mano sobre una actividad marcada quita la marca.
   ================================================================= */
const MARCAS_NOTA={NP:{etq:"NP",titulo:"No presentado: cuenta como 0",bg:"#f3dcdc",fg:"#912525"},EX:{etq:"Exento",titulo:"Exento: esta actividad no cuenta para este alumno/a",bg:"#e5e7eb",fg:"#374151"}};
function parseNotaTexto(v){
  // null = vacío (borrar); undefined = no válido; número 0-10 en otro caso. Admite coma decimal.
  if(v===null||v===undefined) return null;
  const t=String(v).trim().replace(",",".");
  if(t==="") return null;
  const n=Number(t);
  if(!isFinite(n)||n<0||n>10) return undefined;
  return Math.round(n*100)/100;
}
function marcaDe(grupo,alId,actId){ return (grupo.marcas&&grupo.marcas[alId]&&grupo.marcas[alId][actId])||""; }
function quitarMarcaSiHay(grupo,alId,actId){ if(grupo.marcas&&grupo.marcas[alId]) delete grupo.marcas[alId][actId]; }
function aplicarMarca(grupo,act,alId){
  const m=marcaDe(grupo,alId,act.id); if(!m) return false;
  grupo.notas[alId]=grupo.notas[alId]||{}; grupo.notasCuant[alId]=grupo.notasCuant[alId]||{};
  if(m==="NP"){
    const d=grupo.notas[alId][act.id]={};
    (act.criterios||[]).forEach(l=>{ d[l.critId]=0; });
    if(act.esExamen) grupo.notasCuant[alId][act.id]=0;
  }else if(m==="EX"){
    delete grupo.notas[alId][act.id];
    delete grupo.notasCuant[alId][act.id];
  }
  return true;
}
function marcaBadgeHTML(grupo,alId,actId){
  const m=marcaDe(grupo,alId,actId); if(!m) return "";
  const i=MARCAS_NOTA[m];
  return `<span class="pill" title="${i.titulo}" style="background:${i.bg};color:${i.fg};font-size:11px;padding:1px 7px;margin-left:6px">${i.etq}</span>`;
}
function marcaBotonesHTML(grupo,alId,actId){
  const m=marcaDe(grupo,alId,actId);
  const b=(tipo)=>`<button class="chip ${m===tipo?"on":""}" title="${MARCAS_NOTA[tipo].titulo}" onclick="setMarca('${alId}','${actId}','${m===tipo?"":tipo}')">${MARCAS_NOTA[tipo].etq}</button>`;
  return `<span class="flex" style="gap:4px;display:inline-flex">${b("NP")}${b("EX")}</span>`;
}
window.setMarca=(alId,actId,tipo)=>{
  const grupo=grupoActual(); if(!grupo) return;
  const act=grupo.actividades.find(a=>a.id===actId); if(!act) return;
  _marcarAlumno(grupo,act,alId,tipo);
  save(); render();
};
function _marcarAlumno(grupo,act,alId,tipo){
  const actId=act.id;
  if(!grupo.marcas) grupo.marcas={};
  grupo.marcas[alId]=grupo.marcas[alId]||{};
  const previa=grupo.marcas[alId][actId]||"";
  if(tipo){
    grupo.marcas[alId][actId]=tipo;
    aplicarMarca(grupo,act,alId);
  }else{
    delete grupo.marcas[alId][actId];
    if(act.rubrica){ cxRecalcAlumno(grupo,act,alId); }
    else if(previa==="NP"){
      // Los ceros los puso la marca, no el profesor/a: se retiran.
      if(grupo.notas[alId]) delete grupo.notas[alId][actId];
      if(grupo.notasCuant[alId]) delete grupo.notasCuant[alId][actId];
    }
  }
}
window.setCalView = view => { state.ui.calViewMode = view; save(); render(); };
window.massFill = async (actId, critId) => {
   { const g=grupoActual(); const a=g&&g.actividades.find(x=>x.id===actId); if(a&&a.recupera){ mostrarAviso("Esta actividad es una recuperación: califica solo a quien se haya presentado (el relleno masivo aprobaría o cambiaría la nota de todo el grupo)."); return; } }
   let input = await pedirTexto(`Nota para los sin calificar en ${critId} (10, 7.5, 5 o 0):`);
   if(input === null || input.trim() === "") return;
   let val = Number(input.replace(',','.'));
   if(isNaN(val) || val < 0 || val > 10) { mostrarAviso("Valor numérico no válido."); return; }
   if(![10, 7.5, 5, 0].includes(val)) { mostrarAviso("Atención: el valor introducido no corresponde exactamente a los de la escala cualitativa (10, 7.5, 5 o 0), pero se aplicará como nota personalizada."); }
   const grupo = grupoActual();
   let changed = false;
   grupo.alumnos.forEach(al => {
      if(!grupo.notas[al.id]) grupo.notas[al.id] = {};
      if(!grupo.notas[al.id][actId]) grupo.notas[al.id][actId] = {};
      if(marcaDe(grupo,al.id,actId)) return;
      if(grupo.notas[al.id][actId][critId] == null || grupo.notas[al.id][actId][critId] === "") {
         grupo.notas[al.id][actId][critId] = val;
         changed = true;
      }
   });
   if(changed) { save(); render(); }
};
window.massFillCuantExamen = async (actId) => {
   { const g=grupoActual(); const a=g&&g.actividades.find(x=>x.id===actId); if(a&&a.recupera){ mostrarAviso("Esta actividad es una recuperación: califica solo a quien se haya presentado (el relleno masivo cambiaría la nota de todo el grupo)."); return; } }
   const grupo = grupoActual(); const act = grupo.actividades.find(x=>x.id===actId); if(!act) return;
   let input = await pedirTexto(`Nota cuantitativa (0-10) para alumnos sin nota en este examen:`);
   if(input === null || input.trim() === "") return;
   let val = Number(input.replace(',','.'));
   if(isNaN(val) || val < 0 || val > 10) { mostrarAviso("Valor numérico no válido."); return; }
   let changed = false;
   grupo.alumnos.forEach(al => {
      grupo.notasCuant[al.id] = grupo.notasCuant[al.id] || {};
      if(marcaDe(grupo,al.id,actId)) return;
      const actual = grupo.notasCuant[al.id][actId];
      if(actual == null || actual === "") {
         grupo.notasCuant[al.id][actId] = val;
         changed = true;
      }
   });
   if(changed) { save(); render(); }
};

