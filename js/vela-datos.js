/* =========================================================================
   LO QUE SABE VELA  ·  Aquí se cambian sus respuestas sin tocar el código.
   - "claves": palabras que la activan. Escríbelas SIN acentos y en minúsculas.
   - En las respuestas puedes usar:
       {hoy}     → «hoy» el día de la expo, o «el miércoles 9 de diciembre» antes
       {cuenta}  → «Quedan 1 h 24 min de expo» (o lo que corresponda a la hora)
       {precio}  → el precio del catálogo (35)
   - "acciones": botones que salen debajo de la respuesta:
       figuras, aromas, recomienda, bolsa, whatsapp, catalogo, apartar
   Vela nunca usa internet ni inteligencia artificial: solo lo que está aquí.
   ========================================================================= */
window.VELA_DATOS = {
  saludo: "Hola, soy Vela. Te ayudo a elegir tu vela o a apartar tu pedido. ¿Qué quieres saber?",
  burbuja: "Hola, soy Vela. ¿Te ayudo a elegir?",
  noSe: "Esa no me la sé. Pregúntale al equipo en el stand del gimnasio o escríbenos por WhatsApp.",

  rapidas: [
    { id: "precio",     texto: "¿Cuánto cuestan?" },
    { id: "stand",      texto: "¿Dónde está el stand?" },
    { id: "pago",       texto: "¿Cómo pago?" },
    { id: "figuras",    texto: "¿Qué figuras hay?" },
    { id: "recomienda", texto: "Recomiéndame un aroma" },
    { id: "bolsa",      texto: "Ver mi bolsa" }
  ],

  // El orden importa cuando empatan. «competencia» y «salud» se revisan antes que todo.
  intenciones: [
    { id: "competencia",
      claves: ["otras velas", "otra vela", "competencia", "mejor que", "otro equipo", "otros equipos", "otro stand", "otra marca", "las otras", "los otros", "vaso", "frasco", "comparan", "diferencia con", "por que ustedes"],
      respuesta: "Yo solo conozco las velas de AURAM. ¿Te enseño las figuras?",
      acciones: ["figuras"] },
    { id: "salud",
      claves: ["relaja", "relajar", "relajante", "estres", "estresado", "dormir", "ansiedad", "insomnio", "terapia", "salud", "calmar", "medicinal"],
      respuesta: "Te puedo contar cómo huele cada aroma, pero no lo que hace. ¿Te enseño los seis?",
      acciones: ["aromas"] },
    { id: "nose",
      claves: ["cuanto dura", "duran", "duracion", "cera", "material", "soya", "parafina", "hechas de", "de que estan", "cuantas horas", "ingredientes", "toxica", "toxico", "mascotas"],
      respuesta: "Esa no me la sé. Pregúntale al equipo en el stand del gimnasio o escríbenos por WhatsApp.",
      acciones: ["whatsapp"] },
    { id: "horario",
      claves: ["hora", "horario", "cierran", "cierra", "abren", "abre", "cuanto falta", "a que hora", "hasta que hora", "termina", "acaba la expo", "cuanto tiempo", "tiempo queda"],
      respuesta: "Estamos de 9:00 a 11:00 en el gimnasio. {cuenta}." },
    { id: "precio",
      claves: ["cuanto", "cuesta", "cuestan", "precio", "precios", "$", "costo", "cuestas", "vale", "valen", "cobran"],
      respuesta: "Las velas grandes cuestan $35 y la bolsa con 3 velitas, $30.",
      acciones: ["figuras"] },
    { id: "descuento",
      claves: ["descuento", "promocion", "promo", "rebaja", "mayoreo", "oferta", "2x1", "paquete", "combo", "set"],
      respuesta: "No hay descuento por cantidad: las velas grandes cuestan $35 y la bolsa con 3 velitas, $30." },
    { id: "stand",
      claves: ["donde", "stand", "ubicacion", "ubicados", "gimnasio", "lugar", "encuentro", "ubican", "estan", "llego"],
      respuesta: "En el gimnasio del CECyT 13, {hoy} de 9:00 a 11:00." },
    { id: "pago",
      claves: ["pago", "pagar", "pagan", "pagos", "efectivo", "tarjeta", "transferencia", "transferencias", "transferir", "deposito", "spei", "mercado pago", "aceptan"],
      respuesta: "En efectivo, en el stand. Por ahora no aceptamos transferencias." },
    { id: "figuras",
      claves: ["figura", "figuras", "formas", "forma", "disenos", "diseno", "modelos", "catalogo", "que hay", "que tienen", "que venden", "cuales hay", "fotos"],
      respuesta: "Estas son las 8 figuras. Toca una para verla en el catálogo.",
      acciones: ["figuras"] },
    { id: "aromas",
      claves: ["aroma", "aromas", "olor", "olores", "huele", "huelen", "fragancia", "esencia", "lavanda", "vainilla", "menta", "limon", "romero"],
      respuesta: "Hacemos lavanda, vainilla, naranja, menta, limón y romero, pero el aroma puede variar: en el stand te decimos cuáles hay. ¿Quieres que te recomiende uno?",
      acciones: ["recomienda"] },
    { id: "recomienda",
      claves: ["recomienda", "recomiendas", "recomiendame", "recomendacion", "sugiere", "sugerencia", "cual elijo", "no se cual", "ayudame a elegir", "que me llevo", "cual me llevo", "que aroma soy"],
      respuesta: "" },
    { id: "bolsa",
      claves: ["mi bolsa", "carrito", "mi pedido", "ver bolsa", "que llevo", "lo que llevo", "ver pedido"],
      respuesta: "" },
    { id: "apartar",
      claves: ["apartar", "apartado", "aparto", "reservar", "comprar", "compro", "como pido", "pedido", "ordenar", "pedir", "folio"],
      respuesta: "Elige figura y aroma en el catálogo, toca «Apartar mi pedido» y enséñanos la pantalla en el stand. Ahí pagas y te llevas tu bolsa.",
      acciones: ["catalogo", "bolsa"] },
    { id: "whatsapp",
      claves: ["whatsapp", "whats", "wats", "wasap", "telefono", "numero", "contacto", "celular", "instagram", "redes"],
      respuesta: "Escríbenos por WhatsApp al 55 7498 8805. En Instagram somos @auram_.oficial.",
      acciones: ["whatsapp"] },
    { id: "entrega",
      claves: ["entrega", "entregan", "envio", "envian", "domicilio", "mandan", "a mi casa", "despues de la expo", "manana", "otro dia"],
      respuesta: "Solo entregamos en la expo, en el stand del gimnasio, {hoy} de 9:00 a 11:00. Aparta aquí o por WhatsApp y recoge tu bolsa ahí. Después de la expo no hacemos pedidos.",
      acciones: ["whatsapp"] },
    { id: "intercambio",
      claves: ["intercambio", "posada", "regalo", "regalar", "regalos", "amigo secreto", "grupo", "salon", "companeros", "amigos"],
      respuesta: "Con $350 le das una vela grande a 10 personas, o con $300, una bolsa con 3 velitas. Arma tu bolsa y apártala. Si me dices cuántas personas son, te digo el total.",
      acciones: ["catalogo"] },
    { id: "cuantas",
      claves: ["cuantas quiero", "cuantas necesito", "cuantas compro", "cuantas", "personas", "cuanto seria", "total"],
      respuesta: "Dime cuántas personas y te digo el total.",
      esperaNumero: true },
    { id: "cuidado",
      claves: ["cuido", "cuidar", "cuidado", "encender", "prender", "prendo", "enciendo", "seguro", "segura", "peligro", "apagar", "plato"],
      respuesta: "Enciéndela sobre un plato o base que aguante el calor, lejos de cortinas, y no la dejes prendida si sales del cuarto." },
    { id: "quienes",
      claves: ["quienes son", "quien las hace", "quien hace", "historia", "auram", "equipo", "estudiantes", "escuela", "ustedes", "quienes", "empresa"],
      respuesta: "Somos estudiantes del CECyT 13. Empezamos a hacer velas a mano porque, entre exámenes y tareas, a todos nos hacía falta un rato tranquilo." },
    { id: "empaque",
      claves: ["empaque", "envoltura", "mono", "celofan", "envuelta", "envueltas", "bolsita", "presentacion"],
      respuesta: "Cada una va en bolsa de celofán con tarjeta blanca y moño guinda. Llega lista para regalar." },
    { id: "agotado",
      claves: ["agotado", "agotada", "se acaban", "se acabo", "hay piezas", "existencia", "existencias", "disponible", "quedan piezas"],
      respuesta: "Llevamos piezas contadas a la expo y no hacemos pedidos después. Si no ves tu figura, pregúntale al equipo en el stand.",
      acciones: ["whatsapp"] },
    { id: "color",
      claves: ["color", "colores", "de que color", "que colores", "tono", "verde", "rojo", "morado", "azul", "rosa", "blanco"],
      respuesta: "El color puede variar según lo que tengamos. Elige tu figura aquí y escoge el color en nuestro stand." },
    { id: "personalizado",
      claves: ["otro color", "otro aroma", "personaliz", "especial", "otra figura", "otro diseno", "a mi gusto", "grabado"],
      respuesta: "El color y el aroma se escogen en nuestro stand, según lo que tengamos. Para algo especial, escríbenos por WhatsApp.",
      acciones: ["whatsapp"] },
    { id: "saludo",
      claves: ["hola", "buenas", "buen dia", "buenos dias", "buenas tardes", "que tal", "hey", "holi", "ola"],
      respuesta: "Hola. Te ayudo a elegir tu vela o a apartar tu pedido. ¿Qué quieres saber?" },
    { id: "gracias",
      claves: ["gracias", "grax", "thanks", "muy amable", "va", "ok", "sale", "perfecto"],
      respuesta: "Con gusto. Que tu diciembre brille." }
  ],

  // Palabras que Vela reconoce como figura, para agregar desde el chat («quiero un pingüino de vainilla»)
  figurasClaves: {
    muneco: ["muneco", "munecos", "monito", "mono de nieve"],
    pino: ["pino", "pinos", "arbol", "arbolito", "arbolitos"],
    pinguino: ["pinguino", "pinguinos", "pingu"],
    estrella: ["estrella", "estrellas", "estrellita"],
    angelito: ["angel", "angelito", "angelitos", "angeles"],
    copo: ["copo", "copos", "copito"],
    nochebuena: ["nochebuena", "nochebuenas", "hoja", "hojas", "flor"],
    casita: ["casita", "casitas"]
  },

  // ¿Qué aroma eres? (lo usan la página y Vela). Las respuestas solo sirven para recomendar.
  juego: {
    preguntas: [
      { texto: "¿Tu plan ideal de diciembre?", opciones: [
        { texto: "Posada con todo el grupo",   aromas: ["naranja", "limon"] },
        { texto: "Películas bajo la cobija",   aromas: ["vainilla", "lavanda"] },
        { texto: "Cocinar algo en familia",    aromas: ["romero", "vainilla"] },
        { texto: "Salir a caminar con frío",   aromas: ["menta", "limon"] } ] },
      { texto: "¿Qué se te antoja?", opciones: [
        { texto: "Un chocolate caliente",      aromas: ["vainilla"] },
        { texto: "Una mandarina",              aromas: ["naranja", "limon"] },
        { texto: "Un té de hierbas",           aromas: ["romero", "lavanda"] },
        { texto: "Un chicle de menta",         aromas: ["menta"] } ] },
      { texto: "¿Cómo es tu cuarto?", opciones: [
        { texto: "Lleno de color",             aromas: ["naranja", "limon"] },
        { texto: "Con plantas",                aromas: ["romero", "menta"] },
        { texto: "Tranquilo y ordenado",       aromas: ["lavanda", "menta"] },
        { texto: "Con luces y cobijas",        aromas: ["vainilla", "lavanda"] } ] }
    ],
    resultados: {
      lavanda:  { producto: "angelito",        texto: "Lo tuyo es la lavanda: floral y suave. Te va un Angelito; pide lavanda en el stand." },
      vainilla: { producto: "muneco",          texto: "Lo tuyo es la vainilla: dulce y cálido. Te va un Muñeco de nieve; pide vainilla en el stand." },
      naranja:  { producto: "casita",          texto: "Lo tuyo es la naranja: cítrico y fresco. Te va una Casita; pide naranja en el stand." },
      menta:    { producto: "pinguino",        texto: "Lo tuyo es la menta: fresco e intenso. Te va un Pingüino; pide menta en el stand." },
      limon:    { producto: "bolsa-estrellas", texto: "Lo tuyo es el limón: cítrico y ligero. Te va una bolsa de 3 estrellas; pide limón en el stand." },
      romero:   { producto: "pino",            texto: "Lo tuyo es el romero: herbal, como una cocina en diciembre. Te va un Pino; pide romero en el stand." }
    }
  }
};
