/* ============================================================
   CONTENIDO.JS — ESTE ES TU ARCHIVO DE EDICIÓN
   ------------------------------------------------------------
   Todo el contenido del sitio vive aquí: textos, proyectos,
   clientes y datos de contacto. Edita este archivo, guarda,
   y recarga el navegador. No necesitas tocar el HTML ni el CSS.

   Lee GUIA-DE-EDICION.md para instrucciones paso a paso.
   ============================================================ */

window.CONTENIDO = {

  /* ---------- MARCA ---------- */
  marca: {
    nombre: "TWO WAVES",
    eslogan: "Films | Production Company",
    ciudad: "Guadalajara, MX · EST. 2021",
  },

  /* ---------- PORTADA (index.html) ----------
     Deja tituloLinea2 en "" si quieres un título de solo dos líneas.

     videoFondo acepta 3 formas:
       ""                                        → solo imagen
       "assets/videos/reel.mp4"                  → archivo propio o enlace .mp4
       { tipo: "vimeo", id: "997119368", aspecto: "3840x1920" }
                                                 → video de Vimeo en loop silencioso
     "aspecto" son las dimensiones del video (ancho x alto); si no lo
     pones se asume 16:9. La imagenFondo se muestra mientras carga.  */
  portada: {
    tituloLinea1: "Visual narratives",
    tituloAcento: "with intention.",
    tituloLinea2: "",
    subtitulo: "Based in Mexico, available worldwide",
    // Video servido desde el PROPIO dominio (arranca casi instantáneo).
    // "sd" para pantallas normales, "hd" para pantallas grandes.
    // Para volver a Vimeo: { tipo: "vimeo", id: "997119368", aspecto: "3840x1920" }
    videoFondo: { tipo: "archivo", sd: "assets/videos/hero-sd.mp4", hd: "assets/videos/hero-hd.mp4" },
    imagenFondo: "https://i.vimeocdn.com/video/1913280099-d00b614e9dd0bf536793b488e210fe622bf6c0adbf4a344a54b6ac15d7cf0ed8-d_1280?region=us",
  },

  /* ---------- CLIENTES (banda de logos) ----------
     Copia tus logos .png a assets/img/logos/ y escribe la ruta en
     "logo". SOLO los clientes con logo aparecen en la banda; si
     ninguno tiene logo, se muestran los nombres en texto (temporal).
     Para dejarlos en blanco puro: python3 herramientas/logos-a-blanco.py
     "escala" (opcional) agranda o encoge un logo puntual: 0.7 = 30% más
     chico, 1.2 = 20% más grande. */
  clientes: [
    { nombre: "Ford", logo: "assets/img/logos/ford.png" },
    { nombre: "Audi", logo: "assets/img/logos/audi.png" },
    { nombre: "Cupra", logo: "assets/img/logos/cupra.png" },
    { nombre: "Lamborghini", logo: "assets/img/logos/lamborghini.png" },
    { nombre: "Porsche", logo: "assets/img/logos/porsche.png", escala: 0.5 },
    { nombre: "Lexus", logo: "assets/img/logos/lexus.png" },
    { nombre: "Red Bull", logo: "assets/img/logos/red-bull.png" },
    { nombre: "FIFA", logo: "assets/img/logos/fifa.png" },
    { nombre: "Alo Yoga", logo: "assets/img/logos/alo-yoga.png" },
    { nombre: "Oakley", logo: "assets/img/logos/oakley.png" },
    { nombre: "Skechers", logo: "assets/img/logos/skechers.png", escala: 0.82 },
    { nombre: "Kérastase", logo: "assets/img/logos/kerastase.png" },
    { nombre: "Longines", logo: "assets/img/logos/longines.png" },
    { nombre: "Amazon Business", logo: "assets/img/logos/amazon-business.png" },
    { nombre: "Chase", logo: "assets/img/logos/chase.png" },
    { nombre: "Televisa", logo: "assets/img/logos/televisa.png" },
    { nombre: "TV Azteca", logo: "assets/img/logos/tv-azteca.png" },
    { nombre: "Beautiful Destinations", logo: "assets/img/logos/beautiful-destinations.png" },
  ],

  /* ---------- PROYECTOS ----------
     Cada proyecto es un bloque { ... }. Para AGREGAR uno, copia
     un bloque completo (de { a },) y pégalo al inicio de la lista.
     Para QUITARLO, borra el bloque completo.

     Campos:
       titulo      → nombre del proyecto
       descripcion → texto corto que aparece en el reproductor (editable)
       cliente     → marca o cliente
       categoria   → ej. "Comercial", "Turismo", "Música"
       anio        → año
       tamano      → "grande" (ancho completo) o "normal" (media columna)
       destacado   → true = también aparece en la portada
       miniatura   → imagen que se ve antes del hover
       logoCliente → (opcional) logo blanco del cliente centrado sobre el
                     video, como la referencia (ruta a un .png de logos/)
       posicion    → (opcional) encuadre de la miniatura, ej. "82% 50%"
                     (izquierda–derecha % y arriba–abajo %)
       videoHover  → .mp4 corto y silencioso que se reproduce al pasar el mouse
                     (déjalo en "" si no tienes preview)
       video       → el video completo que abre el reproductor:
                       { tipo: "vimeo",   id: "123456789" }
                       ("inicio: 2" opcional = arranca en ese segundo;
                        por default todos arrancan en el segundo 1)
                       { tipo: "youtube", id: "AbCdEfGhIjK" }
                       { tipo: "archivo", ruta: "assets/videos/mi-video.mp4" }
  ------------------------------------------------------ */
  proyectos: [
    {
      titulo: "Visit Jalisco",
      slug: "visit-jalisco",
      ordenPortada: 1,
      descripcion: "Travel campaign produced with Beautiful Destinations, filmed across Jalisco from the coast to the highlands and shot at home.",
      cliente: "Beautiful Destinations",
      categoria: "Travel",
      anio: "2026",
      tamano: "grande",
      destacado: true,
      miniatura: "https://i.vimeocdn.com/video/2176700800-1ee2efadcb1d1380d45a1cbaa4988beae76afdb2118d4e42e25d53bd19a2944b-d_1280?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1207583391", aspecto: "3840x2076", inicio: 2 },
    },
    {
      titulo: "LOMA Puerto Escondido",
      slug: "loma-puerto-escondido",
      descripcion: "Commercial film produced for LOMA, a beach club in Puerto Escondido where architecture, nature and the sea come together, from the pool and the shore to a kitchen inspired by the Oaxacan coast.",
      cliente: "LOMA Club de Playa",
      categoria: "Hospitality",
      anio: "2026",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2240583809-654b7544e0903ef1a17b290a766bea9d51482bde20e6dd428a3be904c53c99c5-d_960?region=us",
      miniaturaPagina: "assets/img/loma-arquitectura.jpg", // opcional: portada distinta solo en su página
      videoHover: "",
      video: { tipo: "vimeo", id: "1257201614", aspecto: "3240x2160" },
    },
    {
      titulo: "Cupra Formentor",
      slug: "cupra-formentor-2024",
      ordenPortada: 3,
      logoCliente: "assets/img/logos/cupra.png",
      logoEscala: 1.5,
      descripcion: "Automotive campaign produced for the CUPRA Formentor 2024, filmed in a remote desert environment to showcase performance, power, and handling beyond the asphalt.",
      posicion: "82% 50%",
      cliente: "Cupra",
      categoria: "Commercial",
      anio: "2024",
      tamano: "normal",
      destacado: true,
      miniatura: "assets/img/cupra-polvo.jpg",
      videoHover: "",
      video: { tipo: "vimeo", id: "924254132", aspecto: "3840x1634" },
    },
    {
      titulo: "Visit Puerto Vallarta",
      slug: "beautiful-destinations-visit-puerto-vallarta",
      logoCliente: "assets/img/logos/beautiful-destinations.png",
      logoEscala: 1.5,
      descripcion: "Destination campaign produced in collaboration with Beautiful Destinations and Visit Puerto Vallarta, capturing the essence of the city through cinematic storytelling.",
      cliente: "Beautiful Destinations",
      categoria: "Travel",
      anio: "2024",
      tamano: "normal",
      destacado: false,
      miniatura: "assets/img/vallarta-izq.jpg",
      videoHover: "",
      video: { tipo: "vimeo", id: "997119368", aspecto: "3840x1920" },
    },
    {
      titulo: "Grand Island",
      slug: "grandislandbymondrian",
      ordenPortada: 2,
      logoCliente: "assets/img/logos/mondrian.png",
      logoEscala: 0.72,
      descripcion: "Lifestyle film produced for Grand Island by Mondrian, capturing a day on the water and the resort experience shot from above.",
      cliente: "Mondrian",
      categoria: "Hospitality",
      anio: "2026",
      tamano: "normal",
      destacado: true,
      miniatura: "https://i.vimeocdn.com/video/2110982172-7a16e0202a31b2cedc8f7cc93eb51bf8a1acf4b84b43330a614288ecce753496-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1157343263", aspecto: "3840x1920" },
    },
    {
      titulo: "Unlocking 982",
      slug: "unlocking-982",
      logoCliente: "assets/img/logos/982.png",
      logoEscala: 0.55,
      descripcion: "Global campaign produced for 982, an exclusive members group, filmed across international locations to showcase luxury travel, lifestyle, and curated experiences.",
      cliente: "982",
      categoria: "Automotive",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2007514181-8e731991188557ff3d6c410e80001fee885e56ea280037e5619b5d79da06859b-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1077478091", aspecto: "426x214" },
    },
    {
      titulo: "Alo Yoga Retreat",
      slug: "alo-yoga-retreat",
      ordenPortada: 5,
      descripcion: "Wellness campaign produced for ALO Yoga at One&Only Mandarina, capturing an immersive retreat experience through dynamic and intimate content.",
      cliente: "One&Only Mandarina",
      categoria: "Wellness",
      anio: "2025",
      tamano: "normal",
      destacado: true,
      miniatura: "https://i.vimeocdn.com/video/2007514743-8e2cb9215b144f3867bc81d6f8e1d32a9c08cba017aef426ca9a28eafb801a8d-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1077478660", aspecto: "3840x2160" },
    },
    {
      titulo: "Jacob & Co",
      slug: "jacob-and-co-nunca-rendirse",
      descripcion: "Campaign produced for Jacob & Co's special edition 'Nunca Rendirse' timepiece, filmed across extreme natural environments to reflect resilience and endurance.",
      cliente: "Jacob & Co",
      categoria: "Commercial",
      anio: "2023",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/1765031643-e2af8148a5096f2e46dcfcf6ec1dff5de7a7072cf5fb32c7693c18ddbbf2a0b7-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "892067802", aspecto: "3840x1632" },
    },
    {
      titulo: "Tito Double P x Cashonly",
      slug: "tito-double-p-cashonly",
      descripcion: "Launch campaign produced for the collaboration between CashOnly and artist Tito Double P, introducing a limited edition collection through a high energy visual approach.",
      cliente: "Cashonly",
      categoria: "Music video",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2092677014-7c3834b56c434b7e63d9cc315d1a01f27fef51436b0f1b909711fd697b393511-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1144201735", aspecto: "3840x2160" },
    },
    {
      titulo: "MB Motos",
      slug: "mbmotosmexico",
      descripcion: "Commercial produced for MB Motos Mexico, capturing the ride, the machines, and the feeling of the open road.",
      cliente: "MB Motos México",
      categoria: "Commercial",
      anio: "2026",
      tamano: "normal",
      destacado: false,
      miniatura: "assets/img/mb-motos.jpg",
      videoHover: "",
      video: { tipo: "vimeo", id: "1164516769", aspecto: "3840x1606" },
    },
    {
      titulo: "Brand Ambassador",
      slug: "atletica-brand-ambassador",
      descripcion: "Launch campaign produced for Atletica's new golf line, featuring brand ambassador Gildinho and filmed in Cabo to introduce a fresh chapter for the brand.",
      cliente: "Atlética",
      logoCliente: "assets/img/logos/atletica.png",
      categoria: "Sports",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "assets/img/atletica.jpg",
      videoHover: "",
      video: { tipo: "vimeo", id: "1135143672", aspecto: "3840x1920" },
    },
    {
      titulo: "Let's Go Brazil",
      slug: "lets-go-brazil",
      ordenPortada: 4,
      descripcion: "Travel campaign produced with Beautiful Destinations, filmed coast to coast to capture Brazil in motion.",
      cliente: "Beautiful Destinations",
      categoria: "Travel",
      anio: "2025",
      tamano: "normal",
      destacado: true,
      miniatura: "https://i.vimeocdn.com/video/2087626357-b97063df4dbd64b285d4ff2f7e6cfa3108cece51881f237f52d1e0e99ccad8e1-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1140562321", aspecto: "3840x1600" },
    },
    {
      titulo: "Bear Grylls x AION Drone Show",
      slug: "bear-grylls-aion-drone-show",
      descripcion: "Not every production is a shoot. Some are an expedition. Seven days off the grid on Calivigny, a private island in Grenada, closing with a 1,000-drone show, the first of its kind in this part of the world.",
      cliente: "AION",
      categoria: "Drone show",
      anio: "2026",
      tamano: "normal",
      destacado: false,
      miniatura: "assets/img/bear-grylls-heli.jpg",
      videoHover: "",
      video: { tipo: "vimeo", id: "1169670961", aspecto: "3840x1920", inicio: 2 },
    },
    {
      titulo: "Lençóis Maranhenses",
      slug: "beautiful-destinations-lencois",
      descripcion: "Destination campaign produced in collaboration with Beautiful Destinations, filmed in Lencois Maranhenses to showcase iconic landscapes and adventure.",
      cliente: "Beautiful Destinations",
      categoria: "Travel",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2087621548-1733f8148ec3f287c4bfc8f90cc4865b59d44eb30d98b85d50f305502ef34181-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1140559385", aspecto: "3840x1920" },
    },
    {
      titulo: "Lamborghini 60th Anniversary",
      slug: "lamborghini-60-year-anniversary",
      descripcion: "Automotive campaign produced for Lamborghini's 60th anniversary in Mexico, documenting a landmark drive and the presentation of the Lamborghini Sterrato.",
      cliente: "Lamborghini",
      categoria: "Automotive",
      anio: "2023",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/1765025287-421c38f8c8abdc56fb121283945854de7f2dd28aa0b862c75736968452e81c88-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "892063196", aspecto: "3840x1920" },
    },
    {
      titulo: "Pequeña África",
      slug: "visit-brazil-pequena-africa",
      logoCliente: "assets/img/logos/beautiful-destinations.png",
      logoEscala: 1.5,
      descripcion: "Destination campaign produced for Visit Brazil, capturing the cultural richness and identity of Pequena Africa through cinematic visual storytelling.",
      cliente: "Visit Brazil",
      categoria: "Travel",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2080388745-bd7b627a56866df02e94b5d4b3f806e9cb8778759433df6c445d447c0063a862-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1135148329", aspecto: "3840x2160" },
    },
    {
      titulo: "Ricardo Salinas: 70 años",
      slug: "ricardo-salinas-70-anos",
      descripcion: "Event campaign produced for the celebration of Ricardo Salinas' 70th anniversary, capturing key moments and storytelling that honor his legacy and vision.",
      cliente: "Ricardo Salinas",
      categoria: "Event",
      anio: "2025",
      tamano: "normal",
      destacado: false,
      miniatura: "https://i.vimeocdn.com/video/2080383136-a4d6bf9354ae227ca2fe5f4fb104303033d6dc26b3bbc28994c7f43076506f53-d_960?region=us",
      videoHover: "",
      video: { tipo: "vimeo", id: "1135144526", aspecto: "3840x1620" },
    },
  ],

  /* ---------- NOSOTROS (about.html) ---------- */
  nosotros: {
    titulo: "Authored with intention.",
    /* Párrafo de intro del About. Puedes resaltar en beige con
       <span class="resalte">…</span> y poner negritas con <b>…</b>. */
    intro:
      '<b>Two Waves</b> is a <b>production company</b> founded in 2021 in Guadalajara, México. We create commercial content for global brands, built with <span class="resalte">clarity, intention and a distinctive creative standard</span>, from idea to final product.',
    /* Las 3 fases de trabajo que se muestran en About */
    proceso: [
      { paso: "01", titulo: "Concept & Direction", texto: "We listen, define the idea and set the creative direction with you." },
      { paso: "02", titulo: "Production", texto: "On set or on location: direction, cinematography and aerials under one roof." },
      { paso: "03", titulo: "Post & Delivery", texto: "Edit, color and sound design, down to the final master." },
    ],
  },

  /* ---------- FUNDADORES (about.html) ---------- */
  fundadores: {
    etiqueta: "",
    titulo: "Meet the founders",
    parrafos: [
      "Two Waves was founded by Rogelio and Roberto, two filmmakers from Guadalajara who grew up with the same instinct: to create, to film, and to build stories bigger than the tools they had at the time.",
      "Different paths within the industry, one aligned direction. Years of refining their craft became a way of working that values intention, clarity, and strong visual identity: a studio built by two people who never questioned whether it was possible, only how far it could go.",
    ],
    foto: "assets/img/founders.jpg",
    nombres: [
      { nombre: "Roberto Arechederra", rol: "Director / Filmmaker", usuario: "@robert.arre", instagram: "https://www.instagram.com/robert.arre/" },
      { nombre: "Rogelio Pérez", rol: "FPV Pilot / Producer", usuario: "@roger.rpgfpv", instagram: "https://www.instagram.com/roger.rpgfpv/" },
    ],
  },

  /* ---------- RESEÑAS DE CLIENTES (about.html) ----------
     Calificaciones reales de Google Maps. Para editar: cambia el texto o
     el autor, o agrega / quita objetos dentro del arreglo "items". */
  resenas: {
    etiqueta: "5.0 ★ · Google reviews",
    titulo: "What clients",
    tituloAcento: "say.",
    items: [
      {
        estrellas: 5,
        texto: "Excellent experience with Two Waves. A very professional and creative team that takes care of every detail of the process, from concept to final delivery. Highly recommended!",
        autor: "Mayra Rios Bojorquez",
      },
      {
        estrellas: 5,
        texto: "A very competent team. The project went smoothly and we were very satisfied with the results. I highly recommend them.",
        autor: "José Pablo Valencia",
      },
      {
        estrellas: 5,
        texto: "Delighted with their professionalism and excellent service, work and team.",
        autor: "Brenda Jimenez Gil",
      },
    ],
  },

  /* ---------- CONTACTO (contact.html) ---------- */
  contacto: {
    titulo: "Let's create something\nremarkable.",
    // ⚠️ Escribe aquí tu correo real de contacto:
    correo: "info@twowaves.mx",
    correoFormulario: "info@twowaves.mx", // aquí llegan los mensajes del formulario
    // Base de datos de prospectos: pega aquí la URL del Web App de Google
    // Apps Script (termina en /exec). Si lo dejas en "", solo llega por correo.
    hojaCalculo: "https://script.google.com/macros/s/AKfycbyXAKcElWQCcNp4DMMqn5rDeuxBtIxe0OpNH32Cci8SeDLMuu0ytUkBM_5jKqdbYYn9tA/exec",
    whatsapp: "523331290485", // botón flotante de WhatsApp
    whatsappMensaje: "Hola! Me gustaría cotizar un proyecto.", // mensaje prellenado al abrir el chat
    telefono: "+52 33 3129 0485",
    instagram: "https://www.instagram.com/twowaves.mx/",
    vimeo: "https://vimeo.com/twowavesfilms",
    direccion: "Guadalajara, MX",
  },
};
