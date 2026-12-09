/* AURAM · funcionamiento de la página pública */
(function () {
  "use strict";
  var C = window.AURAM;
  var API = window.AURAM_API;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (new URLSearchParams(location.search).get("movimiento") === "0") document.documentElement.classList.add("sin-movimiento");
  function sinMovimiento() { return reducido.matches || document.documentElement.classList.contains("sin-movimiento"); }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leer(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function plural(n, uno, varios) { return n + " " + (n === 1 ? uno : varios); }
  function pesos(n) { return "$" + n.toLocaleString("es-MX"); }

  /* =================== HORA (con prueba: ?hora=2026-12-09T10:30) =================== */
  var desfase = 0;
  (function () {
    var h = new URLSearchParams(location.search).get("hora");
    if (!h) return;
    if (!/[zZ]|[+-]\d\d:?\d\d$/.test(h)) h += "-06:00";
    var t = Date.parse(h);
    if (!isNaN(t)) desfase = t - Date.now();
  })();
  function ahora() { return Date.now() + desfase; }
  var INICIO = Date.parse(C.expo.inicio), FIN = Date.parse(C.expo.fin);
  function fechaCDMX(ms) { return new Date(ms - 6 * 3600000).toISOString().slice(0, 10); }
  function estadoExpo() {
    var t = ahora();
    if (t < INICIO) return "antes";
    if (t < FIN) return "durante";
    return "despues";
  }
  function esDiaExpo() { return fechaCDMX(ahora()) === fechaCDMX(INICIO); }
  function textoHoy() { return esDiaExpo() ? "hoy" : "el miércoles 9 de diciembre"; }
  function partesCuenta() {
    var min = Math.max(0, Math.ceil((FIN - ahora()) / 60000));
    return { h: Math.floor(min / 60), m: min % 60 };
  }
  function textoCuenta() {
    var e = estadoExpo();
    if (e === "antes") return esDiaExpo() ? "La expo empieza a las 9:00" : "La expo empieza el miércoles 9 de diciembre a las 9:00";
    if (e === "despues") return "La expo ya terminó. Pide por WhatsApp";
    var p = partesCuenta();
    return "Quedan " + (p.h ? p.h + " h " : "") + p.m + " min de expo";
  }

  var ultimoEstado = null, ultimaCuenta = { h: null, m: null };
  function actualizarHora() {
    var e = estadoExpo();
    $$("[data-dia]").forEach(function (el) { el.textContent = esDiaExpo() ? "Hoy" : "Miércoles 9 de diciembre"; });
    $$("[data-dia-min]").forEach(function (el) { el.textContent = textoHoy(); });

    var cuenta = $("#cuenta"), ct = $("#cuentaTexto");
    if (e === "despues") {
      cuenta.hidden = true;
    } else if (e === "antes") {
      cuenta.hidden = false;
      ct.textContent = textoCuenta();
    } else {
      cuenta.hidden = false;
      var p = partesCuenta();
      if (p.h !== ultimaCuenta.h || p.m !== ultimaCuenta.m || ultimoEstado !== e) {
        ct.innerHTML = "Quedan " + (p.h ? "<b>" + p.h + "</b> h " : "") + "<b>" + (p.h ? String(p.m).padStart(2, "0") : p.m) + "</b> min de expo";
        if (ultimaCuenta.m !== null && !sinMovimiento()) $$("b", ct).forEach(function (b) { b.classList.add("cambia"); });
        ultimaCuenta = p;
      }
      ct.setAttribute("aria-label", textoCuenta());
    }

    if (e === ultimoEstado) return;
    ultimoEstado = e;
    var despues = e === "despues";
    $("#etiquetaTexto").innerHTML = despues ? "La expo terminó · Gracias por visitarnos"
      : "Expo Mercadológica · <span data-dia>" + (esDiaExpo() ? "Hoy" : "Miércoles 9 de diciembre") + "</span> de 9:00 a 11:00 · Stand en el gimnasio";
    $("#titulo-final").textContent = despues ? "La expo terminó" : "Pasa por tu bolsa antes de las 11:00";
    $("#finalTexto").textContent = despues
      ? "Gracias por pasar por tu bolsa. Síguenos en Instagram."
      : "Elige figuras y aromas, apártalas aquí y recógelas en el gimnasio. Lleva efectivo.";
    var fb = $("#finalBoton");
    fb.textContent = despues ? "Ver nuestro Instagram" : "Armar mi bolsa";
    fb.href = despues && C.instagram ? "https://www.instagram.com/" + encodeURIComponent(C.instagram.replace(/^@/, "")) + "/" : "#catalogo";
    if (despues) { fb.target = "_blank"; fb.rel = "noopener"; } else fb.removeAttribute("target");
    fb.dataset.modo = "";
    $("#btnApartar").hidden = despues;
    $("#btnWhatsapp").hidden = despues;
    $("#nombre").closest(".campo").hidden = despues;
    $("#bolsaCerrada").hidden = !despues;
    document.body.classList.toggle("expo-terminada", despues);
  }

  /* =================== AVISO (toast) =================== */
  var tAviso;
  function aviso(txt) {
    var a = $("#aviso");
    a.textContent = txt;
    a.classList.add("visible");
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { a.classList.remove("visible"); }, 3200);
  }

  /* =================== NIEVE =================== */
  function nieve() {
    var cont = $("#nieve");
    if (!cont || sinMovimiento()) return;
    var n = window.innerWidth < 640 ? 12 : 20;
    var html = "";
    for (var i = 0; i < n; i++) {
      var t = (3 + Math.random() * 5).toFixed(1);
      html += '<span class="copo" style="left:' + (Math.random() * 100).toFixed(1) + "%;--t:" + t + "px;--o:" + (0.45 + Math.random() * 0.45).toFixed(2) +
        ";--d:" + (11 + Math.random() * 10).toFixed(1) + "s;--r:-" + (Math.random() * 20).toFixed(1) + "s;--x:" + (-30 + Math.random() * 60).toFixed(0) + 'px"></span>';
    }
    cont.innerHTML = html;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { cont.classList.toggle("pausada", !en[0].isIntersecting); }).observe($("#inicio"));
    }
  }

  /* =================== APARICIÓN AL HACER SCROLL =================== */
  function revelar() {
    var els = $$(".revelar");
    // escalonar dentro de cada grupo
    var grupos = new Map();
    els.forEach(function (el) {
      var p = el.parentElement, i = grupos.get(p) || 0;
      el.style.setProperty("--i", i);
      grupos.set(p, i + 1);
    });
    if (sinMovimiento() || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("visible"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* =================== ENCABEZADO Y MENÚ =================== */
  function encabezado() {
    var h = $("#encabezado");
    var onScroll = function () { h.classList.toggle("con-sombra", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    var b = $("#botonMenu"), m = $("#menu");
    function cerrar() { m.classList.remove("abierto"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", "Abrir menú"); }
    b.addEventListener("click", function () {
      var abre = !m.classList.contains("abierto");
      m.classList.toggle("abierto", abre);
      b.setAttribute("aria-expanded", String(abre));
      b.setAttribute("aria-label", abre ? "Cerrar menú" : "Abrir menú");
    });
    $$("a", m).forEach(function (a) { a.addEventListener("click", cerrar); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.classList.contains("abierto")) { cerrar(); b.focus(); } });
    document.addEventListener("click", function (e) { if (m.classList.contains("abierto") && !m.contains(e.target) && !b.contains(e.target)) cerrar(); });
  }

  /* =================== ENCIENDE LA VELA =================== */
  function enciende() {
    var caja = $("#enciende"), b = $("#enciendeBoton"), txt = $("#enciendeTexto"), cta = $(".enciende__cta", caja);
    b.addEventListener("click", function () {
      var on = !caja.classList.contains("encendida");
      caja.classList.toggle("encendida", on);
      caja.closest(".portada__visual").classList.toggle("iluminada", on);
      $("#inicio").classList.toggle("de-noche", on);
      b.setAttribute("aria-pressed", String(on));
      txt.textContent = on ? "Ya está encendida. Tócala otra vez para apagarla." : "Toca para encenderla";
      cta.tabIndex = on ? 0 : -1;
    });
  }

  /* =================== CATÁLOGO =================== */
  function colorInfo(id) { return C.colores.find(function (c) { return c.id === id; }) || { nombre: id, muestra: "#999" }; }
  function aromasDe(p) { return p.aromas === "todos" ? C.aromas : C.aromas.filter(function (a) { return p.aromas.indexOf(a.id) >= 0; }); }
  function srcset(p) { return p.foto + "-360.webp 360w, " + p.foto + "-640.webp 640w"; }

  function tarjetaHTML(p) {
    var opciones = aromasDe(p).map(function (a) { return '<option value="' + a.id + '">' + esc(a.nombre) + "</option>"; }).join("");
    var variantes = "";
    if (p.variantes) {
      variantes = '<fieldset class="variantes"><legend>Color</legend>' + p.variantes.map(function (v, i) {
        return '<label class="variante"><input type="radio" name="var-' + p.id + '" value="' + v.id + '"' + (i === 0 ? " checked" : "") + ">" +
          '<span><i style="background:' + colorInfo(v.id).muestra + '"></i>' + esc(v.nombre) + "</span></label>";
      }).join("") + "</fieldset>";
    }
    var ag = p.agotado;
    return '<li class="tarjeta' + (ag ? " agotado" : "") + '" id="p-' + p.id + '" data-id="' + p.id + '" data-colores="' + p.colores.join(" ") + '">' +
      (ag ? '<span class="agotado__marca">Agotado por ahora</span>' : "") +
      '<div class="tarjeta__foto"><img src="' + p.foto + '-360.webp" srcset="' + srcset(p) + '" sizes="(min-width: 960px) 270px, (min-width: 640px) 31vw, 46vw" width="360" height="480" loading="lazy" decoding="async" alt="' + esc(p.alt) + '"></div>' +
      '<div class="tarjeta__cuerpo">' +
        "<h3>" + esc(p.nombre) + "</h3>" + (p.piezas ? '<span class="tarjeta__piezas">' + p.piezas + " velitas en la bolsa</span>" : "") + variantes +
        '<label class="selector"><span>Aroma</span><select' + (ag ? " disabled" : "") + ' aria-describedby="err-' + p.id + '"><option value="">Elige uno</option>' + opciones + "</select></label>" +
        '<p class="selector__error" id="err-' + p.id + '" aria-live="polite"></p>' +
        '<div class="tarjeta__fila"><span class="tarjeta__precio">' + pesos(API.precioDe(p.id)) + "</span>" +
          '<div class="cantidad" role="group" aria-label="Cantidad">' +
            '<button type="button" data-paso="-1" aria-label="Quitar una"' + (ag ? " disabled" : "") + '><svg aria-hidden="true"><use href="#i-menos"/></svg></button>' +
            '<output aria-live="polite">1</output>' +
            '<button type="button" data-paso="1" aria-label="Agregar una"' + (ag ? " disabled" : "") + '><svg aria-hidden="true"><use href="#i-mas"/></svg></button>' +
          "</div></div>" +
        '<button type="button" class="btn btn--primario btn--chico btn-agregar"' + (ag ? ' disabled aria-disabled="true"' : "") + ">" +
          (ag ? "Agotado por ahora" : '<svg aria-hidden="true"><use href="#i-bolsa"/></svg> A mi bolsa') + "</button>" +
      "</div></li>";
  }

  function catalogo() {
    var rejilla = $("#rejilla");
    rejilla.innerHTML = C.productos.map(tarjetaHTML).join("");

    // filtros: solo colores que sí existen
    var usados = {};
    C.productos.forEach(function (p) { p.colores.forEach(function (c) { usados[c] = true; }); });
    var f = $("#filtros");
    f.innerHTML = '<button type="button" class="filtro" data-color="" aria-pressed="true">Todas</button>' +
      C.colores.filter(function (c) { return usados[c.id]; }).map(function (c) {
        return '<button type="button" class="filtro" data-color="' + c.id + '" aria-pressed="false"><span class="filtro__muestra" style="background:' + c.muestra + '" aria-hidden="true"></span>' + esc(c.nombre) + "</button>";
      }).join("");
    f.addEventListener("click", function (e) {
      var b = e.target.closest(".filtro");
      if (!b) return;
      $$(".filtro", f).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      filtrar(b.dataset.color, b.textContent.trim());
    });

    rejilla.addEventListener("change", function (e) {
      var t = e.target.closest(".tarjeta");
      if (!t) return;
      if (e.target.tagName === "SELECT") {
        var a = API.aroma(e.target.value);
        t.style.setProperty("--aroma", a ? a.color : "");
        t.classList.toggle("con-aroma", !!a);
        if (a) { t.querySelector(".selector__error").textContent = ""; t.querySelector(".selector").classList.remove("error"); }
      }
    });
    rejilla.addEventListener("click", function (e) {
      var t = e.target.closest(".tarjeta");
      if (!t) return;
      var paso = e.target.closest("[data-paso]");
      if (paso) {
        var out = t.querySelector("output");
        out.textContent = Math.min(50, Math.max(1, +out.textContent + +paso.dataset.paso));
        return;
      }
      if (e.target.closest(".btn-agregar")) agregarDesdeTarjeta(t);
    });
    rejilla.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "touch") return;
      var t = e.target.closest(".tarjeta");
      if (!t) return;
      t.classList.add("tocada");
      setTimeout(function () { t.classList.remove("tocada"); }, 650);
    });
  }

  function agregarDesdeTarjeta(t) {
    var p = API.producto(t.dataset.id);
    var sel = t.querySelector("select");
    if (!sel.value) {
      t.querySelector(".selector").classList.add("error");
      t.querySelector(".selector__error").textContent = "Elige un aroma.";
      sel.focus();
      return;
    }
    var radio = t.querySelector(".variantes input:checked");
    var item = { id: p.id, color: radio ? radio.value : p.colores[0], aroma: sel.value, cant: +t.querySelector("output").textContent };
    agregar(item, { origen: t.querySelector(".tarjeta__foto img") });
    t.querySelector("output").textContent = "1";
  }

  // reacomodo suave al filtrar (técnica FLIP: solo transform y opacity)
  function filtrar(color, nombre) {
    var cards = $$(".tarjeta");
    var antes = new Map();
    cards.forEach(function (c) { if (!c.classList.contains("oculta")) antes.set(c, c.getBoundingClientRect()); });
    var visibles = 0;
    cards.forEach(function (c) {
      var ok = !color || c.dataset.colores.split(" ").indexOf(color) >= 0;
      c.classList.toggle("oculta", !ok);
      if (ok) visibles++;
    });
    $("#filtroEstado").textContent = (color ? nombre + ": " : "Todas: ") + plural(visibles, "vela", "velas");
    if (sinMovimiento() || !Element.prototype.animate) return;
    cards.forEach(function (c) {
      if (c.classList.contains("oculta")) return;
      var r = c.getBoundingClientRect(), a = antes.get(c);
      if (a) {
        var dx = a.left - r.left, dy = a.top - r.top;
        if (dx || dy) c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
      } else {
        c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    });
  }

  function irAProducto(id) {
    var t = document.getElementById("p-" + id);
    if (!t) return;
    if (t.classList.contains("oculta")) { $(".filtro[data-color='']").click(); }
    t.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth", block: "center" });
    t.classList.remove("destacada");
    void t.offsetWidth;
    t.classList.add("destacada");
    setTimeout(function () { var s = t.querySelector("select"); if (s && !s.disabled) s.focus({ preventScroll: true }); }, 500);
  }

  /* =================== AROMAS =================== */
  var ICONOS_AROMA = {
    lavanda: '<path d="M16 29V12" stroke="#5B7A4A" stroke-width="2" stroke-linecap="round"/><g fill="#8B6BB8"><ellipse cx="16" cy="5" rx="2.4" ry="3"/><ellipse cx="13" cy="9" rx="2.4" ry="3"/><ellipse cx="19" cy="9" rx="2.4" ry="3"/><ellipse cx="13" cy="14" rx="2.4" ry="3"/><ellipse cx="19" cy="14" rx="2.4" ry="3"/><ellipse cx="16" cy="18" rx="2.2" ry="2.8"/></g><path d="M16 24c-4-1-6-4-6-6 3 0 5 2 6 6z" fill="#7FA36A"/>',
    vainilla: '<g transform="translate(16 15)"><g fill="#F3E2B3" stroke="#C9A24B" stroke-width="1.2"><ellipse rx="3.6" ry="8" transform="rotate(0) translate(0 -6)"/><ellipse rx="3.6" ry="8" transform="rotate(72) translate(0 -6)"/><ellipse rx="3.6" ry="8" transform="rotate(144) translate(0 -6)"/><ellipse rx="3.6" ry="8" transform="rotate(216) translate(0 -6)"/><ellipse rx="3.6" ry="8" transform="rotate(288) translate(0 -6)"/></g><circle r="3" fill="#E8B84A"/></g><path d="M5 29c6-2 16-2 22 0" stroke="#5A3A20" stroke-width="2.4" stroke-linecap="round"/>',
    naranja: '<circle cx="16" cy="17" r="11" fill="#F0901E"/><circle cx="16" cy="17" r="8.2" fill="#FBC37A"/><g stroke="#F0901E" stroke-width="1.4"><path d="M16 9v16M8 17h16M10.3 11.3l11.4 11.4M21.7 11.3L10.3 22.7"/></g><circle cx="16" cy="17" r="1.6" fill="#fff"/>',
    menta: '<path d="M16 29V8" stroke="#2C7A57" stroke-width="2" stroke-linecap="round"/><path d="M16 12c-7-1-10-6-9-9 5 0 9 3 9 9zM16 12c7-1 10-6 9-9-5 0-9 3-9 9z" fill="#3FB58A"/><path d="M16 21c-7-1-10-5-9-8 5 0 9 2 9 8zM16 21c7-1 10-5 9-8-5 0-9 2-9 8z" fill="#5CCB9F"/>',
    limon: '<ellipse cx="16" cy="17" rx="12" ry="9" fill="#E3CD2F" transform="rotate(-20 16 17)"/><path d="M5 22l-2 2M27 12l2-2" stroke="#B9A21C" stroke-width="2" stroke-linecap="round"/><ellipse cx="13" cy="14" rx="3" ry="1.6" fill="#FFF5A8" transform="rotate(-20 13 14)"/>',
    romero: '<path d="M16 30C15 20 17 10 20 3" stroke="#5F7A57" stroke-width="2" stroke-linecap="round"/><g fill="#8BA888"><path d="M16.5 24l-6-2 6-1zM16.4 20l6-2-6-1zM16.8 16l-6-2 6-1zM17.4 12l6-2.4-5.6-.6zM18.2 8.5l-5.6-2.4 5.8-.4z"/></g>'
  };
  function aromas() {
    $("#aromasLista").innerHTML = C.aromas.map(function (a) {
      return '<li class="aroma revelar" style="--c:' + a.color + '"><span class="aroma__icono"><svg viewBox="0 0 32 32" aria-hidden="true">' + (ICONOS_AROMA[a.id] || "") + "</svg></span>" +
        "<h3>" + esc(a.nombre) + "</h3><p>" + esc(a.nota.charAt(0).toUpperCase() + a.nota.slice(1)) + ".</p></li>";
    }).join("");
  }

  /* =================== ¿QUÉ AROMA ERES? =================== */
  function calcularAroma(respuestas) {
    var J = window.VELA_DATOS.juego, puntos = {};
    respuestas.forEach(function (r, qi) {
      J.preguntas[qi].opciones[r].aromas.forEach(function (a, k) { puntos[a] = (puntos[a] || 0) + (k === 0 ? 2 : 1); });
    });
    var ultimo = J.preguntas[respuestas.length - 1].opciones[respuestas[respuestas.length - 1]].aromas[0];
    var mejor = null;
    Object.keys(puntos).forEach(function (a) {
      if (mejor === null || puntos[a] > puntos[mejor] || (puntos[a] === puntos[mejor] && a === ultimo)) mejor = a;
    });
    return mejor;
  }
  function juego() {
    var cuerpo = $("#juegoCuerpo"), J = window.VELA_DATOS.juego, resp = [];
    function pintar() {
      if (resp.length < J.preguntas.length) {
        var q = J.preguntas[resp.length];
        cuerpo.innerHTML = '<p class="juego__paso">Pregunta ' + (resp.length + 1) + " de " + J.preguntas.length + "</p>" +
          '<p class="juego__pregunta">' + esc(q.texto) + '</p><div class="juego__opciones">' +
          q.opciones.map(function (o, i) { return '<button type="button" class="juego__opcion" data-op="' + i + '">' + esc(o.texto) + "</button>"; }).join("") + "</div>";
        return;
      }
      var aroma = calcularAroma(resp), r = J.resultados[aroma], p = API.producto(r.producto);
      cuerpo.innerHTML = '<div class="juego__resultado"><img src="' + p.foto + '-360.webp" width="120" height="160" alt="' + esc(p.alt) + '">' +
        "<div><h4>" + esc(API.aroma(aroma).nombre) + "</h4><p>" + esc(r.texto) + '</p><div class="juego__acciones">' +
        '<button type="button" class="btn btn--dorado" data-agregar>Agregar a mi bolsa</button>' +
        '<button type="button" class="btn btn--secundario" data-otra>Jugar otra vez</button></div></div></div>';
      cuerpo.dataset.aroma = aroma;
    }
    cuerpo.addEventListener("click", function (e) {
      var op = e.target.closest("[data-op]");
      if (op) { resp.push(+op.dataset.op); pintar(); var b = cuerpo.querySelector("button"); if (b) b.focus({ preventScroll: true }); return; }
      if (e.target.closest("[data-otra]")) { resp = []; pintar(); cuerpo.querySelector("button").focus({ preventScroll: true }); return; }
      if (e.target.closest("[data-agregar]")) {
        var aroma = cuerpo.dataset.aroma, r = J.resultados[aroma], p = API.producto(r.producto);
        agregar({ id: p.id, color: r.color || p.colores[0], aroma: aroma, cant: 1 }, { origen: cuerpo.querySelector("img") });
      }
    });
    pintar();
  }

  /* =================== CALCULADORA =================== */
  function calculadora() {
    var rango = $("#calcRango"), np = $("#calcPersonas"), pal = $("#calcPalabra"), tot = $("#calcTotal"), tot3 = $("#calcTotal3");
    function pintar() {
      var n = +rango.value;
      np.textContent = n;
      pal.textContent = n === 1 ? "persona" : "personas";
      contar(tot, +tot.textContent, n * C.precio, 260);
      contar(tot3, +tot3.textContent, n * C.precioBolsa3, 260);
      if (!sinMovimiento()) { tot.parentElement.classList.remove("salta"); void tot.offsetWidth; tot.parentElement.classList.add("salta"); }
      rango.setAttribute("aria-valuetext", n + " " + pal.textContent + ": " + pesos(n * C.precio) + " con velas grandes o " + pesos(n * C.precioBolsa3) + " con bolsas de 3 velitas");
    }
    rango.addEventListener("input", pintar);
    $("#calcMenos").addEventListener("click", function () { rango.value = Math.max(1, +rango.value - 1); pintar(); });
    $("#calcMas").addEventListener("click", function () { rango.value = Math.min(30, +rango.value + 1); pintar(); });
  }
  function contar(el, de, a, ms) {
    if (sinMovimiento() || de === a) { el.textContent = a; return; }
    cancelAnimationFrame(el._raf);
    var t0 = performance.now();
    (function paso(t) {
      var k = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) el._raf = requestAnimationFrame(paso);
    })(t0);
  }

  /* =================== BOLSA =================== */
  var bolsa = leer("auram-bolsa", []).filter(function (i) { return API.producto(i.id) && API.aroma(i.aroma); });
  var minisPrevios = 0;
  function clave(i) { return i.id + "|" + i.color + "|" + i.aroma; }
  function guardarBolsa() { guardar("auram-bolsa", bolsa); }

  function agregar(item, op) {
    op = op || {};
    var p = API.producto(item.id);
    if (!p || p.agotado) return false;
    if (estadoExpo() === "despues") { aviso("La expo ya terminó y no tomamos más pedidos"); return false; }
    item.cant = Math.max(1, Math.min(50, item.cant || 1));
    var ex = bolsa.find(function (i) { return clave(i) === clave(item); });
    if (ex) ex.cant = Math.min(50, ex.cant + item.cant); else bolsa.push(item);
    guardarBolsa();
    pintarBolsa();
    if (op.origen) volar(op.origen);
    var c = $("#contador");
    if (!sinMovimiento()) { c.classList.remove("rebota"); void c.offsetWidth; c.classList.add("rebota"); }
    aviso("Agregaste " + item.cant + " " + API.nombreItem(item) + " a tu bolsa");
    return true;
  }

  function volar(img) {
    var destino = $("#botonBolsa");
    if (sinMovimiento() || !Element.prototype.animate || !img) {
      destino.classList.remove("recibe"); void destino.offsetWidth; destino.classList.add("recibe");
      return;
    }
    var a = img.getBoundingClientRect(), b = destino.getBoundingClientRect();
    var clon = document.createElement("img");
    clon.src = img.currentSrc || img.src;
    clon.alt = "";
    clon.className = "vuela";
    document.body.appendChild(clon);
    var x0 = a.left + a.width / 2 - 36, y0 = a.top + a.height / 2 - 48;
    var x1 = b.left + b.width / 2 - 36, y1 = b.top + b.height / 2 - 48;
    var anim = clon.animate([
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(1)", opacity: 1 },
      { transform: "translate(" + ((x0 + x1) / 2) + "px," + (Math.min(y0, y1) - 60) + "px) scale(.7) rotate(-12deg)", opacity: 1, offset: 0.55 },
      { transform: "translate(" + x1 + "px," + y1 + "px) scale(.2) rotate(8deg)", opacity: 0.2 }
    ], { duration: 620, easing: "cubic-bezier(.45,0,.25,1)" });
    anim.onfinish = function () {
      clon.remove();
      destino.classList.remove("recibe"); void destino.offsetWidth; destino.classList.add("recibe");
    };
  }

  function pintarBolsa() {
    var t = API.totales(bolsa);
    $("#contador").textContent = t.velas;
    $("#contadorSr").textContent = ", " + plural(t.velas, "pieza", "piezas");
    $("#bolsaVacia").hidden = bolsa.length > 0;
    $("#bolsaPie").hidden = bolsa.length === 0;
    $("#bolsaVelas").textContent = plural(t.velas, "vela", "velas");
    contar($("#bolsaTotal"), +$("#bolsaTotal").textContent || 0, t.pesos, 420);
    contar($("#celofanTotal"), +$("#celofanTotal").textContent || 0, t.pesos, 420);
    $("#bolsaLista").innerHTML = bolsa.map(function (i, k) {
      var p = API.producto(i.id), a = API.aroma(i.aroma);
      return '<li class="item"><img src="' + p.foto + '-360.webp" width="56" height="75" alt="">' +
        '<div><p class="item__nombre">' + esc(API.nombreItem(i)) + '</p><p class="item__aroma"><i style="--c:' + a.color + '"></i>Aroma ' + esc(a.nombre.toLowerCase()) + "</p>" +
        '<div class="item__fila"><div class="cantidad" role="group" aria-label="Cantidad de ' + esc(API.nombreItem(i)) + '">' +
          '<button type="button" data-k="' + k + '" data-d="-1" aria-label="Quitar una"><svg aria-hidden="true"><use href="#i-menos"/></svg></button>' +
          "<output>" + i.cant + "</output>" +
          '<button type="button" data-k="' + k + '" data-d="1" aria-label="Agregar una"><svg aria-hidden="true"><use href="#i-mas"/></svg></button></div>' +
          '<span class="item__precio">' + pesos(i.cant * API.precioDe(i.id)) + "</span>" +
          '<button type="button" class="btn-icono" data-quitar="' + k + '" aria-label="Quitar ' + esc(API.nombreItem(i)) + ' de la bolsa"><svg aria-hidden="true"><use href="#i-basura"/></svg></button>' +
        "</div></div></li>";
    }).join("");
    // velitas dentro de la bolsa de celofán
    var minis = [];
    bolsa.forEach(function (i) { for (var n = 0; n < i.cant * API.piezasDe(i.id) && minis.length < 18; n++) minis.push(colorInfo(i.color).muestra); });
    var cont = $("#celofanVelas");
    cont.innerHTML = minis.map(function (c, n) { return '<span class="mini-vela' + (n >= minisPrevios && !sinMovimiento() ? " cae" : "") + '" style="--c:' + c + ";animation-delay:" + ((n - minisPrevios) * 60) + 'ms"></span>'; }).join("");
    minisPrevios = minis.length;
    $("#verUltimo").hidden = !leer("auram-ultimo", null);
  }

  function bolsaEventos() {
    $("#bolsaLista").addEventListener("click", function (e) {
      var d = e.target.closest("[data-d]"), q = e.target.closest("[data-quitar]");
      if (d) {
        var i = bolsa[+d.dataset.k];
        i.cant = Math.max(1, Math.min(50, i.cant + +d.dataset.d));
        guardarBolsa(); pintarBolsa();
        var b = $('[data-k="' + d.dataset.k + '"][data-d="' + d.dataset.d + '"]'); if (b) b.focus();
      } else if (q) {
        var nombre = API.nombreItem(bolsa[+q.dataset.quitar]);
        bolsa.splice(+q.dataset.quitar, 1);
        minisPrevios = 0;
        guardarBolsa(); pintarBolsa();
        minisPrevios = API.totales(bolsa).velas;
        aviso("Quitaste " + nombre);
        var sig = $("#bolsaLista [data-quitar]") || $("#cerrarBolsa"); sig.focus();
      }
    });
    var nombre = $("#nombre");
    nombre.value = leer("auram-nombre", "");
    nombre.addEventListener("input", function () {
      guardar("auram-nombre", nombre.value);
      if (nombre.value.trim()) { nombre.removeAttribute("aria-invalid"); $("#nombreError").textContent = ""; }
    });
    $("#botonBolsa").addEventListener("click", abrirBolsa);
    $("#cerrarBolsa").addEventListener("click", cerrarBolsa);
    $("#veloBolsa").addEventListener("click", cerrarBolsa);
    $("#btnApartar").addEventListener("click", function () { enviarPedido("Página", this); });
    $("#btnWhatsapp").addEventListener("click", function () { enviarPedido("WhatsApp", this); });
    $("#verUltimo").addEventListener("click", function () { var u = leer("auram-ultimo", null); if (u) { cerrarBolsa(true); mostrarResumen(u); } });
    $("#finalBoton").addEventListener("click", function (e) {
      if (this.dataset.modo !== "whatsapp") return;
      e.preventDefault();
      if (bolsa.length) { abrirBolsa(); setTimeout(function () { $("#btnWhatsapp").focus(); }, 320); }
      else { aviso("Primero elige tus velas en el catálogo"); $("#catalogo").scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth" }); }
    });
    $$("[data-wa-directo]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (bolsa.length) { abrirBolsa(); setTimeout(function () { $("#btnWhatsapp").focus(); }, 320); }
        else window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Hola AURAM, quiero hacer un pedido."), "_blank", "noopener");
      });
    });
  }

  /* paneles con foco atrapado */
  var focoAntes = null;
  function atrapar(panel, e) {
    if (e.key !== "Tab") return;
    var f = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', panel)
      .filter(function (x) { return x.offsetParent !== null && !x.hidden; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  function abrirBolsa() {
    var b = $("#bolsa"), v = $("#veloBolsa");
    focoAntes = document.activeElement;
    minisPrevios = 0; pintarBolsa(); minisPrevios = API.totales(bolsa).velas;
    $("#celofan").classList.remove("cerrada");
    b.hidden = false; v.hidden = false;
    requestAnimationFrame(function () { b.classList.add("abierta"); v.classList.add("visible"); });
    $("#botonBolsa").setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    document.body.classList.add("panel-abierto");
    window.AURAM_VELA && window.AURAM_VELA.ocultar(true);
    setTimeout(function () { $("#cerrarBolsa").focus(); }, 60);
  }
  function cerrarBolsa(sinFoco) {
    var b = $("#bolsa"), v = $("#veloBolsa");
    if (b.hidden) return;
    b.classList.remove("abierta"); v.classList.remove("visible");
    $("#botonBolsa").setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    document.body.classList.remove("panel-abierto");
    window.AURAM_VELA && window.AURAM_VELA.ocultar(false);
    setTimeout(function () { b.hidden = true; v.hidden = true; }, sinMovimiento() ? 0 : 300);
    if (sinFoco !== true && focoAntes && focoAntes.focus) focoAntes.focus();
  }
  document.addEventListener("keydown", function (e) {
    var b = $("#bolsa"), r = $("#resumen");
    if (!r.hidden) { if (e.key === "Escape") cerrarResumen(); else atrapar(r, e); return; }
    if (!b.hidden) { if (e.key === "Escape") cerrarBolsa(); else atrapar(b, e); }
  });

  /* =================== PEDIDO =================== */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function mensajeWhatsApp(p) {
    var t = API.totales(p.items);
    return "Hola AURAM, soy " + p.nombre + "." + (p.folio ? " Folio " + p.folio + "." : "") + " Quiero apartar:\n" +
      p.items.map(function (i) { return "• " + API.lineaItem(i); }).join("\n") +
      "\nTotal: " + plural(t.velas, "vela", "velas") + ", " + pesos(t.pesos) + ". Pago en efectivo.";
  }
  function enlaceWhatsApp(p) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(mensajeWhatsApp(p)); }

  function enviarPedido(canal, boton) {
    if (!bolsa.length) { aviso("Tu bolsa está vacía"); return; }
    var inp = $("#nombre"), nombre = inp.value.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!nombre) {
      inp.setAttribute("aria-invalid", "true");
      $("#nombreError").textContent = "Escribe tu nombre para que encontremos tu pedido.";
      inp.focus();
      return;
    }
    var pedido = { idLocal: uid(), nombre: nombre, items: bolsa.map(function (i) { return { id: i.id, color: i.color, aroma: i.aroma, cant: i.cant }; }),
      canal: canal, fecha: ahora(), folio: null };
    boton.classList.add("cargando"); boton.setAttribute("aria-busy", "true");
    $("#celofan").classList.add("cerrada");
    var espera = new Promise(function (ok) { setTimeout(ok, sinMovimiento() ? 0 : 450); });
    var registro = API.hayServidor()
      ? API.llamar({ accion: "crear", nombre: nombre, items: pedido.items, canal: canal, idLocal: pedido.idLocal })
          .then(function (r) { if (r && r.ok) pedido.folio = r.folio; else pedido.error = (r && r.error) || "error"; })
          .catch(function () { encolar(pedido); })
      : Promise.resolve();
    Promise.all([registro, espera]).then(function () {
      boton.classList.remove("cargando"); boton.removeAttribute("aria-busy");
      guardar("auram-ultimo", pedido);
      bolsa = []; guardarBolsa(); minisPrevios = 0; pintarBolsa();
      cerrarBolsa(true);
      mostrarResumen(pedido);
    });
  }

  /* --- cola de pedidos sin conexión --- */
  function encolar(p) {
    var cola = leer("auram-pendientes", []);
    if (!cola.some(function (x) { return x.idLocal === p.idLocal; })) cola.push(p);
    guardar("auram-pendientes", cola);
    programarReintento();
  }
  var tReintento = null, reintentando = false;
  function programarReintento() {
    if (tReintento) return;
    tReintento = setInterval(reintentar, 30000);
  }
  function reintentar() {
    var cola = leer("auram-pendientes", []);
    if (!cola.length) { clearInterval(tReintento); tReintento = null; return; }
    if (reintentando || !API.hayServidor() || navigator.onLine === false) return;
    reintentando = true;
    var siguiente = function (k) {
      if (k >= cola.length) {
        reintentando = false;
        guardar("auram-pendientes", cola.filter(function (p) { return !p._listo; }));
        return;
      }
      var p = cola[k];
      API.llamar({ accion: "crear", nombre: p.nombre, items: p.items, canal: p.canal, idLocal: p.idLocal })
        .then(function (r) {
          if (r && r.ok) { p._listo = true; folioRecibido(p.idLocal, r.folio); }
          else if (r && r.error) p._listo = true; // el servidor lo rechazó: no insistir
          siguiente(k + 1);
        })
        .catch(function () { reintentando = false; guardar("auram-pendientes", cola.filter(function (p) { return !p._listo; })); });
    };
    siguiente(0);
  }
  function folioRecibido(idLocal, folio) {
    var u = leer("auram-ultimo", null);
    if (u && u.idLocal === idLocal) {
      u.folio = folio; guardar("auram-ultimo", u);
      if (!$("#resumen").hidden && $("#resumen").dataset.id === idLocal) mostrarResumen(u, true);
    }
    aviso("Tu pedido ya quedó registrado: folio " + folio);
  }
  window.addEventListener("online", reintentar);

  /* --- resumen para enseñar en el stand --- */
  var focoResumen = null;
  function mostrarResumen(p, actualizar) {
    var r = $("#resumen"), t = API.totales(p.items);
    r.dataset.id = p.idLocal;
    $("#resumenFolioEtq").hidden = !p.folio;
    $("#resumenFolio").hidden = !p.folio;
    $("#resumenFolio").textContent = p.folio || "";
    $("#resumenSinFolio").hidden = !!p.folio;
    $("#resumenTitulo").textContent = p.nombre;
    $("#resumenLista").innerHTML = p.items.map(function (i) { return "<li>" + esc(API.lineaItem(i)) + "</li>"; }).join("");
    $("#resumenTotal").textContent = plural(t.velas, "vela", "velas") + " · " + pesos(t.pesos);
    $("#resumenPaga").textContent = p.canal === "WhatsApp"
      ? "Paga " + pesos(t.pesos) + " en efectivo al recoger tu bolsa en el stand, dentro del gimnasio."
      : "Paga " + pesos(t.pesos) + " en efectivo en el stand, dentro del gimnasio.";
    var d = new Date(p.fecha);
    $("#resumenHora").textContent = "Pedido de las " + d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City" });
    var wa = $("#resumenWa");
    wa.hidden = p.canal !== "WhatsApp";
    wa.href = enlaceWhatsApp(p);
    if (actualizar) return;
    focoResumen = focoAntes;
    r.hidden = false;
    document.body.style.overflow = "hidden";
    window.AURAM_VELA && window.AURAM_VELA.ocultar(true);
    setTimeout(function () { (p.canal === "WhatsApp" ? wa : $("#resumenCerrar")).focus(); }, 60);
  }
  function cerrarResumen() {
    $("#resumen").hidden = true;
    document.body.style.overflow = "";
    window.AURAM_VELA && window.AURAM_VELA.ocultar(false);
    var b = $("#botonBolsa"); b.focus();
  }
  $("#resumenCerrar").addEventListener("click", cerrarResumen);

  /* =================== INICIO =================== */
  function iniciar() {
    if (C.instagram) {
      var usuario = C.instagram.replace(/^@/, "");
      var pi = $("#pieInsta");
      pi.href = "https://www.instagram.com/" + encodeURIComponent(usuario) + "/";
      pi.innerHTML = '<svg aria-hidden="true"><use href="#i-instagram"/></svg> Instagram @' + esc(usuario);
    }
    actualizarHora();
    setInterval(actualizarHora, 10000);
    encabezado();
    nieve();
    enciende();
    catalogo();
    aromas();
    juego();
    calculadora();
    bolsaEventos();
    pintarBolsa();
    minisPrevios = API.totales(bolsa).velas;
    revelar();
    if (leer("auram-pendientes", []).length) { programarReintento(); setTimeout(reintentar, 1500); }
    // deja que otras pestañas vean la bolsa actualizada
    window.addEventListener("storage", function (e) { if (e.key === "auram-bolsa") { bolsa = leer("auram-bolsa", []); pintarBolsa(); } });
  }

  window.AURAM_APP = {
    agregar: agregar,
    bolsa: function () { return bolsa.slice(); },
    abrirBolsa: abrirBolsa,
    irAProducto: irAProducto,
    textoCuenta: textoCuenta,
    textoHoy: textoHoy,
    estadoExpo: estadoExpo,
    calcularAroma: calcularAroma,
    enviarPedido: function (canal) { abrirBolsa(); setTimeout(function () { (canal === "WhatsApp" ? $("#btnWhatsapp") : $("#btnApartar")).focus(); }, 320); },
    aviso: aviso,
    sinMovimiento: sinMovimiento
  };
  iniciar();
})();
