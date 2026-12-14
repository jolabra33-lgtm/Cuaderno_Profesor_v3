/* ============================================================================
   Cuaderno del profesor y Gestor de Tutoría · PDF en el iPad
   js/comun/pdf-en-ipad.js
   ============================================================================
   En el iPad, con la app abierta desde su icono de la pantalla de inicio,
   Safari no abre el diálogo de imprimir: window.print() no hace nada. Por
   eso, en el iPad (y el iPhone), los botones «Imprimir / Guardar PDF» no
   llaman a window.print(): crean aquí mismo un archivo PDF con el documento
   y lo ofrecen con el menú Compartir, donde están «Imprimir» y «Guardar en
   Archivos». En el ordenador todo sigue igual (diálogo de imprimir).

   Todo ocurre en el propio dispositivo: el documento no sale a ningún
   servidor. Las dos librerías (jsPDF y html2canvas) están en vendor/ y se
   cargan solo la primera vez que hacen falta; sw.js las guarda para usarlas
   sin conexión.

   Cómo se hace: el documento se monta en un marco oculto del ancho de una
   hoja A4 (apaisada si su @page lo pide), con sus estilos de impresión
   activos y sin su código (scripts y «on…»). Se buscan los cortes de página
   (saltos forzados, y sin partir filas de tabla, párrafos ni títulos), se
   dibuja cada hoja como imagen y se juntan en el PDF.
   ============================================================================ */
(function(){
  const BASE=(document.currentScript&&document.currentScript.src)||location.href;
  const LIBS=[["jspdf",new URL("../../vendor/jspdf.umd.min.js",BASE).href],["html2canvas",new URL("../../vendor/html2canvas.min.js",BASE).href]];
  const MM_PX=96/25.4, MARGEN=12;     // márgenes de la hoja, en mm
  const ESCALA=2;                     // nitidez: 2 píxeles por píxel CSS (cada hoja cabe de sobra en el límite de lienzo del iPad)

  function esIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1); }
  /* En el iPad se usa siempre el PDF: con la app instalada window.print() no hace nada, y en Safari
     imprimir un marco imprime la página de fuera. Las pruebas lo activan con window.__pdfIPadForzar. */
  function activo(){ return !!window.__pdfIPadForzar || esIOS(); }

  let _cargando=null;
  function cargarLibrerias(){
    if(window.jspdf && window.html2canvas) return Promise.resolve();
    if(_cargando) return _cargando;
    _cargando=Promise.all(LIBS.map(([global,src])=>window[global]?null:new Promise((ok,mal)=>{
      const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>mal(new Error("No se ha podido cargar "+src)); document.head.appendChild(s);
    }))).catch(e=>{ _cargando=null; throw e; });
    return _cargando;
  }

  /* Prepara el HTML: sin scripts (algunos documentos se imprimen solos al abrirse), con las reglas
     @media print activas y las de pantalla apagadas, y sin las barras de botones. */
  function sinCodigo(html){
    try{
      const d=new DOMParser().parseFromString(html,"text/html");
      d.querySelectorAll("script,iframe,object,embed,frame,frameset,meta[http-equiv]").forEach(x=>x.remove());
      d.querySelectorAll("*").forEach(el=>{ [...el.attributes].forEach(a=>{
        if(/^on/i.test(a.name) || (/^(href|src|action|formaction|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
      }); });
      return "<!DOCTYPE html>"+d.documentElement.outerHTML;
    }catch(e){ return String(html).replace(/<script\b[\s\S]*?<\/script>/gi,"").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,""); }
  }
  function prepararHTML(html){
    html=sinCodigo(String(html||""));
    html=html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,bloque=>bloque
      .replace(/@media\s+print\b/gi,"@media all")
      .replace(/@media\s+screen\b/gi,"@media not all"));
    html=html.replace(/<link\b([^>]*?)\bmedia\s*=\s*(["'])print\2/gi,"<link$1media=$2all$2");
    return html;
  }
  /* Tamaño de hoja y márgenes, sacados del @page del documento (A4 vertical y 12 mm si no dice nada). */
  const PAPELES={a3:[297,420],a4:[210,297],a5:[148,210],letter:[215.9,279.4],legal:[215.9,355.6]};
  function aMM(v){ const m=/^(-?[\d.]+)(mm|cm|in|px|pt)?$/i.exec(String(v).trim()); if(!m) return null;
    const n=parseFloat(m[1]), u=(m[2]||"px").toLowerCase(); return u==="mm"?n:u==="cm"?n*10:u==="in"?n*25.4:u==="pt"?n*25.4/72:n/MM_PX; }
  function leerPagina(html){
    const estilos=(String(html).match(/<style\b[^>]*>[\s\S]*?<\/style>/gi)||[]).join("\n");
    let papel=[210,297], apaisado=false, margen=[MARGEN,MARGEN];
    (estilos.match(/@page[^{]*\{[^}]*\}/gi)||[]).forEach(regla=>{
      const sz=/size\s*:\s*([^;}]+)/i.exec(regla);
      if(sz){ const partes=sz[1].trim().toLowerCase().split(/\s+/);
        const medidas=partes.map(aMM).filter(x=>x!=null&&x>0);
        if(medidas.length>=2) papel=[medidas[0],medidas[1]];
        partes.forEach(x=>{ if(PAPELES[x]) papel=PAPELES[x].slice(); if(x==="landscape") apaisado=true; if(x==="portrait") apaisado=false; }); }
      const mg=/(?:^|[;{\s])margin\s*:\s*([^;}]+)/i.exec(regla);
      if(mg){ const v=mg[1].trim().split(/\s+/).map(aMM); if(v[0]!=null) margen=[v[0], v[1]!=null?v[1]:v[0]]; }
    });
    if(apaisado && papel[0]<papel[1]) papel=[papel[1],papel[0]];
    return {anchoMM:papel[0],altoMM:papel[1],margenV:margen[0],margenH:margen[1]};
  }

  function esperar(ms){ return new Promise(r=>setTimeout(r,ms)); }
  /* Nunca quedarse esperando para siempre: si algo no responde, se avisa con otra salida. */
  function conPlazo(promesa,ms,texto){ let t; return Promise.race([promesa,new Promise((_,mal)=>{ t=setTimeout(()=>mal(new Error(texto)),ms); })]).finally(()=>clearTimeout(t)); }

  async function montarMarco(html,anchoPx,altoHojaPx){
    const fr=document.createElement("iframe");
    // Sin allow-scripts: el documento no ejecuta nada. allow-same-origin: para poder leerlo y dibujarlo.
    // Sin «sandbox»: en Safari, html2canvas se quedaba esperando para siempre dentro de un marco aislado
    // (su copia del documento nunca terminaba de cargar). Los scripts y los «on…» ya se han quitado en prepararHTML.
    fr.setAttribute("aria-hidden","true"); fr.tabIndex=-1;
    fr.style.cssText=`position:fixed;left:-20000px;top:0;width:${anchoPx}px;height:${Math.round(altoHojaPx)}px;border:0;background:#fff;pointer-events:none`;
    const ajuste=`<style id="pdfIPadAjuste">
      html,body{margin:0!important;padding:0!important;width:${anchoPx}px!important;max-width:none!important;min-width:0!important;background:#fff!important;box-shadow:none!important}
      .btnbar,.no-print,.noprint,.toolbar.no-print{display:none!important}
      *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    </style>`;
    const doc=/<\/head>/i.test(html)? html.replace(/<\/head>/i,ajuste+"</head>") : ajuste+html;
    const cargado=new Promise(r=>{ fr.onload=()=>r(); });
    fr.srcdoc=doc;
    document.body.appendChild(fr);
    await Promise.race([cargado,esperar(8000)]);
    const d=fr.contentDocument;
    try{ if(d.fonts&&d.fonts.ready) await Promise.race([d.fonts.ready,esperar(3000)]); }catch(e){}
    await Promise.all([...d.images].map(img=>img.complete?null:new Promise(r=>{ img.onload=img.onerror=r; setTimeout(r,4000); })));
    await esperar(60);
    return fr;
  }

  /* Dónde cortar cada hoja (en píxeles del documento). */
  function calcularCortes(d,altoHojaPx){
    const win=d.defaultView, total=Math.ceil(Math.max(d.documentElement.scrollHeight,d.body.scrollHeight));
    const forzados=new Set(), bloques=[];
    const SALTO=/^(page|always|left|right|recto|verso)$/;
    const EVITAR="tr,li,img,svg,canvas,figure,blockquote,pre,p,h1,h2,h3,h4,h5,h6,.ne-val,.ne-firmas";
    d.body.querySelectorAll("*").forEach(el=>{
      const cs=win.getComputedStyle(el);
      if(cs.display==="none") return;
      const r=el.getBoundingClientRect(); if(!r.height) return;
      const top=r.top+win.scrollY, bottom=r.bottom+win.scrollY;
      if(SALTO.test(cs.breakBefore)||SALTO.test(cs.pageBreakBefore)) forzados.add(Math.round(top));
      if(SALTO.test(cs.breakAfter)||SALTO.test(cs.pageBreakAfter)) forzados.add(Math.round(bottom));
      const evitar=el.matches(EVITAR)||/avoid/.test(cs.breakInside)||/avoid/.test(cs.pageBreakInside);
      if(evitar){
        // Un título no se queda solo al final de la hoja: va con lo que le sigue.
        const extra=/^H[1-6]$/.test(el.tagName)? 48 : 0;
        bloques.push({top,bottom:bottom+extra});
      }
    });
    const saltos=[...forzados].filter(y=>y>4&&y<total-4).sort((a,b)=>a-b);
    const hojas=[]; let ini=0;
    while(ini<total-4){
      let fin=Math.min(ini+altoHojaPx,total);
      const f=saltos.find(y=>y>ini+4&&y<=fin);
      if(f!=null) fin=f;
      else if(fin<total){
        let movido=true;
        while(movido){ movido=false;
          for(const b of bloques){
            if(b.top<fin-1 && b.bottom>fin+1 && b.top>ini+24 && b.bottom-b.top<altoHojaPx){ fin=b.top; movido=true; }
          }
        }
      }
      if(fin-ini>2) hojas.push([ini,fin]);
      ini=fin;
    }
    if(!hojas.length) hojas.push([0,Math.max(total,1)]);
    return hojas;
  }

  /* Crea el PDF y devuelve un Blob. */
  async function crearPDF(html,opciones){
    opciones=opciones||{};
    await cargarLibrerias();
    const pag=leerPagina(html), apaisado=pag.anchoMM>pag.altoMM, formato=[pag.anchoMM,pag.altoMM];
    const utilW=pag.anchoMM-2*pag.margenH, utilH=pag.altoMM-2*pag.margenV;
    const anchoPx=Math.round(utilW*MM_PX), altoHojaPx=utilH*MM_PX;
    const fr=await montarMarco(prepararHTML(html),anchoPx,altoHojaPx);
    try{
      const d=fr.contentDocument;
      const hojas=calcularCortes(d,altoHojaPx);
      const {jsPDF}=window.jspdf;
      const pdf=new jsPDF({orientation:apaisado?"landscape":"portrait",unit:"mm",format:formato,compress:true});
      if(opciones.titulo) pdf.setProperties({title:opciones.titulo});
      for(let i=0;i<hojas.length;i++){
        const [y0,y1]=hojas[i], alto=Math.ceil(y1-y0);
        if(opciones.progreso) opciones.progreso(i+1,hojas.length);
        const lienzo=await conPlazo(window.html2canvas(d.body,{scale:ESCALA,backgroundColor:"#ffffff",logging:false,useCORS:true,
          x:0,y:y0,width:anchoPx,height:alto,windowWidth:anchoPx,windowHeight:Math.round(altoHojaPx),scrollX:0,scrollY:0}),60000,"La hoja "+(i+1)+" tarda demasiado");
        if(i>0) pdf.addPage(formato,apaisado?"landscape":"portrait");
        pdf.addImage(lienzo.toDataURL("image/jpeg",0.9),"JPEG",pag.margenH,pag.margenV,utilW,Math.min(alto/MM_PX,utilH),undefined,"FAST");
        lienzo.width=lienzo.height=0; // libera memoria en el iPad
      }
      return pdf.output("blob");
    } finally { fr.remove(); }
  }

  function nombreArchivo(titulo){
    return (String(titulo||"documento").replace(/[\\/:*?"<>|·]+/g," ").replace(/\s+/g," ").trim().slice(0,90)||"documento")+".pdf";
  }

  /* Ventanita propia (por encima de las vistas previas de las dos apps). */
  function ventana(){
    const ov=document.createElement("div");
    ov.id="pdfIPadVentana"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-labelledby","pdfIPadTit");
    ov.style.cssText="position:fixed;inset:0;z-index:12000;display:flex;align-items:center;justify-content:center;background:rgba(10,17,32,.6);padding:20px;font-family:system-ui,-apple-system,sans-serif";
    ov.innerHTML=`<div style="background:#fff;color:#1f2937;border-radius:14px;max-width:420px;width:100%;padding:22px 22px 18px;box-shadow:0 12px 40px rgba(0,0,0,.35)">
      <h2 id="pdfIPadTit" style="margin:0 0 8px;font-size:17px;color:#1e3a5f">Preparando el PDF…</h2>
      <p id="pdfIPadMsg" role="status" aria-live="polite" style="margin:0 0 16px;font-size:14px;line-height:1.45;color:#475569">Un momento, se está creando el archivo en este iPad.</p>
      <div id="pdfIPadBotones" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        <button type="button" id="pdfIPadCerrar" style="padding:9px 16px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:14px;font-weight:600;cursor:pointer">Cancelar</button>
      </div></div>`;
    document.body.appendChild(ov);
    return ov;
  }

  async function compartirODescargar(blob,nombre){
    const f=new File([blob],nombre,{type:"application/pdf"});
    if(navigator.canShare && navigator.share){
      try{ if(navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:nombre}); return "compartido"; } }
      catch(e){ if(e&&e.name==="AbortError") return "cancelado"; }
    }
    const u=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=u; a.download=nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
    return "descargado";
  }

  /* Flujo completo del botón: crea el PDF y, cuando está listo, un toque abre el menú Compartir
     (Safari solo lo abre justo después de un toque, por eso no se abre solo al terminar). */
  async function imprimir(html,titulo){
    const viejo=document.getElementById("pdfIPadVentana"); if(viejo) viejo.remove();
    const ov=ventana(), tit=ov.querySelector("#pdfIPadTit"), msg=ov.querySelector("#pdfIPadMsg"), bot=ov.querySelector("#pdfIPadBotones");
    let cancelado=false;
    const cerrar=()=>{ cancelado=true; ov.remove(); document.removeEventListener("keydown",tecla,true); };
    const tecla=e=>{ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); cerrar(); } };
    document.addEventListener("keydown",tecla,true);
    ov.querySelector("#pdfIPadCerrar").onclick=cerrar;
    const nombre=nombreArchivo(titulo);
    let blob;
    try{
      blob=await crearPDF(html,{titulo,progreso:(n,t)=>{ if(t>1) msg.textContent=`Creando la hoja ${n} de ${t}…`; }});
    }catch(e){
      if(cancelado) return;
      tit.textContent="No se ha podido crear el PDF";
      msg.textContent="Prueba con «⬇ Guardar archivo», ábrelo y usa Compartir → Imprimir. ("+((e&&e.message)||e)+")";
      ov.querySelector("#pdfIPadCerrar").textContent="Cerrar";
      return;
    }
    if(cancelado) return;
    window.__pdfIPadUltimo={blob,nombre};
    tit.textContent="PDF listo";
    msg.innerHTML=`Pulsa <strong>«📤 Compartir PDF»</strong> y elige <strong>Imprimir</strong> o <strong>Guardar en Archivos</strong>.`;
    ov.querySelector("#pdfIPadCerrar").textContent="Cerrar";
    const b=document.createElement("button");
    b.type="button"; b.id="pdfIPadCompartir"; b.textContent="📤 Compartir PDF";
    b.style.cssText="padding:9px 16px;border-radius:9px;border:1px solid #1e3a5f;background:#1e3a5f;color:#fff;font-size:14px;font-weight:700;cursor:pointer";
    b.onclick=async()=>{ const r=await compartirODescargar(blob,nombre); if(r!=="cancelado") cerrar(); };
    bot.appendChild(b);
    setTimeout(()=>{ try{ b.focus(); }catch(e){} },30);
  }

  /* La página actual tal cual (editor de exámenes, guía): sus hojas de estilo con reglas de impresión
     se copian dentro, porque en el marco solo se activan las @media print escritas en el propio HTML. */
  async function htmlDeEstaPagina(){
    const copia=document.documentElement.cloneNode(true);
    copia.querySelectorAll("#pdfIPadVentana,script").forEach(x=>x.remove());
    for(const l of [...copia.querySelectorAll('link[rel~="stylesheet"]')]){
      try{
        const url=new URL(l.getAttribute("href"),location.href);
        if(url.origin!==location.origin) continue;
        let css=await (await fetch(url)).text();
        if(!/@media\s+(print|screen)/i.test(css)) continue;
        css=css.replace(/url\(\s*(["']?)(?!data:|[a-z]+:|\/|#)/gi,(m,q)=>"url("+q+new URL(".",url).href);
        const st=document.createElement("style"); st.textContent=css; l.replaceWith(st);
      }catch(e){}
    }
    return "<!DOCTYPE html>"+copia.outerHTML;
  }
  async function imprimirPagina(titulo){ return imprimir(await htmlDeEstaPagina(), titulo||document.title||"documento"); }

  window.PdfIPad={activo,crearPDF,imprimir,imprimirPagina,_calcularCortes:calcularCortes,_leerPagina:leerPagina};
})();
