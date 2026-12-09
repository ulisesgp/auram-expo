/* AURAM · Panel de pedidos para el equipo */
(function () {
  "use strict";
  var C = window.AURAM, API = window.AURAM_API;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ESTADOS = ["Pendiente", "Apartado", "Vendido", "Cancelado"];
  var CADA = 20000;
  var pin = sessionStorage.getItem("auram-pin") || "";
  var pedidos = [], conocidos = null, filtro = "", busqueda = "", timer = null, cargando = false;
  var editando = null, borrador = "";   // anotación que se está escribiendo (no se pierde al actualizar)
  var sonido = localStorage.getItem("auram-sonido") !== "0";

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pesos(n) { return "$" + Number(n || 0).toLocaleString("es-MX"); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  var tAviso;
  function aviso(t) { var a = $("#aviso"); a.textContent = t; a.classList.add("visible"); clearTimeout(tAviso); tAviso = setTimeout(function () { a.classList.remove("visible"); }, 3200); }
  function normal(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  if (API.modoDemo()) $("#demoBanda").hidden = false;
  if (!API.hayServidor()) $("#sinUrl").hidden = false;

  /* ---------------- entrar / salir ---------------- */
  $("#formPin").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("#pin").value.trim(), err = $("#pinError"), b = $("#btnEntrar");
    err.textContent = "";
    if (!/^\d{4,6}$/.test(v)) { err.textContent = "El PIN tiene de 4 a 6 números."; return; }
    if (!API.hayServidor()) { err.textContent = "Falta la dirección del script en js/config.js."; return; }
    b.classList.add("cargando");
    API.llamar({ accion: "pin", pin: v }).then(function (r) {
      b.classList.remove("cargando");
      if (r && r.ok) { pin = v; sessionStorage.setItem("auram-pin", v); mostrarPanel(); }
      else err.textContent = (r && r.error) || "PIN incorrecto.";
    }).catch(function () { b.classList.remove("cargando"); err.textContent = "No hay conexión. Revisa el internet y vuelve a intentar."; });
  });
  $("#btnSalir").addEventListener("click", function () {
    sessionStorage.removeItem("auram-pin"); pin = "";
    clearInterval(timer);
    location.reload();
  });
  function mostrarPanel() {
    $("#entrada").hidden = true;
    $("#panel").hidden = false;
    pintarSonido();
    cargar();
    clearInterval(timer);
    timer = setInterval(cargar, CADA);
  }

  /* ---------------- cargar pedidos ---------------- */
  function cargar() {
    if (cargando) return;
    cargando = true;
    $("#btnRecargar").classList.add("gira");
    API.llamar({ accion: "listar", pin: pin }, { timeout: 15000 }).then(function (r) {
      cargando = false; $("#btnRecargar").classList.remove("gira");
      if (!r || !r.ok) {
        if (r && /pin/i.test(r.error || "")) { sessionStorage.removeItem("auram-pin"); aviso("El PIN cambió. Vuelve a entrar."); setTimeout(function () { location.reload(); }, 1500); return; }
        return red(false, (r && r.error) || "Error del script");
      }
      var nuevos = [];
      if (conocidos) r.pedidos.forEach(function (p) { if (!conocidos.has(p.folio)) nuevos.push(p.folio); });
      conocidos = new Set(r.pedidos.map(function (p) { return p.folio; }));
      pedidos = r.pedidos;
      var activo = document.activeElement && document.activeElement.classList.contains("nota__campo");
      pintar(nuevos);
      if (activo && editando) { var t = document.getElementById("nota-" + editando); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
      red(true);
      if (nuevos.length) { aviso(nuevos.length === 1 ? "Llegó el pedido " + nuevos[0] : "Llegaron " + nuevos.length + " pedidos"); if (sonido) campana(); }
    }).catch(function () { cargando = false; $("#btnRecargar").classList.remove("gira"); red(false); });
  }
  function red(ok, msj) {
    var e = $("#estadoRed");
    e.classList.toggle("error", !ok);
    var h = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    e.textContent = ok ? "Actualizado a las " + h + " · se actualiza solo cada 20 segundos"
      : (msj ? msj + ". " : "Sin conexión. ") + "Lo intento otra vez en 20 segundos.";
  }
  $("#btnRecargar").addEventListener("click", cargar);

  /* ---------------- dibujar ---------------- */
  function pintar(nuevos) {
    nuevos = nuevos || [];
    var pend = 0, velas = 0, efectivo = 0, cuenta = { "": pedidos.length, "__nota": 0 };
    pedidos.forEach(function (p) {
      cuenta[p.estado] = (cuenta[p.estado] || 0) + 1;
      if (p.nota) cuenta.__nota++;
      if (p.estado === "Pendiente") pend++;
      if (p.estado === "Vendido") { velas += Number(p.velas) || 0; efectivo += Number(p.total) || 0; }
    });
    $("#nPendientes").textContent = pend;
    $("#nVendidas").textContent = velas;
    $("#nEfectivo").textContent = pesos(efectivo);

    $("#filtrosEstado").innerHTML = [""].concat(ESTADOS, ["__nota"]).map(function (e) {
      return '<button type="button" data-filtro="' + e + '" aria-pressed="' + (filtro === e) + '">' + (e === "__nota" ? "Con anotación" : (e || "Todos")) + "<b>" + (cuenta[e] || 0) + "</b></button>";
    }).join("");

    var q = normal(busqueda);
    var lista = pedidos.filter(function (p) {
      if (filtro === "__nota") { if (!p.nota) return false; }
      else if (filtro && p.estado !== filtro) return false;
      if (q && normal(p.folio).indexOf(q) < 0 && normal(p.nombre).indexOf(q) < 0 && normal(p.nota).indexOf(q) < 0) return false;
      return true;
    });
    $("#vacio").hidden = lista.length > 0;
    $("#pedidos").innerHTML = lista.map(function (p) {
      var d = new Date(p.fecha);
      var hora = p.hora ? esc(p.hora) : (isNaN(d) ? esc(p.fecha) : d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City" }));
      var botones = ESTADOS.filter(function (e) { return e !== p.estado; }).map(function (e) {
        return '<button type="button" data-folio="' + esc(p.folio) + '" data-estado="' + e + '">' + (e === "Vendido" ? "Vendido (cobrado)" : e) + "</button>";
      }).join("");
      return '<li class="pedido' + (nuevos.indexOf(p.folio) >= 0 ? " nueva" : "") + '" data-estado="' + esc(p.estado) + '">' +
        '<div class="pedido__arriba"><p class="pedido__folio">' + esc(p.folio) + '</p><span class="pedido__estado">' + esc(p.estado) + "</span></div>" +
        '<p class="pedido__meta">' + hora + " · " + esc(p.canal) + "</p>" +
        '<p class="pedido__nombre">' + (p.nombre ? esc(p.nombre) : "<em>Sin nombre</em>") + "</p>" +
        '<ul class="pedido__productos">' + String(p.productos || "").split("\n").filter(Boolean).map(function (l) { return "<li>• " + esc(l) + "</li>"; }).join("") + "</ul>" +
        '<p class="pedido__total">' + plural(Number(p.velas) || 0, "vela", "velas") + " · " + pesos(p.total) + "</p>" +
        notaHTML(p) +
        '<div class="pedido__botones" role="group" aria-label="Cambiar estado de ' + esc(p.folio) + '">' + botones + "</div></li>";
    }).join("");
  }
  function notaHTML(p) {
    var f = esc(p.folio);
    if (editando === p.folio) {
      return '<div class="nota nota--editando">' +
        '<label class="nota__etq" for="nota-' + f + '">Anotación de ' + f + "</label>" +
        '<textarea id="nota-' + f + '" class="nota__campo" maxlength="300" rows="3" placeholder="Ej. Falta entregarle 1 pino; regresa a las 10:30">' + esc(borrador) + "</textarea>" +
        '<div class="nota__acciones">' +
          '<button type="button" class="btn btn--primario btn--chico" data-nota-guardar="' + f + '">Guardar</button>' +
          '<button type="button" class="btn btn--secundario btn--chico" data-nota-cancelar="' + f + '">Cancelar</button>' +
          (p.nota ? '<button type="button" class="btn btn--secundario btn--chico" data-nota-borrar="' + f + '">Borrar</button>' : "") +
        "</div></div>";
    }
    return '<div class="nota">' +
      (p.nota ? '<p class="nota__texto"><svg aria-hidden="true"><use href="#i-nota"/></svg><span><b>Anotación:</b> ' + esc(p.nota) + "</span></p>" : "") +
      '<button type="button" class="nota__boton" data-nota-abrir="' + f + '"><svg aria-hidden="true"><use href="#i-nota"/></svg>' + (p.nota ? "Editar anotación" : "Agregar anotación") + "</button></div>";
  }
  function guardarNota(folio, texto) {
    var p = pedidos.find(function (x) { return x.folio === folio; });
    if (!p) return;
    var antes = p.nota || "";
    texto = String(texto || "").trim().slice(0, 300);
    p.nota = texto; editando = null; borrador = ""; pintar();
    API.llamar({ accion: "nota", pin: pin, folio: folio, nota: texto }).then(function (r) {
      if (r && r.ok) aviso(texto ? "Anotación guardada en " + folio : "Anotación borrada de " + folio);
      else { p.nota = antes; pintar(); aviso("No se guardó la anotación: " + ((r && r.error) || "error")); }
    }).catch(function () { p.nota = antes; pintar(); aviso("Sin conexión: no se guardó la anotación de " + folio + "."); });
  }
  $("#pedidos").addEventListener("click", function (e) {
    var a = e.target.closest("[data-nota-abrir]"), g = e.target.closest("[data-nota-guardar]"),
        c = e.target.closest("[data-nota-cancelar]"), b = e.target.closest("[data-nota-borrar]");
    if (a) {
      var p = pedidos.find(function (x) { return x.folio === a.dataset.notaAbrir; });
      editando = a.dataset.notaAbrir; borrador = (p && p.nota) || ""; pintar();
      var t = document.getElementById("nota-" + editando); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
    } else if (g) {
      guardarNota(g.dataset.notaGuardar, document.getElementById("nota-" + g.dataset.notaGuardar).value);
    } else if (c) {
      var f = c.dataset.notaCancelar; editando = null; borrador = ""; pintar();
      var ab = document.querySelector('[data-nota-abrir="' + f + '"]'); if (ab) ab.focus();
    } else if (b) {
      if (confirm("¿Borrar la anotación de " + b.dataset.notaBorrar + "?")) guardarNota(b.dataset.notaBorrar, "");
    }
  });
  $("#pedidos").addEventListener("input", function (e) { if (e.target.classList.contains("nota__campo")) borrador = e.target.value; });
  $("#filtrosEstado").addEventListener("click", function (e) {
    var b = e.target.closest("[data-filtro]");
    if (!b) return;
    filtro = b.dataset.filtro; pintar();
  });
  $("#buscar").addEventListener("input", function () { busqueda = this.value; pintar(); });

  /* ---------------- cambiar estado ---------------- */
  $("#pedidos").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-folio]");
    if (!b) return;
    var folio = b.dataset.folio, nuevo = b.dataset.estado;
    var p = pedidos.find(function (x) { return x.folio === folio; });
    if (!p) return;
    if (nuevo === "Cancelado" && !confirm("¿Cancelar el pedido " + folio + (p.nombre ? " de " + p.nombre : "") + "?")) return;
    var antes = p.estado;
    p.estado = nuevo; pintar();
    API.llamar({ accion: "estado", pin: pin, folio: folio, estado: nuevo }).then(function (r) {
      if (r && r.ok) aviso(folio + " quedó como " + nuevo);
      else { p.estado = antes; pintar(); aviso("No se pudo cambiar: " + ((r && r.error) || "error")); }
    }).catch(function () { p.estado = antes; pintar(); aviso("Sin conexión: no se cambió " + folio + ". Intenta otra vez."); });
  });

  /* ---------------- sonido ---------------- */
  var ctx = null;
  function campana() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      [880, 1320].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.16;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
  }
  function pintarSonido() {
    var b = $("#btnSonido");
    b.setAttribute("aria-pressed", String(sonido));
    b.setAttribute("aria-label", "Sonido de aviso: " + (sonido ? "activado" : "silenciado"));
    $("use", b).setAttribute("href", sonido ? "#i-sonido" : "#i-silencio");
  }
  $("#btnSonido").addEventListener("click", function () {
    sonido = !sonido;
    localStorage.setItem("auram-sonido", sonido ? "1" : "0");
    pintarSonido();
    if (sonido) campana();
    aviso(sonido ? "Sonido activado" : "Sonido silenciado");
  });

  /* ---------------- venta rápida ---------------- */
  var modal = $("#modalVenta"), lineas = $("#ventaLineas"), focoAntes = null;
  function opcionesProducto() {
    var o = [];
    C.productos.forEach(function (p) {
      if (p.variantes) p.variantes.forEach(function (v) { o.push('<option value="' + p.id + "|" + v.id + '">' + esc(p.nombre + " " + v.nombre) + (p.agotado ? " (agotado)" : "") + "</option>"); });
      else o.push('<option value="' + p.id + "|" + p.colores[0] + '">' + esc(p.nombre) + (p.agotado ? " (agotado)" : "") + "</option>");
    });
    return o.join("");
  }
  function opcionesAroma() { return C.aromas.map(function (a) { return '<option value="' + a.id + '">' + esc(a.nombre) + "</option>"; }).join(""); }
  var nLinea = 0;
  function nuevaLinea() {
    nLinea++;
    var d = document.createElement("div");
    d.className = "venta-linea";
    d.innerHTML =
      '<label class="selector"><span>Figura</span><select class="v-prod" id="vp' + nLinea + '"><option value="">Elige la figura</option>' + opcionesProducto() + "</select></label>" +
      '<label class="selector"><span>Aroma</span><select class="v-aroma"><option value="">Elige el aroma</option>' + opcionesAroma() + "</select></label>" +
      '<div class="venta-linea__fila"><div class="cantidad" role="group" aria-label="Cantidad">' +
        '<button type="button" data-d="-1" aria-label="Una menos"><svg aria-hidden="true"><use href="#i-menos"/></svg></button><output>1</output>' +
        '<button type="button" data-d="1" aria-label="Una más"><svg aria-hidden="true"><use href="#i-mas"/></svg></button></div>' +
        '<button type="button" class="btn-icono" data-quitar aria-label="Quitar esta vela"><svg aria-hidden="true"><use href="#i-basura"/></svg></button></div>';
    lineas.appendChild(d);
    totalVenta();
    return d;
  }
  function itemsVenta() {
    return $$(".venta-linea", lineas).map(function (l) {
      var pv = $(".v-prod", l).value.split("|");
      return { id: pv[0], color: pv[1], aroma: $(".v-aroma", l).value, cant: +$("output", l).textContent, _l: l };
    });
  }
  function totalVenta() {
    var t = API.totales(itemsVenta().filter(function (i) { return i.id; }));
    $("#ventaTotal").textContent = plural(t.velas, "vela", "velas") + " · " + pesos(t.pesos);
  }
  lineas.addEventListener("click", function (e) {
    var l = e.target.closest(".venta-linea"); if (!l) return;
    var d = e.target.closest("[data-d]");
    if (d) { var o = $("output", l); o.textContent = Math.max(1, Math.min(50, +o.textContent + +d.dataset.d)); totalVenta(); }
    if (e.target.closest("[data-quitar]")) {
      if ($$(".venta-linea", lineas).length > 1) { l.remove(); totalVenta(); $("#ventaOtra").focus(); }
      else aviso("Debe haber al menos una vela");
    }
  });
  $("#ventaOtra").addEventListener("click", function () { $(".v-prod", nuevaLinea()).focus(); });
  $("#btnVenta").addEventListener("click", function () {
    focoAntes = document.activeElement;
    lineas.innerHTML = ""; $("#ventaNombre").value = ""; $("#ventaNota").value = ""; $("#ventaError").textContent = "";
    nuevaLinea();
    modal.hidden = false;
    setTimeout(function () { $(".v-prod", lineas).focus(); }, 50);
  });
  function cerrarVenta() { modal.hidden = true; if (focoAntes) focoAntes.focus(); }
  $("#cerrarVenta").addEventListener("click", cerrarVenta);
  modal.addEventListener("click", function (e) { if (e.target === modal) cerrarVenta(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) cerrarVenta(); });
  $("#formVenta").addEventListener("submit", function (e) {
    e.preventDefault();
    var items = itemsVenta(), err = $("#ventaError");
    var mala = items.find(function (i) { return !i.id || !i.aroma; });
    if (mala) { err.textContent = "Elige figura y aroma en cada vela."; (!mala.id ? $(".v-prod", mala._l) : $(".v-aroma", mala._l)).focus(); return; }
    err.textContent = "";
    var b = $("#ventaGuardar");
    b.classList.add("cargando");
    API.llamar({ accion: "venta", pin: pin, nombre: $("#ventaNombre").value.trim().slice(0, 40), nota: $("#ventaNota").value.trim().slice(0, 300),
      items: items.map(function (i) { return { id: i.id, color: i.color, aroma: i.aroma, cant: i.cant }; }) })
      .then(function (r) {
        b.classList.remove("cargando");
        if (r && r.ok) { cerrarVenta(); aviso("Venta registrada: " + r.folio + " · " + pesos(r.total)); cargar(); }
        else err.textContent = "No se guardó: " + ((r && r.error) || "error");
      }).catch(function () { b.classList.remove("cargando"); err.textContent = "Sin conexión. No se guardó; intenta otra vez."; });
  });
  lineas.addEventListener("change", totalVenta);

  /* ---------------- inicio ---------------- */
  if (pin && API.hayServidor()) mostrarPanel();
  else setTimeout(function () { $("#pin").focus(); }, 50);
})();
