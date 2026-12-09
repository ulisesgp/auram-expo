/* Conexión con la hoja de Google (Apps Script) y modo de prueba.
   La usan la página pública y el panel de pedidos. */
(function () {
  "use strict";
  var C = window.AURAM;
  var DEMO_KEY = "auram-demo-pedidos";
  var DEMO_PIN = "0000";

  var params = new URLSearchParams(location.search);
  if (params.get("demo") === "1") sessionStorage.setItem("auram-demo", "1");
  if (params.get("demo") === "0") sessionStorage.removeItem("auram-demo");

  function modoDemo() { return sessionStorage.getItem("auram-demo") === "1"; }
  function hayServidor() { return modoDemo() || (typeof URL_PEDIDOS === "string" && URL_PEDIDOS.trim() !== ""); }

  /* ---------- utilidades de texto del pedido ---------- */
  function producto(id) { return C.productos.find(function (p) { return p.id === id; }); }
  function aroma(id) { return C.aromas.find(function (a) { return a.id === id; }); }
  function nombreItem(item) {
    var p = producto(item.id);
    if (!p) return item.id;
    var n = p.nombre;
    if (p.variantes) {
      var v = p.variantes.find(function (x) { return x.id === item.color; }) || p.variantes[0];
      n += " " + v.nombre;
    }
    return n;
  }
  function lineaItem(item) {
    var a = aroma(item.aroma);
    var n = nombreItem(item);
    if (item.cant > 1) n = n.replace(/^Bolsa /, "Bolsas ");
    return item.cant + " " + n + ", aroma " + (a ? a.nombre.toLowerCase() : item.aroma);
  }
  function precioDe(id) { var p = producto(id); return p && p.precio != null ? p.precio : C.precio; }
  function piezasDe(id) { var p = producto(id); return (p && p.piezas) || 1; }
  // velas = velitas que se llevan (una bolsa de 3 cuenta 3); pesos = suma de precios
  function totales(items) {
    return items.reduce(function (t, i) {
      t.velas += i.cant * piezasDe(i.id);
      t.pesos += i.cant * precioDe(i.id);
      return t;
    }, { velas: 0, pesos: 0 });
  }

  /* ---------- llamada real ---------- */
  function llamar(datos, opciones) {
    if (modoDemo()) return demo(datos);
    if (!hayServidor()) return Promise.reject(new Error("sin-url"));
    var ms = (opciones && opciones.timeout) || 9000;
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, ms);
    return fetch(URL_PEDIDOS.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(datos),
      redirect: "follow",
      signal: ctrl.signal
    }).then(function (r) { return r.json(); })
      .finally(function () { clearTimeout(t); });
  }

  /* ---------- modo de prueba (todo en este navegador) ---------- */
  function leerDemo() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch (e) {}
    if (!d) {
      var ahora = Date.now();
      var ej = [
        ["Ana", [{ id: "pinguino-verde-agua", aroma: "vainilla", cant: 2 }, { id: "pino-verde", aroma: "menta", cant: 1 }], "Página", "Pendiente", 4],
        ["Luis", [{ id: "estrella", color: "amarillo", aroma: "limon", cant: 3 }], "Página", "Apartado", 12],
        ["Sofía", [{ id: "muneco-vino", aroma: "vainilla", cant: 1 }], "WhatsApp", "Pendiente", 20],
        ["", [{ id: "nochebuena-roja", aroma: "naranja", cant: 2 }], "Stand", "Vendido", 28],
        ["Diego", [{ id: "angelito-verde-agua", aroma: "lavanda", cant: 5 }], "Página", "Vendido", 35],
        ["Valeria", [{ id: "nochebuena-verde", aroma: "romero", cant: 1 }], "Página", "Cancelado", 50]
      ];
      d = { ultimo: ej.length, pedidos: ej.map(function (e, i) {
        var t = totales(e[1]);
        return { folio: "AUR-" + String(ej.length - i).padStart(3, "0"), fecha: new Date(ahora - e[4] * 60000).toISOString(),
          nombre: e[0], productos: e[1].map(lineaItem).join("\n"), velas: t.velas, total: t.pesos,
          canal: e[2], estado: e[3], nota: "" };
      }) };
      localStorage.setItem(DEMO_KEY, JSON.stringify(d));
    }
    return d;
  }
  function guardarDemo(d) { localStorage.setItem(DEMO_KEY, JSON.stringify(d)); }

  function demo(datos) {
    return new Promise(function (ok) { setTimeout(ok, 350); }).then(function () {
      var d = leerDemo();
      var conPin = ["listar", "estado", "venta", "pin", "nota"];
      if (conPin.indexOf(datos.accion) >= 0 && String(datos.pin) !== DEMO_PIN) return { ok: false, error: "PIN incorrecto" };
      if (datos.accion === "crear" || datos.accion === "venta") {
        var items = (datos.items || []).filter(function (i) { return producto(i.id); });
        if (!items.length) return { ok: false, error: "Pedido vacío" };
        var t = totales(items);
        d.ultimo += 1;
        var folio = "AUR-" + String(d.ultimo).padStart(3, "0");
        d.pedidos.unshift({ folio: folio, fecha: new Date().toISOString(), nombre: String(datos.nombre || "").slice(0, 40),
          productos: items.map(lineaItem).join("\n"), velas: t.velas, total: t.pesos,
          canal: datos.accion === "venta" ? "Stand" : (datos.canal || "Página"),
          estado: datos.accion === "venta" ? "Vendido" : "Pendiente", nota: datos.accion === "venta" ? String(datos.nota || "").slice(0, 300) : "" });
        guardarDemo(d);
        return { ok: true, folio: folio, velas: t.velas, total: t.pesos };
      }
      if (datos.accion === "pin") return { ok: true };
      if (datos.accion === "listar") return { ok: true, pedidos: d.pedidos };
      if (datos.accion === "nota") {
        var pn = d.pedidos.find(function (x) { return x.folio === datos.folio; });
        if (!pn) return { ok: false, error: "No encontré ese folio" };
        pn.nota = String(datos.nota || "").slice(0, 300); guardarDemo(d);
        return { ok: true };
      }
      if (datos.accion === "estado") {
        var p = d.pedidos.find(function (x) { return x.folio === datos.folio; });
        if (!p) return { ok: false, error: "No encontré ese folio" };
        p.estado = datos.estado; guardarDemo(d);
        return { ok: true };
      }
      return { ok: false, error: "Acción desconocida" };
    });
  }

  window.AURAM_API = {
    llamar: llamar,
    modoDemo: modoDemo,
    hayServidor: hayServidor,
    producto: producto,
    aroma: aroma,
    nombreItem: nombreItem,
    lineaItem: lineaItem,
    totales: totales,
    precioDe: precioDe,
    piezasDe: piezasDe,
    reiniciarDemo: function () { localStorage.removeItem(DEMO_KEY); }
  };
})();
