/* =========================================================================
   CATÁLOGO DE AURAM  ·  Aquí se cambian precio, figuras, aromas y existencias.
   No hace falta tocar nada más de la página.

   - Para marcar una vela como agotada: cambia  agotado: false  por  agotado: true
   - Precios: cada producto tiene su  precio  (velas grandes de una pieza: 35;
     bolsas con 3 velitas: 30, con  piezas: 3 ). Si cambias un precio aquí,
     cámbialo también en la lista PRODUCTOS de apps-script/Codigo.gs.
   - Si una figura solo viene en algunos aromas, cambia  aromas: "todos"
     por una lista, por ejemplo  aromas: ["vainilla", "menta"]
   - Si agregas o quitas una vela aquí, haz lo mismo en la lista PRODUCTOS
     de apps-script/Codigo.gs, para que el panel la acepte.
   ========================================================================= */
window.AURAM = {
  precio: 35,        // precio de la vela grande (de una pieza)
  precioBolsa3: 30,  // precio de la bolsa con 3 velitas

  whatsapp: "525574988805",         // 52 = México, luego el número sin espacios
  whatsappVisible: "55 7498 8805",
  instagram: "auram_.oficial",      // usuario de Instagram, sin @

  // Expo Mercadológica: miércoles 9 de diciembre de 2026, hora de la Ciudad de México (UTC-6)
  expo: {
    inicio: "2026-12-09T09:00:00-06:00",
    fin:    "2026-12-09T11:00:00-06:00"
  },

  // color = el color del borde de la tarjeta al elegir ese aroma
  aromas: [
    { id: "lavanda", nombre: "Lavanda", nota: "floral y suave",                  color: "#8B6BB8" },
    { id: "vainilla", nombre: "Vainilla", nota: "dulce y cálido",                color: "#E2C98F" },
    { id: "naranja", nombre: "Naranja", nota: "cítrico y fresco",                color: "#E8892B" },
    { id: "menta",   nombre: "Menta",   nota: "fresco e intenso",                color: "#3FB58A" },
    { id: "limon",   nombre: "Limón",   nota: "cítrico y ligero",                color: "#E3CD2F" },
    { id: "romero",  nombre: "Romero",  nota: "herbal, como una cocina en diciembre", color: "#8BA888" }
  ],

  // colores para los filtros del catálogo
  colores: [
    { id: "verde",      nombre: "Verde",      muestra: "#3E6B2F" },
    { id: "verde-agua", nombre: "Verde agua", muestra: "#4FB3A0" },
    { id: "rojo",       nombre: "Rojo",       muestra: "#B3261E" },
    { id: "vino",       nombre: "Vino",       muestra: "#5A1A2A" },
    { id: "morado",     nombre: "Morado",     muestra: "#7A5C8A" },
    { id: "amarillo",   nombre: "Amarillo",   muestra: "#E3CD2F" },
    { id: "naranja",    nombre: "Naranja",    muestra: "#F0901E" }
  ],

  // precio = lo que cuesta cada producto. piezas: 3 = bolsa con 3 velitas.
  productos: [
    { id: "pino-verde-oscuro", figura: "pino", nombre: "Pino verde oscuro", precio: 35, colores: ["verde"],
      foto: "img/velas/01-pino-verde-oscuro", alt: "Vela en forma de pino, verde oscuro, en bolsa de celofán con moño guinda",
      aromas: "todos", agotado: false },
    { id: "muneco-verde-agua", figura: "muneco", nombre: "Muñeco de nieve verde agua", precio: 35, colores: ["verde-agua"],
      foto: "img/velas/02-muneco-nieve-verde-agua", alt: "Vela en forma de muñeco de nieve, verde agua, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "nochebuena-verde", figura: "nochebuena", nombre: "Bolsa de 3 nochebuenas verdes", precio: 30, piezas: 3, colores: ["verde"],
      foto: "img/velas/03-nochebuena-verde", alt: "Bolsa con 3 velitas en forma de hojas de nochebuena, verdes, con moño guinda",
      aromas: "todos", agotado: false },
    { id: "casita-naranja", figura: "casita", nombre: "Casita naranja", precio: 35, colores: ["naranja"],
      foto: "img/velas/04-casita-naranja", alt: "Vela en forma de casita, naranja, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "copo-morado", figura: "copo", nombre: "Copo de nieve morado", precio: 35, colores: ["morado"],
      foto: "img/velas/05-copo-nieve-morado", alt: "Vela en forma de copo de nieve, morada, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "hojas-verde-oscuro", figura: "nochebuena", nombre: "Bolsa de 3 hojas verde oscuro", precio: 30, piezas: 3, colores: ["verde"],
      foto: "img/velas/06-hojas-verde-oscuro", alt: "Bolsa con 3 velitas en forma de hoja, verde oscuro, con moño guinda",
      aromas: "todos", agotado: false },
    { id: "estrella", figura: "estrella", nombre: "Bolsa de 3 estrellas verde agua y amarilla", precio: 30, piezas: 3, colores: ["verde-agua", "amarillo"],
      foto: "img/velas/07-estrellas-verde-agua-amarilla", alt: "Bolsa con 3 velitas en forma de estrella, dos verde agua y una amarilla, con moño guinda",
      aromas: "todos", agotado: false },
    { id: "nochebuena-roja", figura: "nochebuena", nombre: "Nochebuena roja", precio: 35, colores: ["rojo"],
      foto: "img/velas/08-nochebuena-roja", alt: "Vela en forma de nochebuena, roja, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "pinguino-verde-agua", figura: "pinguino", nombre: "Pingüino verde agua", precio: 35, colores: ["verde-agua"],
      foto: "img/velas/09-pinguino-verde-agua", alt: "Vela en forma de pingüino, verde agua, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "muneco-vino", figura: "muneco", nombre: "Muñeco de nieve vino", precio: 35, colores: ["vino"],
      foto: "img/velas/10-muneco-nieve-vino", alt: "Vela en forma de muñeco de nieve, color vino, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "pino-verde", figura: "pino", nombre: "Pino verde", precio: 35, colores: ["verde"],
      foto: "img/velas/11-pino-verde", alt: "Vela en forma de pino, verde, en bolsa con moño guinda",
      aromas: "todos", agotado: false },
    { id: "angelito-verde-agua", figura: "angelito", nombre: "Angelito verde agua", precio: 35, colores: ["verde-agua"],
      foto: "img/velas/12-angelito-verde-agua", alt: "Vela en forma de angelito, verde agua, en bolsa con moño guinda",
      aromas: "todos", agotado: false }
  ],

  // Las 8 figuras (para Vela). "producto" = la tarjeta a la que lleva al tocarla.
  figuras: [
    { id: "nochebuena", nombre: "Nochebuena",      producto: "nochebuena-roja" },
    { id: "estrella",   nombre: "Estrella",        producto: "estrella" },
    { id: "pinguino",   nombre: "Pingüino",        producto: "pinguino-verde-agua" },
    { id: "angelito",   nombre: "Angelito",        producto: "angelito-verde-agua" },
    { id: "copo",       nombre: "Copo de nieve",   producto: "copo-morado" },
    { id: "muneco",     nombre: "Muñeco de nieve", producto: "muneco-verde-agua" },
    { id: "pino",       nombre: "Pino",            producto: "pino-verde" },
    { id: "casita",     nombre: "Casita",          producto: "casita-naranja" }
  ]
};
