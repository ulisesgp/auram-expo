/* =========================================================================
   CATÁLOGO DE AURAM  ·  Aquí se cambian precio, figuras, aromas y existencias.
   No hace falta tocar nada más de la página.

   - Para marcar una vela como agotada: cambia  agotado: false  por  agotado: true
   - Precios: cada producto tiene su  precio  (velas grandes de una pieza: 35;
     bolsas con 3 velitas: 30, con  piezas: 3 ). Si cambias un precio aquí,
     cámbialo también en la lista PRODUCTOS de apps-script/Codigo.gs.
   - El color y el aroma NO se eligen en la página: el cliente los consulta en el stand.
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

  // Una tarjeta por figura. El color y el aroma pueden variar: se consultan en el stand.
  // precio = lo que cuesta. piezas: 3 = bolsa con 3 velitas.
  // tipo: "grande" (vela de una pieza) o "bolsa3" (bolsa con 3 velitas), para los filtros.
  // colores: solo se usa para pintar las velitas de la bolsa ilustrada.
  productos: [
    { id: "pino", figura: "pino", nombre: "Pino", precio: 35, tipo: "grande", colores: ["verde"],
      foto: "img/velas/11-pino-verde", alt: "Vela en forma de pino, en bolsa de celofán con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "muneco", figura: "muneco", nombre: "Muñeco de nieve", precio: 35, tipo: "grande", colores: ["verde-agua"],
      foto: "img/velas/02-muneco-nieve-verde-agua", alt: "Vela en forma de muñeco de nieve, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "casita", figura: "casita", nombre: "Casita", precio: 35, tipo: "grande", colores: ["naranja"],
      foto: "img/velas/04-casita-naranja", alt: "Vela en forma de casita, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "copo", figura: "copo", nombre: "Copo de nieve", precio: 35, tipo: "grande", colores: ["morado"],
      foto: "img/velas/05-copo-nieve-morado", alt: "Vela en forma de copo de nieve, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "nochebuena", figura: "nochebuena", nombre: "Nochebuena", precio: 35, tipo: "grande", colores: ["rojo"],
      foto: "img/velas/08-nochebuena-roja", alt: "Vela en forma de nochebuena, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "pinguino", figura: "pinguino", nombre: "Pingüino", precio: 35, tipo: "grande", colores: ["verde-agua"],
      foto: "img/velas/09-pinguino-verde-agua", alt: "Vela en forma de pingüino, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "angelito", figura: "angelito", nombre: "Angelito", precio: 35, tipo: "grande", colores: ["verde-agua"],
      foto: "img/velas/12-angelito-verde-agua", alt: "Vela en forma de angelito, en bolsa con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "bolsa-estrellas", figura: "estrella", nombre: "Bolsa de 3 estrellas", precio: 30, piezas: 3, tipo: "bolsa3", colores: ["verde-agua", "amarillo"],
      foto: "img/velas/07-estrellas-verde-agua-amarilla", alt: "Bolsa con 3 velitas en forma de estrella, con moño guinda. Foto de ejemplo: los colores pueden variar",
      agotado: false },
    { id: "bolsa-nochebuenas", figura: "nochebuena", nombre: "Bolsa de 3 nochebuenas", precio: 30, piezas: 3, tipo: "bolsa3", colores: ["verde"],
      foto: "img/velas/03-nochebuena-verde", alt: "Bolsa con 3 velitas en forma de hojas de nochebuena, con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false },
    { id: "bolsa-hojas", figura: "hoja", nombre: "Bolsa de 3 hojas", precio: 30, piezas: 3, tipo: "bolsa3", colores: ["verde"],
      foto: "img/velas/06-hojas-verde-oscuro", alt: "Bolsa con 3 velitas en forma de hoja, con moño guinda. Foto de ejemplo: el color puede variar",
      agotado: false }
  ],

  // Las 8 figuras (para Vela). "producto" = la tarjeta a la que lleva al tocarla.
  figuras: [
    { id: "nochebuena", nombre: "Nochebuena",      producto: "nochebuena" },
    { id: "estrella",   nombre: "Estrella",        producto: "bolsa-estrellas" },
    { id: "pinguino",   nombre: "Pingüino",        producto: "pinguino" },
    { id: "angelito",   nombre: "Angelito",        producto: "angelito" },
    { id: "copo",       nombre: "Copo de nieve",   producto: "copo" },
    { id: "muneco",     nombre: "Muñeco de nieve", producto: "muneco" },
    { id: "pino",       nombre: "Pino",            producto: "pino" },
    { id: "casita",     nombre: "Casita",          producto: "casita" }
  ]
};
