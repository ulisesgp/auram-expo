/* Vela, la asistente de AURAM.
   Funciona sin internet y sin inteligencia artificial: respuestas escritas en js/vela-datos.js,
   botones de respuesta rápida y búsqueda de palabras clave. */
(function () {
  "use strict";
  var D = window.VELA_DATOS, C = window.AURAM, API = window.AURAM_API, APP = window.AURAM_APP;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var boton = $("#velaBoton"), chat = $("#velaChat"), log = $("#velaMensajes"), rapidas = $("#velaRapidas");
  var form = $("#velaForm"), entrada = $("#velaTexto"), burbuja = $("#velaBurbuja");
  var cara = $("#velaCara");
  var abierto = false, saludado = false, esperaNumero = false, ocultoPorPanel = false;
  var acciones = {}, nAccion = 0;

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pesos(n) { return "$" + n.toLocaleString("es-MX"); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }

  // la carita del encabezado es la misma que la del botón
  cara.innerHTML = $(".vela-personaje", boton).innerHTML;
  var personajes = [$(".vela-personaje", boton), cara];

  /* ---------------- entender lo que escriben ---------------- */
  function normalizar(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[¿?¡!.,;:()"'*_\-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) m[i] = [i];
    for (j = 0; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function coincide(clave, n, tokens) {
    if (clave === "$") return n.indexOf("$") >= 0;
    if (clave.indexOf(" ") >= 0) return (" " + n + " ").indexOf(" " + clave + " ") >= 0;
    return tokens.some(function (t) {
      return t === clave || (clave.length >= 6 && t.indexOf(clave) === 0) || (clave.length >= 5 && t.length >= 5 && lev(t, clave) <= 1);
    });
  }
  function puntaje(intencion, n, tokens) {
    return intencion.claves.reduce(function (s, k) { return s + (coincide(k, n, tokens) ? (k.indexOf(" ") >= 0 ? 2 : 1) : 0); }, 0);
  }
  var NUMEROS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14,
    quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50 };
  function numero(n, tokens) {
    var m = n.match(/\$\s?(\d{1,5})/);
    if (m) return { dinero: +m[1] };
    m = n.match(/(^|\s)(\d{1,3})(\s|$)/);
    if (m) return { n: +m[2] };
    for (var i = 0; i < tokens.length; i++) if (NUMEROS[tokens[i]] && NUMEROS[tokens[i]] > 1) return { n: NUMEROS[tokens[i]] };
    return null;
  }
  var VERBOS = ["quiero", "quisiera", "dame", "deme", "agrega", "agregame", "agregar", "anade", "anademe", "pon", "ponme", "me llevo", "llevo", "apartame", "aparta", "comprar", "compro", "una de", "uno de"];
  function figuraEn(n, tokens) {
    var claves = D.figurasClaves;
    for (var f in claves) if (claves[f].some(function (k) { return coincide(k, n, tokens); })) return f;
    return null;
  }
  function aromaEn(n, tokens) {
    var a = C.aromas.find(function (x) { return coincide(normalizar(x.nombre), n, tokens); });
    return a ? a.id : null;
  }
  function colorEn(n, tokens) {
    if (coincide("verde agua", n, tokens) || coincide("turquesa", n, tokens) || coincide("aqua", n, tokens)) return "verde-agua";
    if (coincide("amarilla", n, tokens) || coincide("amarillo", n, tokens)) return "amarillo";
    if (coincide("morado", n, tokens) || coincide("morada", n, tokens) || coincide("lila", n, tokens)) return "morado";
    if (coincide("vino", n, tokens)) return "vino";
    if (coincide("rojo", n, tokens) || coincide("roja", n, tokens)) return "rojo";
    if (coincide("cafe", n, tokens)) return "cafe";
    if (coincide("oscuro", n, tokens)) return "oscuro";
    if (coincide("verde", n, tokens)) return "verde";
    return null;
  }

  function entender(texto) {
    var n = normalizar(texto), tokens = n.split(" ");
    if (!n) return;
    var I = D.intenciones, porId = {};
    I.forEach(function (x) { porId[x.id] = x; });

    // 1) nunca hablar de otras velas ni de salud
    if (puntaje(porId.competencia, n, tokens)) return responderIntencion(porId.competencia);
    if (puntaje(porId.salud, n, tokens)) return responderIntencion(porId.salud);

    // 2) «quiero un pingüino de vainilla»
    var fig = figuraEn(n, tokens), aro = aromaEn(n, tokens), num = numero(n, tokens);
    var conVerbo = VERBOS.some(function (v) { return coincide(v, n, tokens); });
    if (fig && (aro || conVerbo)) return ofrecerFigura(fig, aro, colorEn(n, tokens), num && num.n ? num.n : 1);

    // 3) números: «quiero 12 para mi grupo», «tengo $350»
    var contexto = /(persona|vela|quiero|para|necesito|somos|son|seriamos|grupo|companer|amig|salon|regal|intercambio|cuantas|total)/.test(n);
    if (num && (esperaNumero || contexto || tokens.length <= 2)) {
      esperaNumero = false;
      if (num.dinero) {
        var grandes = Math.floor(num.dinero / C.precio), bolsas3 = Math.floor(num.dinero / C.precioBolsa3);
        return decir(bolsas3 > 0
          ? "Con " + pesos(num.dinero) + " te alcanzan " + plural(grandes, "vela grande", "velas grandes") + " de " + pesos(C.precio) + " o " + plural(bolsas3, "bolsa", "bolsas") + " con 3 velitas de " + pesos(C.precioBolsa3) + "."
          : "Las velas grandes cuestan " + pesos(C.precio) + " y la bolsa con 3 velitas, " + pesos(C.precioBolsa3) + ".", ["catalogo"]);
      }
      if (num.n > 0 && num.n <= 500) {
        return decir("Para " + plural(num.n, "persona", "personas") + ": con vela grande son " + pesos(num.n * C.precio) +
          "; con bolsa de 3 velitas, " + pesos(num.n * C.precioBolsa3) + ". Arma tu bolsa y apártala.", ["catalogo"]);
      }
    }

    // 4) intenciones por palabras clave
    var mejor = null, mejorP = 0;
    I.forEach(function (x) {
      if (x.id === "competencia" || x.id === "salud") return;
      var p = puntaje(x, n, tokens);
      if (p > mejorP) { mejor = x; mejorP = p; }
    });
    if (fig && (!mejor || ["figuras", "agotado", "apartar", "aromas", "saludo"].indexOf(mejor.id) >= 0)) return ofrecerFigura(fig, aro, colorEn(n, tokens), 1);
    if (mejor) return responderIntencion(mejor);
    return decir(D.noSe, ["whatsapp"]);
  }

  function rellenar(t) {
    return t.replace(/\{hoy\}/g, APP.textoHoy()).replace(/\{cuenta\}/g, APP.textoCuenta()).replace(/\{precio\}/g, C.precio);
  }
  function responderIntencion(x) {
    if (x.id === "recomienda") return iniciarJuego();
    if (x.id === "bolsa") return verBolsa();
    if (APP.estadoExpo() === "despues" && ["horario", "stand", "apartar", "entrega", "agotado", "intercambio", "cuantas"].indexOf(x.id) >= 0) return decir(TERMINO);
    if (x.esperaNumero) esperaNumero = true;
    if (x.id === "figuras") return mostrarFiguras(rellenar(x.respuesta));
    return decir(rellenar(x.respuesta), x.acciones || []);
  }

  /* ---------------- mensajes ---------------- */
  function scrollAbajo() { log.scrollTop = log.scrollHeight; }
  function agregarMensaje(html, quien) {
    var m = document.createElement("div");
    m.className = "msj msj--" + quien;
    m.innerHTML = html;
    log.appendChild(m);
    scrollAbajo();
    return m;
  }
  function registrar(fn) { var id = "a" + (++nAccion); acciones[id] = fn; return id; }
  function botonAccion(texto, fn, clase) {
    return '<button type="button" class="btn ' + (clase || "btn--secundario") + '" data-accion="' + registrar(fn) + '">' + texto + "</button>";
  }
  var ACCIONES = {
    figuras: function () { return botonAccion("Ver las figuras", function () { mostrarFiguras("Estas son las 8 figuras. Toca una para verla en el catálogo."); }); },
    aromas: function () { return botonAccion("Ver los aromas", verAromas); },
    recomienda: function () { return botonAccion("Recomiéndame uno", iniciarJuego); },
    bolsa: function () { return botonAccion("Ver mi bolsa", verBolsa); },
    catalogo: function () { return botonAccion("Ir al catálogo", function () { cerrar(true); document.getElementById("catalogo").scrollIntoView({ behavior: APP.sinMovimiento() ? "auto" : "smooth" }); }); },
    apartar: function () { return botonAccion("Apartar mi pedido", function () { cerrar(true); APP.enviarPedido("Página"); }, "btn--primario"); },
    whatsapp: function () {
      return '<a class="btn btn--whatsapp" href="https://wa.me/' + C.whatsapp + "?text=" + encodeURIComponent("Hola AURAM, tengo una pregunta.") + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg> WhatsApp</a>';
    }
  };
  function decir(texto, accs, extraHTML, sinEspera) {
    var piensa = agregarMensaje('<span class="puntos" aria-label="Vela está escribiendo"><i></i><i></i><i></i></span>', "vela");
    personajes.forEach(function (p) { p.classList.add("piensa"); });
    var ms = sinEspera || APP.sinMovimiento() ? 0 : 450 + Math.min(500, texto.length * 6);
    setTimeout(function () {
      personajes.forEach(function (p) { p.classList.remove("piensa"); });
      var html = texto.split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + (extraHTML || "");
      var botones = (accs || []).map(function (a) { return ACCIONES[a] ? ACCIONES[a]() : ""; }).join("");
      if (botones) html += '<div class="msj__acciones">' + botones + "</div>";
      piensa.innerHTML = html;
      scrollAbajo();
    }, ms);
  }
  function avivar() {
    if (APP.sinMovimiento()) return;
    personajes.forEach(function (p) { p.classList.remove("aviva"); void p.offsetWidth; p.classList.add("aviva"); });
  }

  /* ---------------- respuestas con botones ---------------- */
  function mostrarFiguras(texto) {
    var html = '<div class="msj__figuras">' + C.figuras.map(function (f) {
      var p = f.producto && API.producto(f.producto);
      return '<button type="button" class="mini-fig" data-accion="' + registrar(function () {
        if (!p) return decir("Por las casitas pregúntale al equipo en el stand o escríbenos por WhatsApp.", ["whatsapp"]);
        cerrar(true); APP.irAProducto(p.id);
      }) + '">' + (p ? '<img src="' + p.foto + '-360.webp" alt="" loading="lazy">' : '<span class="mini-fig__sin">Sin foto aún</span>') + esc(f.nombre) + "</button>";
    }).join("") + "</div>";
    decir(texto, [], html);
  }
  function verAromas() {
    decir(C.aromas.map(function (a) { return a.nombre + ": " + a.nota + "."; }).join("\n"), ["recomienda"]);
  }
  var TERMINO = "La expo terminó a las 11:00 y ya no tomamos pedidos. Gracias por visitarnos. En Instagram somos @auram_.oficial.";
  function verBolsa() {
    if (APP.estadoExpo() === "despues") return decir(TERMINO);
    var b = APP.bolsa();
    if (!b.length) return decir("Tu bolsa está vacía. ¿Te enseño las figuras?", ["figuras"]);
    var t = API.totales(b);
    var lista = '<ul class="msj__bolsa">' + b.map(function (i) { return "<li>• " + esc(API.lineaItem(i)) + "</li>"; }).join("") + "</ul>";
    var botones = '<div class="msj__acciones">' +
      (APP.estadoExpo() !== "despues" ? botonAccion("Apartar mi pedido", function () { cerrar(true); APP.enviarPedido("Página"); }, "btn--primario") : "") +
      botonAccion('<svg aria-hidden="true"><use href="#i-whatsapp"/></svg> Enviar por WhatsApp', function () { cerrar(true); APP.enviarPedido("WhatsApp"); }, "btn--whatsapp") + "</div>";
    decir("Esto llevas:", [], lista + "<p><strong>Total: " + plural(t.velas, "vela", "velas") + ", " + pesos(t.pesos) + ".</strong></p>" + botones);
  }
  function agregarDesdeChat(item) {
    if (APP.estadoExpo() === "despues") return decir(TERMINO);
    if (APP.agregar(item)) {
      avivar();
      var t = API.totales(APP.bolsa());
      decir("Listo, agregué " + API.lineaItem(item) + ". Llevas " + plural(t.velas, "vela", "velas") + ", " + pesos(t.pesos) + ".", ["bolsa"], "", true);
    }
  }
  function botonesAroma(prod, color, cant) {
    return '<div class="msj__acciones">' + C.aromas.map(function (a) {
      return botonAccion(esc(a.nombre), function () { agregarDesdeChat({ id: prod.id, color: color, aroma: a.id, cant: cant }); });
    }).join("") + "</div>";
  }
  function ofrecerFigura(fig, aroma, color, cant) {
    if (APP.estadoExpo() === "despues") return decir(TERMINO);
    cant = Math.max(1, Math.min(50, cant));
    var prods = C.productos.filter(function (p) { return p.figura === fig && !p.agotado; });
    if (!prods.length) return decir("Esa figura está agotada por ahora. Pregúntale al equipo en el stand o escríbenos por WhatsApp.", ["whatsapp"]);
    // elegir por color si lo dijeron
    if (color && prods.length > 1) {
      var porColor = prods.filter(function (p) {
        if (color === "oscuro") return p.id.indexOf(color) >= 0;
        if (color === "verde") return p.colores.indexOf("verde") >= 0 && !/oscuro/.test(p.id);
        return p.colores.indexOf(color) >= 0;
      });
      if (porColor.length) prods = porColor;
    }
    if (prods.length > 1) {
      var html = '<div class="msj__acciones">' + prods.map(function (p) {
        return botonAccion(esc(p.nombre), function () { ofrecerProducto(p, aroma, color, cant); });
      }).join("") + "</div>";
      return decir("Tengo estas. ¿Cuál quieres?", [], html);
    }
    ofrecerProducto(prods[0], aroma, color, cant);
  }
  function ofrecerProducto(p, aroma, color, cant) {
    var col = p.variantes ? (p.variantes.some(function (v) { return v.id === color; }) ? color : null) : p.colores[0];
    if (p.variantes && !col) {
      var html = '<div class="msj__acciones">' + p.variantes.map(function (v) {
        return botonAccion(esc(p.nombre + " " + v.nombre), function () { ofrecerProducto(p, aroma, v.id, cant); });
      }).join("") + "</div>";
      return decir("¿De qué color la quieres?", [], html);
    }
    if (!aroma) return decir("¿En qué aroma quieres " + (cant > 1 ? "tus " + cant + " " : "tu ") + API.nombreItem({ id: p.id, color: col }) + "?", [], botonesAroma(p, col, cant));
    var item = { id: p.id, color: col, aroma: aroma, cant: cant };
    decir(API.lineaItem(item) + ", " + pesos(cant * API.precioDe(p.id)) + (cant > 1 ? ". ¿Las agrego a tu bolsa?" : ". ¿La agrego a tu bolsa?"), [],
      '<div class="msj__acciones">' + botonAccion("Agregar a mi bolsa", function () { agregarDesdeChat(item); }, "btn--primario") +
      botonAccion("Ver en el catálogo", function () { cerrar(true); APP.irAProducto(p.id); }) + "</div>");
  }

  /* ---------------- ¿Qué aroma eres? dentro del chat ---------------- */
  function iniciarJuego() {
    var J = D.juego, resp = [];
    function preguntar() {
      var q = J.preguntas[resp.length];
      var html = '<div class="msj__acciones">' + q.opciones.map(function (o, i) {
        return botonAccion(esc(o.texto), function () {
          agregarMensaje("<p>" + esc(o.texto) + "</p>", "yo");
          resp.push(i);
          if (resp.length < J.preguntas.length) preguntar(); else resultado();
        });
      }).join("") + "</div>";
      decir((resp.length === 0 ? "Va, tres preguntas. " : "") + q.texto, [], html);
    }
    function resultado() {
      var aroma = APP.calcularAroma(resp), r = J.resultados[aroma], p = API.producto(r.producto);
      var item = { id: p.id, color: r.color || p.colores[0], aroma: aroma, cant: 1 };
      decir(r.texto, [], '<div class="msj__acciones">' + botonAccion("Agregar a mi bolsa", function () { agregarDesdeChat(item); }, "btn--primario") +
        botonAccion("Ver en el catálogo", function () { cerrar(true); APP.irAProducto(p.id); }) + "</div>");
    }
    preguntar();
  }

  /* ---------------- abrir / cerrar ---------------- */
  function pintarRapidas() {
    rapidas.innerHTML = D.rapidas.map(function (r) { return '<button type="button" class="rapida" data-rapida="' + r.id + '">' + esc(r.texto) + "</button>"; }).join("");
  }
  var RESP_RAPIDA = {
    precio: function () { decir("Las velas grandes cuestan " + pesos(C.precio) + " y la bolsa con 3 velitas, " + pesos(C.precioBolsa3) + "."); },
    stand: function () {
      if (APP.estadoExpo() === "despues") return responderIntencion({ id: "stand" });
      decir("En el gimnasio del CECyT 13, " + APP.textoHoy() + " de 9:00 a 11:00.");
    },
    pago: function () { decir("En efectivo, en el stand. Por ahora no aceptamos transferencias."); },
    figuras: function () { mostrarFiguras("Estas son las 8 figuras. Toca una para verla en el catálogo."); },
    recomienda: iniciarJuego,
    bolsa: verBolsa
  };
  function abrir() {
    if (abierto) return;
    abierto = true;
    ocultarBurbuja();
    chat.hidden = false;
    requestAnimationFrame(function () { chat.classList.add("abierto"); });
    boton.setAttribute("aria-expanded", "true");
    boton.classList.add("escondido");
    if (!saludado) { saludado = true; decir(D.saludo, [], "", true); }
    setTimeout(function () { entrada.focus(); }, 80);
  }
  function cerrar(sinFoco) {
    if (!abierto) return;
    abierto = false;
    chat.classList.remove("abierto");
    boton.setAttribute("aria-expanded", "false");
    if (!ocultoPorPanel) boton.classList.remove("escondido");
    setTimeout(function () { if (!abierto) chat.hidden = true; }, APP.sinMovimiento() ? 0 : 300);
    if (sinFoco !== true) boton.focus();
  }
  function ocultarBurbuja() {
    if (!burbuja.hidden) burbuja.hidden = true;
    try { localStorage.setItem("auram-vela-burbuja", "1"); } catch (e) {}
  }

  boton.addEventListener("click", function () { abierto ? cerrar() : abrir(); });
  $("#velaCerrar").addEventListener("click", function () { cerrar(); });
  chat.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); cerrar(); } });
  rapidas.addEventListener("click", function (e) {
    var b = e.target.closest("[data-rapida]");
    if (!b) return;
    agregarMensaje("<p>" + esc(b.textContent) + "</p>", "yo");
    RESP_RAPIDA[b.dataset.rapida]();
  });
  log.addEventListener("click", function (e) {
    var b = e.target.closest("[data-accion]");
    if (b && acciones[b.dataset.accion]) acciones[b.dataset.accion]();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = entrada.value.trim();
    if (!t) return;
    agregarMensaje("<p>" + esc(t) + "</p>", "yo");
    entrada.value = "";
    entender(t);
  });
  burbuja.addEventListener("click", function (e) {
    if (e.target.closest("#velaBurbujaCerrar")) { ocultarBurbuja(); boton.focus(); return; }
    abrir();
  });
  pintarRapidas();

  // burbuja de bienvenida: una sola vez, a los 8 segundos
  var yaVista = false;
  try { yaVista = localStorage.getItem("auram-vela-burbuja") === "1"; } catch (e) {}
  if (!yaVista) setTimeout(function () {
    if (abierto || ocultoPorPanel) { try { localStorage.setItem("auram-vela-burbuja", "1"); } catch (e) {} return; }
    $("p", burbuja).textContent = D.burbuja;
    burbuja.hidden = false;
    try { localStorage.setItem("auram-vela-burbuja", "1"); } catch (e) {}
    setTimeout(function () { burbuja.hidden = true; }, 15000);
  }, 8000);

  window.AURAM_VELA = {
    ocultar: function (si) {
      ocultoPorPanel = si;
      if (si) { cerrar(true); burbuja.hidden = true; boton.classList.add("escondido"); }
      else if (!abierto) boton.classList.remove("escondido");
    },
    preguntar: function (t) { abrir(); agregarMensaje("<p>" + esc(t) + "</p>", "yo"); entender(t); }
  };
})();
