// Contenido editable de la demo
const PARADAS = [
  {nombre:"Cuexcomatitlán", titulo:"Manos que tejen la laguna",
   texto:"El recorrido empieza a la orilla del agua, donde el tule que crece en la laguna se convierte en canastas, petates, tortilleros y sillas.",
   cultura:"Tejido de tule, bordado y deshilado, capilla del pueblo.", sabor:"Gorditas de Cuexcomatitlán.", actividad:"Visita a un taller de fibras y primera pieza tejida por ti.", hora:"9:00 a 11:30"},
  {nombre:"San Miguel Cuyutlán", titulo:"Oficio de charros",
   texto:"Un pueblo conocido por sus sogas para charrería y por una mesa que invita a quedarse.",
   cultura:"Elaboración de sogas y tradición charra.", sabor:"Birria de San Miguel Cuyutlán.", actividad:"Demostración de sogas y comida en una cocina local.", hora:"12:00 a 15:00"},
  {nombre:"Cajititlán", titulo:"El cierre: los Santos Reyes",
   texto:"Llegas al pueblo más visitado de la laguna con el contexto de sus vecinas. Aquí la devoción a los Reyes Magos marca el calendario.",
   cultura:"Santuario de los Santos Reyes y artesanía de crin de caballo.", sabor:"Gorditas y pescado junto al malecón.", actividad:"Caminata por el santuario y atardecer en el malecón.", hora:"15:30 a 18:30"}
];
const PAQUETES = [
  {nombre:"Esencial", detalle:"Un día por las tres comunidades con guía local y un taller.", precio:850},
  {nombre:"Sabores y oficios", detalle:"Un día con guía, dos talleres, comida tradicional y degustaciones.", precio:1250},
  {nombre:"Ribera completa", detalle:"Todo lo anterior, transporte desde Guadalajara y una pieza artesanal.", precio:1780}
];
const COMISION = 0.15; // descuento de ejemplo para agencias
const $ = s => document.querySelector(s);
const pesos = n => n.toLocaleString("es-MX",{style:"currency",currency:"MXN",maximumFractionDigits:0});

// Paradas
const pestanas = $(".pestanas");
PARADAS.forEach((p,i) => {
  const b = document.createElement("button");
  b.type="button"; b.role="tab"; b.textContent=`${i+1}. ${p.nombre}`;
  b.onclick = () => verParada(i);
  pestanas.append(b);
});
const lugarMaps = p => `${p.nombre}, Tlajomulco de Zúñiga, Jalisco`;
$("#rutaMaps").href = "https://www.google.com/maps/dir/?" + new URLSearchParams({
  api:1, origin:lugarMaps(PARADAS[0]), waypoints:lugarMaps(PARADAS[1]), destination:lugarMaps(PARADAS[2])});
function verParada(i){
  const p = PARADAS[i];
  $("#mapa").src = `https://www.google.com/maps?q=${encodeURIComponent(lugarMaps(p))}&z=15&hl=es&output=embed`;
  [...pestanas.children].forEach((b,n)=>b.setAttribute("aria-selected", n===i));
    $("#parada").innerHTML = `<div><h3>${p.titulo}</h3><p>${p.texto}</p><p><b>Horario sugerido:</b> ${p.hora}</p></div>
    <dl><dt>Cultura y tradición</dt><dd>${p.cultura}</dd><dt>Gastronomía</dt><dd>${p.sabor}</dd><dt>Experiencia propuesta</dt><dd>${p.actividad}</dd></dl>`;
}
verParada(0);

// Paquetes y formulario
const form = $("#form");
PAQUETES.forEach((p,i) => {
  $(".paquetes").insertAdjacentHTML("beforeend",
    `<div class="paquete"><div><h3>${p.nombre}</h3><p>${p.detalle}</p></div><span class="precio">${pesos(p.precio)}</span><button class="btn linea" data-i="${i}">Elegir</button></div>`);
  form.paquete.add(new Option(p.nombre, i));
});
$(".paquetes").onclick = e => {
  const b = e.target.closest("button"); if(!b) return;
  form.paquete.value = b.dataset.i; actualizar(); $("#reservar").scrollIntoView();
};
const hoy = new Date();
form.fecha.min = new Date(hoy - hoy.getTimezoneOffset()*60000).toISOString().slice(0,10);
function calcular(){
  const agencia = form.tipo.value==="Agencia";
  const n = Math.max(0, +form.personas.value || 0);
  return {agencia, total: Math.round(PAQUETES[form.paquete.value].precio * n * (agencia ? 1-COMISION : 1))};
}
function actualizar(){
  const {agencia,total} = calcular();
  $("#campoAgencia").hidden = !agencia;
  form.agencia.required = agencia;
  $("#total").innerHTML = `Total estimado: ${pesos(total)}<small>${agencia ? "Tarifa de agencia de ejemplo (15% menos)" : "Venta directa, sujeta a lugares disponibles"}</small>`;
  const md = form.fecha.value.slice(5);
  $("#aviso").hidden = !(md && (md>="12-30" || md<="01-08"));
}
form.oninput = () => { $("#ok").textContent=""; actualizar(); };

// Solicitudes guardadas en el dispositivo
const leer = () => { try { return JSON.parse(localStorage.getItem("solicitudes")) || []; } catch { return []; } };
let solicitudes = leer();
function pintar(){
  try { localStorage.setItem("solicitudes", JSON.stringify(solicitudes)); } catch {}
  const c = $("#guardadas"); c.textContent="";
  if(!solicitudes.length) return;
  c.insertAdjacentHTML("beforeend","<h3>Tus solicitudes</h3>");
  solicitudes.forEach((s,i) => {
    const fila = document.createElement("div"); fila.className="solicitud";
    const t = document.createElement("span");
    t.textContent = `${s.folio}: ${s.paquete}, ${s.fecha}, ${s.personas} pers., ${pesos(s.total)} (${s.tipo})`;
    const b = document.createElement("button"); b.type="button"; b.textContent="Quitar";
    b.onclick = () => { solicitudes.splice(i,1); pintar(); };
    fila.append(t,b); c.append(fila);
  });
}
form.onsubmit = e => {
  e.preventDefault();
  const folio = "RJ-" + Date.now().toString().slice(-6);
  solicitudes.unshift({folio, tipo:form.tipo.value, paquete:PAQUETES[form.paquete.value].nombre,
    fecha:form.fecha.value.split("-").reverse().join("/"), personas:+form.personas.value, total:calcular().total});
  pintar(); form.reset(); actualizar();
  $("#ok").textContent = `Solicitud guardada con folio ${folio}.`;
};
actualizar(); pintar();

// Instalación y modo sin conexión
let aviso;
const boton = $("#instalar");
if(matchMedia("(display-mode: standalone)").matches || navigator.standalone) boton.hidden = true;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); aviso = e; });
addEventListener("appinstalled", () => boton.hidden = true);
boton.onclick = async () => {
  if(!aviso) return $("#ayuda").showModal();
  aviso.prompt(); await aviso.userChoice; aviso = null;
};
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

// Carrusel. Para poner una foto real, guárdala en la carpeta "fotos" con el nombre indicado.
const LAMINAS = [
  {archivo:"cuexcomatitlan.jpg", lugar:"Cuexcomatitlán", texto:"Tejido de tule a la orilla de la laguna", color:"#3d7a22",
   dibujo:"M60 70L220 230M110 70L270 230M160 70L320 230M210 70L340 200M60 120L170 230M220 70L60 230M270 70L110 230M320 70L160 230M170 70L60 180M340 100L210 230"},
  {archivo:"san-miguel.jpg", lugar:"San Miguel Cuyutlán", texto:"Su plaza, tierra de sogueros y birria", foco:"75% 50%", color:"#ad5700",
   dibujo:"M200 60a90 80 0 1 0 1 0M200 82a66 58 0 1 0 1 0M200 104a42 36 0 1 0 1 0M290 140C300 220 350 190 360 250"},
  {archivo:"cajititlan.jpg", lugar:"Cajititlán", texto:"Santuario de los Santos Reyes", color:"#0e3563",
   dibujo:"M80 220V130h40q40-60 80 0h40V220M240 220V80q25-45 50 0V220M265 45V20M253 30h24M140 220v-35q20-30 40 0v35M60 220h260"},
  {archivo:"laguna.jpg", lugar:"Laguna de Cajititlán", texto:"El paisaje que une las tres comunidades", foco:"40% 50%", color:"#1673a8",
   dibujo:"M0 190L100 90L160 150L240 60L400 190M40 220q20-14 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0M80 250q20-14 40 0t40 0t40 0t40 0t40 0t40 0M320 70a24 24 0 1 0 1 0"}
];
const pista = $(".pista"), puntos = $(".puntos");
LAMINAS.forEach((l,i) => {
  const f = document.createElement("figure");
  f.className = "lamina"; f.style.setProperty("--c", l.color);
  f.innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${l.dibujo}"/></svg><figcaption><b>${l.lugar}</b>${l.texto}</figcaption>`;
  const img = new Image();
  img.alt = l.lugar;
  img.style.objectPosition = l.foco || "50% 50%";
  img.onload = () => f.insertBefore(img, f.querySelector("figcaption"));
  img.src = "fotos/" + l.archivo;
  pista.append(f);
  const p = document.createElement("button");
  p.type = "button"; p.setAttribute("aria-label", "Ver " + l.lugar); p.onclick = () => ir(i);
  puntos.append(p);
});
const actual = () => Math.round(pista.scrollLeft / pista.clientWidth) || 0;
const ir = i => pista.scrollTo({left: (i + LAMINAS.length) % LAMINAS.length * pista.clientWidth});
const marcar = () => [...puntos.children].forEach((p,n) => p.setAttribute("aria-current", n===actual()));
$(".ant").onclick = () => ir(actual()-1);
$(".sig").onclick = () => ir(actual()+1);
pista.addEventListener("scroll", marcar);
marcar();
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const zona = $(".carrusel");
  setInterval(() => { if(!zona.matches(":hover, :focus-within")) ir(actual()+1); }, 5000);
}
