/* ============================================================
   APP.JS — Motor del sitio
   ------------------------------------------------------------
   No necesitas editar este archivo para cambiar contenido:
   todo el contenido vive en contenido.js.
   ============================================================ */

(function () {
  "use strict";
  // Limpia ".html" de la barra de direcciones si alguien entra por una URL
  // con extensión (ej. bookmark viejo o /index.html). Solo cosmético, sin recarga.
  if (/\.html$/.test(location.pathname)) {
    const limpio = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") || "/";
    try { history.replaceState(null, "", limpio + location.search + location.hash); } catch (_) {}
  }
  const C = window.CONTENIDO;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Conexión lenta o ahorro de datos activado: modo ligero — imágenes en
  // lugar de videos de fondo (el reproductor completo sigue disponible al
  // hacer click en cualquier proyecto). Así el sitio vuela aún con mal WiFi.
  const conx = navigator.connection || {};
  const redLenta = !!(conx.saveData || /(^|-)2g$|^3g$/.test(conx.effectiveType || ""));

  // Imagen de respaldo/ligera de los heroes (misma para modo lento y fallos)
  function ponerPoster(contenedor, src) {
    if (!contenedor || !src || contenedor.querySelector(".hero_poster")) return;
    const img = document.createElement("img");
    img.className = "hero_poster";
    img.src = src;
    img.alt = "";
    img.decoding = "async";
    contenedor.prepend(img);
    requestAnimationFrame(() => img.classList.add("visible"));
  }

  /* ==========================================================
     1. RENDERIZADO DE CONTENIDO desde contenido.js
     ========================================================== */

  // Precarga: se mantiene hasta que el video del hero YA reproduce
  // (mínimo 2.4s, tope 5.6s). Así nunca se ve el thumbnail estático.
  const estadoHero = { listo: false, avisar: () => {} };
  const precarga = $(".precarga");
  if (precarga) {
    // En páginas con video de header (Home, About) la precarga sale
    // SIEMPRE: cubre la carga del video incluso en refresh. En las demás,
    // solo la primera visita de la sesión.
    const paginaConVideo = !!($(".hero_fondo") || $("[data-video-hero]"));
    const yaVista = !!sessionStorage.getItem("intro-vista");
    if (!paginaConVideo && yaVista) {
      precarga.remove();
    } else {
      // Si la intro ya se vio en esta sesión, mostramos una T breve (rápida)
      // TANTO en Home como en About, para que el arranque en negro nunca se
      // vea como un bug. Solo la primera visita de la sesión muestra la T
      // larga con respiración.
      const breve = yaVista;   // ya visto: T corta (Home y About)
      if (breve) precarga.classList.add("precarga--breve");
      // Tiempos: breve (T corta) < completa (T con respiración). El TOPE es
      // generoso a propósito: la T espera al video para que el hero aparezca
      // YA reproduciendo; si el video confirma antes, la T sale de inmediato.
      const MINIMO = breve ? 650 : 2400;   // tiempo mínimo en pantalla
      const COLCHON = breve ? 400 : 700;   // margen tras confirmar reproducción
      const TOPE = breve ? 6000 : 8000;    // tope duro
      let quitada = false;
      const quitar = () => {
        if (quitada) return;
        quitada = true;
        precarga.classList.add("fuera");
        sessionStorage.setItem("intro-vista", "1");
        setTimeout(() => precarga.remove(), 1500);
      };
      const inicio = performance.now();
      const intentar = () => {
        // El margen extra tras confirmar reproducción evita que el
        // poster del video se asome antes del fundido
        if (estadoHero.listo && performance.now() - inicio >= MINIMO) setTimeout(quitar, COLCHON);
      };
      estadoHero.avisar = intentar;
      setTimeout(intentar, MINIMO + 50);
      setTimeout(quitar, TOPE);
    }
  }

  // Al volver a la página (caché de retroceso del navegador) o al
  // re-enfocar la pestaña, los players de Vimeo quedan congelados:
  // se les reenvía play para que el video inicial nunca se vea trabado.
  function reanudarPlayers() {
    $$(".hero_fondo iframe, .tarjeta--grande .tarjeta_visual iframe, .video-hero iframe").forEach((f) => {
      if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ method: "play" }), "*");
    });
    $$(".hero_fondo video").forEach((v) => v.play().catch(() => {}));
  }
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    reanudarPlayers();
    // La página vuelve del caché de retroceso: si quedó congelada a media
    // interacción (precarga visible, reproductor abierto, scroll bloqueado),
    // se restaura a un estado usable.
    const pre = document.querySelector(".precarga");
    if (pre) pre.remove();
    const dlgVideo = document.querySelector(".modal-video");
    if (dlgVideo && dlgVideo.open) {
      const marcoV = document.querySelector(".modal-video_marco");
      if (marcoV) marcoV.innerHTML = "";
      dlgVideo.close();
    }
    document.body.style.overflow = "";
    if (window.lenis) window.lenis.start();
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") reanudarPlayers();
  });

  // Algunos navegadores bloquean TODO autoplay (Ahorro de energía de Chrome
  // con poca batería, Modo de bajo consumo en iPhone, extensiones). El primer
  // gesto del visitante levanta ese bloqueo: reintentamos play en los heroes
  // para que el video entre con su fundido sobre la imagen de respaldo.
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach((evn) => {
    window.addEventListener(evn, () => {
      $$("[data-hero-fondo] iframe, .video-hero_fondo iframe").forEach((f) => {
        if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ method: "play" }), "*");
      });
      $$("[data-hero-fondo] video").forEach((v) => v.play().catch(() => {}));
    }, { once: true, passive: true });
  });

  // Los videos de fondo (hero) se pausan al salir de pantalla y se reanudan
  // al volver: menos trabajo de GPU/decodificación = scroll más fluido.
  function observarHero(contenedor, iframe) {
    if (!("IntersectionObserver" in window)) return;
    iframe.dataset.enVista = "1";
    new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        iframe.dataset.enVista = en.isIntersecting ? "1" : "0";
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage(
            JSON.stringify({ method: en.isIntersecting ? "play" : "pause" }), "*"
          );
        }
      });
    }, { rootMargin: "120px" }).observe(contenedor);
  }

  // Marca (logo, título de pestaña, pie)
  $$("[data-marca]").forEach((el) => (el.textContent = C.marca.nombre));
  document.title = document.title.replace("{{marca}}", C.marca.nombre);

  // Textos sueltos: <span data-texto="portada.subtitulo"></span>
  $$("[data-texto]").forEach((el) => {
    const valor = el.dataset.texto.split(".").reduce((o, k) => (o ? o[k] : ""), C);
    if (valor) {
      // Un salto de línea (\n) en contenido.js parte el texto en dos líneas
      if (typeof valor === "string" && valor.includes("\n")) {
        el.innerHTML = valor
          .split("\n")
          .map((t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))
          .join("<br>");
      } else {
        el.textContent = valor;
      }
    }
  });

  // Texto con formato: permite <b> y <span class="resalte"> desde contenido.js
  // <p data-html="nosotros.intro"></p>
  $$("[data-html]").forEach((el) => {
    const valor = el.dataset.html.split(".").reduce((o, k) => (o ? o[k] : ""), C);
    if (typeof valor === "string" && valor) el.innerHTML = valor;
  });

  // Año dinámico
  $$("[data-anio]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Widget de WhatsApp: visible solo si hay número en contenido.js.
  // Aparece tras 60 s acumulados de navegación (cuenta entre páginas,
  // solo mientras la pestaña está visible) con mensaje prellenado.
  $$("[data-whatsapp]").forEach((el) => {
    const num = (C.contacto.whatsapp || "").replace(/[^\d]/g, "");
    if (!num) { el.style.display = "none"; return; }
    const msj = C.contacto.whatsappMensaje || "";
    el.href = "https://wa.me/" + num + (msj ? "?text=" + encodeURIComponent(msj) : "");

    const ESPERA = 60; // segundos de navegación antes de mostrarlo
    const CLAVE = "tw_nav_segundos";
    let acumulado = parseInt(sessionStorage.getItem(CLAVE) || "0", 10);
    if (acumulado >= ESPERA) { el.classList.add("whatsapp--visible"); return; }
    const reloj = setInterval(() => {
      if (document.hidden) return;
      acumulado += 1;
      sessionStorage.setItem(CLAVE, String(acumulado));
      if (acumulado >= ESPERA) {
        clearInterval(reloj);
        el.classList.add("whatsapp--visible");
      }
    }, 1000);
  });

  // Enlaces simples a WhatsApp (sin el temporizador del botón flotante)
  $$("[data-whatsapp-enlace]").forEach((el) => {
    const num = (C.contacto.whatsapp || "").replace(/[^\d]/g, "");
    if (!num) { el.style.display = "none"; return; }
    const msj = C.contacto.whatsappMensaje || "";
    el.href = "https://wa.me/" + num + (msj ? "?text=" + encodeURIComponent(msj) : "");
  });

  // Teléfono de contacto: visible solo si está definido en contenido.js
  $$("[data-telefono]").forEach((el) => {
    const tel = (C.contacto.telefono || "").trim();
    if (tel) {
      // Si el enlace trae icono, el número va en su span interno
      (el.querySelector("[data-telefono-texto]") || el).textContent = tel;
      el.href = "tel:" + tel.replace(/[^+\d]/g, "");
    } else {
      el.style.display = "none";
    }
  });

  // Correo (mailto) y redes sociales
  $$("[data-correo]").forEach((el) => (el.href = "mailto:" + C.contacto.correo));
  $$("[data-red]").forEach((el) => {
    const url = C.contacto[el.dataset.red];
    if (url) el.href = url;
    else el.style.display = "none";
  });

  // Proceso de trabajo (About): 3 fases desde contenido.js
  const contProceso = $("[data-proceso]");
  if (contProceso && C.nosotros.proceso) {
    contProceso.innerHTML = C.nosotros.proceso
      .map(
        (f) =>
          '<div class="proceso_fase" data-revelar>' +
          '<h3 class="proceso_titulo">' + f.titulo + "</h3>" +
          '<p class="proceso_texto">' + f.texto + "</p></div>"
      )
      .join("");
  }

  // Fundadores (About): foto + texto desde contenido.js
  const contFundadores = $("[data-fundadores]");
  if (contFundadores && C.fundadores) {
    const f = C.fundadores;
    const nombres = (f.nombres || [])
      .map(
        (n) =>
          '<a class="fundadores_nombre"' +
          (n.instagram ? ' href="' + n.instagram + '" target="_blank" rel="noopener"' : "") +
          '><span class="fundadores_nombre_txt">' + n.nombre +
          '</span><span class="etiqueta">' + n.rol + "</span>" +
          (n.usuario ? '<span class="fundadores_ig">' + n.usuario + ' ↗</span>' : "") +
          "</a>"
      )
      .join("");
    const parrafosF = (f.parrafos || (f.texto ? [f.texto] : []))
      .map((p) => '<p class="parrafo" data-revelar>' + p + "</p>")
      .join("");
    contFundadores.innerHTML =
      '<figure class="fundadores_foto" data-revelar><img src="' + f.foto +
      '" alt="' + (f.etiqueta || "Founders") + '" loading="lazy" decoding="async"></figure>' +
      '<div class="fundadores_texto">' +
      (f.etiqueta ? '<span class="etiqueta" data-revelar>' + f.etiqueta + "</span>" : "") +
      '<h2 class="titulo-seccion" data-revelar>' + f.titulo + "</h2>" +
      parrafosF +
      (nombres ? '<div class="fundadores_nombres" data-revelar>' + nombres + "</div>" : "") +
      "</div>";
  }

  // Reseñas de clientes (About): calificaciones reales de Google
  const contResenas = $("[data-resenas]");
  if (contResenas && C.resenas) {
    const r = C.resenas;
    const tarjetas = (r.items || [])
      .map(
        (it) =>
          '<div class="resena">' +
          '<span class="resena_estrellas" aria-hidden="true">' +
          "★".repeat(it.estrellas || 5) +
          "</span>" +
          '<p class="resena_texto">' + it.texto + "</p>" +
          '<span class="resena_autor">' + it.autor + "</span>" +
          "</div>"
      )
      .join("");
    contResenas.innerHTML =
      '<div class="resenas_encabezado">' +
      (r.etiqueta ? '<span class="etiqueta" data-revelar>' + r.etiqueta + "</span>" : "") +
      '<h2 class="titulo-seccion" data-revelar>' + r.titulo +
      (r.tituloAcento ? ' <span class="acento-serif">' + r.tituloAcento + "</span>" : "") +
      "</h2></div>" +
      '<div class="resenas_grid">' + tarjetas + "</div>";
  }

  // Headers secundarios con video de fondo (ej. About con Grand Island):
  // <section data-video-hero="ID|WxH|inicio"> — en play desde que entras
  $$("[data-video-hero]").forEach((sec) => {
    const [id, aspecto, inicioStr] = sec.dataset.videoHero.split("|");
    if (reducirMovimiento || !window.matchMedia("(min-width: 700px)").matches || redLenta) {
      // Sin video (móvil / movimiento reducido / red lenta): imagen fija del
      // mismo proyecto y la precarga no espera
      estadoHero.listo = true; estadoHero.avisar();
      const pLigero = (C.proyectos || []).find((pp) => pp.video && String(pp.video.id) === String(id));
      if (pLigero) ponerPoster($(".video-hero_fondo", sec), pLigero.miniatura);
      return;
    }
    const inicio = parseFloat(inicioStr) || 1;
    const [aw, ah] = (aspecto || "16x9").split(/[x:]/).map(Number);
    const ar = aw && ah ? aw / ah : 16 / 9;
    const iframe = document.createElement("iframe");
    iframe.src =
      "https://player.vimeo.com/video/" + id +
      "?background=1&autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&dnt=1" +
      "#t=" + inicio + "s";
    iframe.allow = "autoplay";
    iframe.tabIndex = -1;
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText =
      "position:absolute;top:50%;left:50%;" +
      "transform:translate(-50%,-50%) scale(1.06);" +
      "aspect-ratio:" + ar + ";min-width:101%;min-height:101%;" +
      "width:auto;height:auto;border:0;pointer-events:none;" +
      "opacity:0;transition:opacity 0.8s ease;";
    // Tras el fundido se quita la transition (repintados más baratos al scrollear)
    let reveladoVH = false;
    const revelarVH = () => {
      if (reveladoVH) return;
      reveladoVH = true;
      iframe.style.opacity = "1";
      setTimeout(() => { iframe.style.transition = "none"; }, 900);
    };
    const fondoVH = $(".video-hero_fondo", sec);
    // Respaldo visual: la miniatura del proyecto dueño de este video
    const proyectoVH = (C.proyectos || []).find((pp) => pp.video && String(pp.video.id) === String(id));
    const mostrarPosterVH = () => {
      if (!reveladoVH && proyectoVH) ponerPoster(fondoVH, proyectoVH.miniatura);
    };
    const alMsj = (ev) => {
      if (ev.source !== iframe.contentWindow) return;
      let d; try { d = JSON.parse(ev.data); } catch (_) { return; }
      if (d.event === "playProgress" || d.event === "timeupdate") {
        revelarVH();
        estadoHero.listo = true; estadoHero.avisar();
        window.removeEventListener("message", alMsj);
      }
    };
    window.addEventListener("message", alMsj);
    iframe.addEventListener("load", () => {
      iframe.contentWindow.postMessage(JSON.stringify({ method: "addEventListener", value: "playProgress" }), "*");
      // Si en 3.5s no confirma reproducción, entra el respaldo
      setTimeout(() => {
        mostrarPosterVH();
        estadoHero.listo = true; estadoHero.avisar();
      }, 3500);
    });
    fondoVH.appendChild(iframe);
    observarHero(sec, iframe);
    setTimeout(() => {
      mostrarPosterVH();
      estadoHero.listo = true; estadoHero.avisar();
    }, 5200);
  });

  // Formulario de contacto: en Netlify el POST llega solo; en local o en
  // otro hosting, abre el correo del visitante ya prellenado (mailto).
  const formulario = $("[data-formulario]");
  const modalGracias = $(".modal-gracias");
  function mostrarGracias() {
    if (!modalGracias) return;
    modalGracias.showModal();
    if (window.lenis) window.lenis.stop();
  }
  if (modalGracias) {
    const cerrar = () => {
      modalGracias.close();
      if (window.lenis) window.lenis.start();
    };
    modalGracias.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });
    modalGracias.addEventListener("click", (e) => {
      if (e.target === modalGracias || e.target.closest("[data-cerrar-gracias]")) cerrar();
    });
  }
  // Selector de lada con banderas + campo de teléfono solo numérico
  const selectLada = $("[data-lada]");
  if (selectLada) {
    const paises = [
      ["🇲🇽 México", "+52"], ["🇺🇸 United States", "+1"], ["🇨🇦 Canada", "+1"],
      ["🇦🇷 Argentina", "+54"], ["🇧🇴 Bolivia", "+591"], ["🇧🇷 Brasil", "+55"],
      ["🇨🇱 Chile", "+56"], ["🇨🇴 Colombia", "+57"], ["🇨🇷 Costa Rica", "+506"],
      ["🇨🇺 Cuba", "+53"], ["🇩🇴 Rep. Dominicana", "+1809"], ["🇪🇨 Ecuador", "+593"],
      ["🇸🇻 El Salvador", "+503"], ["🇬🇹 Guatemala", "+502"], ["🇭🇳 Honduras", "+504"],
      ["🇳🇮 Nicaragua", "+505"], ["🇵🇦 Panamá", "+507"], ["🇵🇾 Paraguay", "+595"],
      ["🇵🇪 Perú", "+51"], ["🇵🇷 Puerto Rico", "+1787"], ["🇺🇾 Uruguay", "+598"],
      ["🇻🇪 Venezuela", "+58"], ["🇪🇸 España", "+34"], ["🇬🇧 United Kingdom", "+44"],
      ["🇫🇷 France", "+33"], ["🇩🇪 Germany", "+49"], ["🇮🇹 Italy", "+39"],
      ["🇵🇹 Portugal", "+351"], ["🇳🇱 Netherlands", "+31"], ["🇨🇭 Switzerland", "+41"],
      ["🇸🇪 Sweden", "+46"], ["🇦🇺 Australia", "+61"], ["🇳🇿 New Zealand", "+64"],
      ["🇯🇵 Japan", "+81"], ["🇰🇷 South Korea", "+82"], ["🇨🇳 China", "+86"],
      ["🇮🇳 India", "+91"], ["🇦🇪 U.A.E.", "+971"], ["🇸🇦 Saudi Arabia", "+966"],
      ["🇿🇦 South Africa", "+27"],
    ];
    selectLada.innerHTML = paises
      .map(([nombre, lada]) => {
        const bandera = nombre.split(" ")[0];
        return '<option value="' + lada + '" data-bandera="' + bandera + '">' + nombre + " (" + lada + ")</option>";
      })
      .join("");
    selectLada.value = "+52"; // México por defecto
    // Cerrado muestra solo bandera + lada (visor); la lista completa al abrir
    const visor = selectLada.closest(".telefono_lada_caja").querySelector(".telefono_lada_visor");
    const pintarVisor = () => {
      const op = selectLada.selectedOptions[0];
      visor.textContent = op.dataset.bandera + " " + op.value + " ▾";
    };
    selectLada.addEventListener("change", pintarVisor);
    pintarVisor();
  }
  $$("[data-solo-numeros]").forEach((campo) => {
    campo.addEventListener("input", () => {
      const limpio = campo.value.replace(/\D/g, "");
      if (campo.value !== limpio) campo.value = limpio;
    });
  });

  if (formulario) {
    // Los mensajes llegan directo al correo (contacto.correoFormulario)
    // vía FormSubmit, con formato de tabla. El visitante nunca sale del sitio.
    formulario.addEventListener("submit", async (e) => {
      e.preventDefault();
      const boton = formulario.querySelector("[type=submit]");
      if (boton.disabled) return; // ya hay un envío en curso (doble Enter)
      if (!formulario.reportValidity()) return;
      const botonHTML = boton.innerHTML;
      const d = new FormData(formulario);
      const destino = C.contacto.correoFormulario || C.contacto.correo;
      const telCompleto = ((d.get("lada") || "") + " " + d.get("telefono")).trim();
      boton.disabled = true;
      boton.textContent = "Sending…";

      // Backend único: Apps Script (Google Sheet + correo de aviso a info@).
      // Confiable (infra de Google, sin depender de FormSubmit). El doPost
      // guarda la fila Y manda la notificación de cada lead. no-cors: no
      // leemos la respuesta, pero el POST llega y se procesa.
      if (C.contacto.hojaCalculo) {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 10000);
          await fetch(C.contacto.hojaCalculo, {
            method: "POST",
            mode: "no-cors",
            signal: ctrl.signal,
            body: new URLSearchParams({
              nombre: d.get("nombre") || "",
              correo: d.get("correo") || "",
              telefono: telCompleto,
              mensaje: d.get("mensaje") || "",
            }),
          });
          clearTimeout(t);
        } catch (_) {
          /* red lenta/caída: el POST pudo haber llegado igual; seguimos */
        }
      } else {
        // Sin hoja configurada: respaldo abriendo el correo del visitante
        const cuerpo =
          "Name: " + d.get("nombre") +
          "\nEmail: " + d.get("correo") +
          "\nPhone: " + telCompleto +
          "\n\n" + d.get("mensaje");
        location.href =
          "mailto:" + destino +
          "?subject=" + encodeURIComponent("Project inquiry — " + d.get("nombre")) +
          "&body=" + encodeURIComponent(cuerpo);
      }
      formulario.reset();
      mostrarGracias();
      boton.disabled = false;
      boton.innerHTML = botonHTML;
    });

    // ── Navegación multi-paso (una pregunta a la vez, estilo Typeform) ──
    // Solo controla mostrar/ocultar pasos y validar; el envío lo maneja el
    // handler de submit de arriba (correo + Google Sheet + modal de gracias).
    const pasos = $$("[data-paso]", formulario);
    if (pasos.length) {
      const fill = $(".flujo-fill", formulario);
      let actual = 0;
      const mostrar = (i) => {
        actual = Math.max(0, Math.min(i, pasos.length - 1));
        pasos.forEach((p, n) => p.classList.toggle("activa", n === actual));
        if (fill) fill.style.width = ((actual + 1) / pasos.length) * 100 + "%";
        const campo = pasos[actual].querySelector("input, textarea, select");
        if (campo) setTimeout(() => { try { campo.focus({ preventScroll: true }); } catch (_) {} }, 90);
      };
      const pasoValido = (i) => {
        for (const c of pasos[i].querySelectorAll("input, textarea, select")) {
          if (!c.checkValidity()) { c.reportValidity(); c.classList.add("invalido"); return false; }
          c.classList.remove("invalido");
        }
        return true;
      };
      const siguiente = () => { if (pasoValido(actual) && actual < pasos.length - 1) mostrar(actual + 1); };
      const atras = () => { if (actual > 0) mostrar(actual - 1); };
      $$("[data-siguiente]", formulario).forEach((b) => b.addEventListener("click", siguiente));
      $$("[data-atras]", formulario).forEach((b) => b.addEventListener("click", atras));
      formulario.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.target.tagName === "TEXTAREA") return;
        e.preventDefault();
        if (actual === pasos.length - 1) formulario.requestSubmit();
        else siguiente();
      });
      // Tras enviar (form.reset), regresa al primer paso
      formulario.addEventListener("reset", () => setTimeout(() => mostrar(0), 0));
      mostrar(0);
    }
  }

  // Video propio del hero (el <video> ya viene en index.html, bajando).
  // Regla: solo se muestra cuando puede correr sin trabarse. Si la conexión
  // no le sigue el paso, cambia solo a una versión más ligera.
  function iniciarHeroNativo(contenedor) {
    const vid = contenedor.querySelector("video");
    const listo = () => { estadoHero.listo = true; estadoHero.avisar(); };
    const poster = () => ponerPoster(contenedor, C.portada.imagenFondo);
    if (!vid) { poster(); listo(); return; }
    const NIVELES = ["2048", "1366", "854"];
    let nivel = Math.max(0, NIVELES.findIndex((n) => vid.src.includes("hero-" + n)));
    const nacio = performance.now();
    let visible = false, enVista = true, desde = nacio, inicioTramo = 0, espera = 0;

    const reproducir = () => { if (enVista && !document.hidden) vid.play().catch(bloqueado); };
    // El navegador no permite autoplay (ahorro de batería): imagen fija y,
    // con el primer gesto del visitante, entra el video
    function bloqueado(e) {
      if (!e || e.name !== "NotAllowedError") return;
      poster(); listo();
    }
    // Segundos ya descargados por delante del punto actual
    const adelanto = () => {
      const b = vid.buffered, t = vid.currentTime;
      for (let i = 0; i < b.length; i++) if (b.start(i) <= t + 0.2 && b.end(i) > t) return b.end(i) - t;
      return 0;
    };
    const completo = () => vid.duration && vid.currentTime + adelanto() >= vid.duration - 0.3;

    const mostrar = () => {
      if (visible) return;
      visible = true;
      vid.classList.add("visible");
      listo();
    };
    const revisar = () => {
      if (visible || vid.paused || !vid.currentTime) return;
      // Con el tiempo se pide menos reserva: la T no debe quedarse esperando
      const reserva = performance.now() - nacio > 2500 ? 1 : 2.5;
      if (adelanto() >= reserva || completo()) mostrar();
    };

    // Baja un nivel sin que se note: congela el último cuadro encima
    // mientras la versión ligera arranca en el mismo segundo
    function bajarNivel() {
      if (nivel >= NIVELES.length - 1 || completo()) return;
      nivel++;
      const t = vid.currentTime;
      let cuadro = null;
      if (visible && vid.videoWidth) {
        cuadro = document.createElement("canvas");
        cuadro.width = vid.videoWidth; cuadro.height = vid.videoHeight;
        cuadro.className = "hero_cuadro";
        cuadro.getContext("2d").drawImage(vid, 0, 0);
        vid.after(cuadro);
      }
      desde = performance.now(); inicioTramo = visible ? t : 0;
      vid.src = "assets/videos/hero-" + NIVELES[nivel] + ".mp4";
      if (visible) vid.addEventListener("loadedmetadata", () => { vid.currentTime = t; }, { once: true });
      if (cuadro) vid.addEventListener("playing", () => setTimeout(() => cuadro.remove(), 120), { once: true });
      reproducir();
    }

    ["playing", "progress", "timeupdate", "canplaythrough"].forEach((e) => vid.addEventListener(e, revisar));
    vid.addEventListener("waiting", () => {
      clearTimeout(espera);
      if (visible) espera = setTimeout(() => { if (vid.readyState < 3) bajarNivel(); }, 350);
    });
    vid.addEventListener("playing", () => clearTimeout(espera));
    vid.addEventListener("error", () => { poster(); listo(); });

    // Mide la conexión real: si baja más lento de lo que se reproduce, no
    // espera a que se trabe. NETWORK_LOADING = el navegador sigue bajando.
    let revisiones = 0;
    const medidor = setInterval(() => {
      if (completo() || ++revisiones > 20) return clearInterval(medidor);
      const seg = (performance.now() - desde) / 1000;
      if (seg < (visible ? 1.8 : 1.2) || document.hidden || vid.networkState !== 2) return;
      const bajado = vid.currentTime + adelanto() - inicioTramo;
      if (bajado / seg < 1.15 && adelanto() < 5) bajarNivel();
    }, 400);

    // Último recurso: nunca dejar el hero en negro
    setTimeout(() => {
      if (visible) return;
      if (!vid.paused && vid.currentTime > 0) mostrar();
      else { poster(); listo(); }
    }, 4500);

    ["pointerdown", "touchstart", "keydown", "wheel", "scroll"].forEach((e) =>
      window.addEventListener(e, () => { if (vid.paused) reproducir(); }, { passive: true }));
    document.addEventListener("visibilitychange", reproducir);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        enVista = en.isIntersecting;
        if (enVista) reproducir(); else vid.pause();
      }, { rootMargin: "120px" }).observe(contenedor);
    }
    reproducir();
    revisar();
  }

  // Hero de portada: NUNCA se muestra poster/thumbnail. El fondo queda en
  // negro y el video entra con un fundido suave cuando ya está reproduciendo
  // (también en celular).
  const heroFondo = $("[data-hero-fondo]");
  if (heroFondo) {
    const fondo = C.portada.videoFondo;
    // El video principal SIEMPRE se intenta (en red floja va la versión
    // ligera). Solo se salta si el visitante activó "ahorro de datos" o
    // pidió movimiento reducido.
    const sinVideoHero = !fondo || reducirMovimiento || conx.saveData === true;
    if (sinVideoHero) {
      estadoHero.listo = true;
      estadoHero.avisar();
      if (fondo) ponerPoster(heroFondo, C.portada.imagenFondo);
    }
    if (!sinVideoHero) {
      // Se inyecta DE INMEDIATO para que cargue durante la precarga
      const inyectarVideo = () => {
        if (typeof fondo === "object" && fondo.tipo === "vimeo") {
          // Player de Vimeo en modo fondo: autoplay silencioso, loop, sin controles
          const [w, h] = (fondo.aspecto || "16x9").split(/[x:]/).map(Number);
          const ar = w && h ? w / h : 16 / 9;
          const iframe = document.createElement("iframe");
          iframe.src =
            "https://player.vimeo.com/video/" + fondo.id +
            "?background=1&autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&dnt=1";
          iframe.allow = "autoplay; fullscreen";
          iframe.title = "";
          iframe.setAttribute("aria-hidden", "true");
          iframe.tabIndex = -1;
          // Recorte tipo "cover": el iframe siempre sobra por un lado
          iframe.style.cssText =
            "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);" +
            "width:max(100vw, calc(100svh * " + ar + "));" +
            "height:max(100svh, calc(100vw / " + ar + "));" +
            "border:0;pointer-events:none;opacity:0;filter:blur(14px);" +
            "transition:opacity 1.2s ease, filter 1.2s ease;";
          // Aparece (y libera la precarga) cuando YA está reproduciendo.
          // Al terminar el fundido se QUITAN filter y transition: un filtro
          // permanente sobre un iframe de pantalla completa encarece cada
          // repintado y hace que el scroll se trabe.
          let reveladoHero = false;
          const revelarHero = () => {
            if (reveladoHero) return;
            reveladoHero = true;
            iframe.style.opacity = "1";
            iframe.style.filter = "blur(0)";
            setTimeout(() => {
              iframe.style.filter = "none";
              iframe.style.transition = "none";
            }, 1400);
          };
          // Red de seguridad: si el video NO confirma reproducción (Vimeo
          // caído, embed bloqueado, red lenta), entra la imagen de respaldo
          // con el mismo fundido. El hero nunca se queda en negro. Si el
          // video llega después, se revela encima y la tapa.
          const mostrarPoster = () => {
            if (!reveladoHero) ponerPoster(heroFondo, C.portada.imagenFondo);
          };
          const alMensajeHero = (ev) => {
            if (ev.source !== iframe.contentWindow) return;
            let dd; try { dd = JSON.parse(ev.data); } catch (_) { return; }
            if (dd.event === "playProgress" || dd.event === "timeupdate") {
              revelarHero();
              estadoHero.listo = true;
              estadoHero.avisar();
              window.removeEventListener("message", alMensajeHero);
            }
          };
          window.addEventListener("message", alMensajeHero);
          iframe.addEventListener("load", () => {
            iframe.contentWindow.postMessage(JSON.stringify({ method: "addEventListener", value: "playProgress" }), "*");
            // Si en 4s no confirma reproducción, muestra el respaldo
            setTimeout(() => {
              mostrarPoster();
              estadoHero.listo = true;
              estadoHero.avisar();
            }, 4000);
          });
          heroFondo.append(iframe);
          observarHero(heroFondo, iframe);
          // Respaldo del respaldo: aunque el iframe nunca dispare "load"
          setTimeout(() => {
            mostrarPoster();
            estadoHero.listo = true;
            estadoHero.avisar();
          }, 5200);
        } else if (fondo.tipo === "archivo") {
          iniciarHeroNativo(heroFondo);
        }
      };
      inyectarVideo(); // sin esperar 'load': carga durante la precarga
      // Al volver desde otra página (bfcache) el player queda congelado y
      // el "play" no siempre lo revive: se reconstruye desde cero.
      window.addEventListener("pageshow", (e) => {
        if (e.persisted) {
          const vimeo = heroFondo.querySelector("iframe");
          if (vimeo) { vimeo.remove(); inyectarVideo(); } // el video propio lo revive reanudarPlayers
        }
      });
    }
  }

  // Título del hero (3 líneas configurables)
  const heroTitulo = $("[data-hero-titulo]");
  if (heroTitulo) {
    const lineas = [
      [C.portada.tituloLinea1, ""],
      [C.portada.tituloAcento, "acento-serif"],
      [C.portada.tituloLinea2, ""],
    ].filter(([t]) => t); // ignora líneas vacías
    heroTitulo.innerHTML = lineas
      .map(([t, cls]) => '<span class="hero_linea"><span class="' + cls + '">' + t + "</span></span>")
      .join("");
  }

  // Banda de clientes: grid de logos blancos (como la referencia).
  // Solo aparecen los clientes con archivo de logo; si ninguno lo
  // tiene todavía, se muestran los nombres en texto como respaldo.
  const contClientes = $("[data-clientes]");
  if (contClientes) {
    const lista = C.clientes.map((c) => (typeof c === "string" ? { nombre: c, logo: "" } : c));
    const conLogo = lista.filter((c) => c.logo);
    let items, claseExtra;
    if (conLogo.length) {
      // Slider horizontal de logos: se desliza continuo de derecha a izquierda
      claseExtra = " marquesina--logos";
      // Carga inmediata (no lazy): dentro de una pista animada el
      // navegador nunca dispara la carga diferida.
      items = conLogo
        .map(
          (c) =>
            '<img class="marquesina_logo" src="' + c.logo + '" alt="' + c.nombre +
            '" data-escala="' + (c.escala || 1) + '" onerror="this.remove()">'
        )
        .join("");
    } else {
      claseExtra = "";
      items = lista
        .map((c) => '<span class="marquesina_item">' + c.nombre + "</span>")
        .join("");
    }
    // Pista duplicada para que el loop sea continuo y sin saltos
    contClientes.innerHTML =
      '<div class="marquesina' + claseExtra + '"><div class="marquesina_pista">' + items + "</div>" +
      '<div class="marquesina_pista" aria-hidden="true">' + items + "</div></div>";
    // Normalización óptica: iguala el "peso visual" de cada logo según
    // sus píxeles reales (los anchos tipo wordmark bajan de altura, los
    // cuadrados suben), no según el tamaño del PNG.
    $$(".marquesina_logo", contClientes).forEach((img) => {
      const ajustar = () => {
        const ar = img.naturalWidth / img.naturalHeight || 1.9;
        // factor óptico según proporción + escala manual del cliente
        const factor =
          Math.min(1.5, Math.max(0.42, Math.sqrt(1.9 / ar))) *
          (parseFloat(img.dataset.escala) || 1);
        img.style.height = "calc(clamp(2.7rem, 4.4vw, 4rem) * " + factor.toFixed(3) + ")";
      };
      if (img.complete && img.naturalWidth) ajustar();
      else img.addEventListener("load", ajustar, { once: true });
    });

    // Optimización: el slider solo se anima cuando está en pantalla
    if ("IntersectionObserver" in window) {
      const pistas = $$(".marquesina_pista", contClientes);
      new IntersectionObserver(
        (entradas) =>
          entradas.forEach((e) =>
            pistas.forEach((p) => (p.style.animationPlayState = e.isIntersecting ? "running" : "paused"))
          ),
        { rootMargin: "50px" }
      ).observe(contClientes);
    }
  }

  // En Work las tarjetas son muy anchas: las miniaturas de Vimeo se piden
  // en el tamaño que necesita cada pantalla (en red lenta, la de siempre)
  function tamanosVimeo(p) {
    if (redLenta || !/vimeocdn\.com.*-d_\d+/.test(p.miniatura)) return "";
    return ' sizes="(max-width: 640px) 100vw, 50vw" srcset="' +
      [640, 960, 1280, 1600, 1920]
        .map((w) => p.miniatura.replace(/-d_\d+/, "-d_" + w) + " " + w + "w").join(", ") + '"';
  }

  // Grid de proyectos (data-grid="todos" | "destacados")
  function crearTarjeta(p, i, uniforme) {
    // Enlace real (no botón): Google sigue el href a la página del proyecto
    // (SEO); para el visitante el click abre el reproductor como siempre.
    const btn = document.createElement("a");
    btn.href = p.slug ? "/" + p.slug : "#";
    btn.className = "tarjeta" + (p.tamano === "grande" && !uniforme ? " tarjeta--grande" : "") + (p.videoHover ? " con-video" : "");
    btn.dataset.proyecto = i;
    btn.dataset.revelar = "";
    btn.setAttribute("aria-label", "Watch: " + p.titulo + " — " + p.cliente);
    btn.innerHTML =
      '<div class="tarjeta_visual">' +
      // La primera tarjeta (grande) carga con prioridad; el resto en diferido
      '<img src="' + p.miniatura + '" alt="' + p.titulo + '" decoding="async" ' +
      (p.tamano === "grande" ? 'fetchpriority="high"' : 'loading="lazy"') +
      (p.posicion ? ' style="object-position:' + p.posicion + '"' : "") +
      (uniforme ? tamanosVimeo(p) : "") +
      ' onerror="this.onerror=null;this.srcset=\'\';this.src=\'assets/img/placeholder.svg\'">' +
      (p.videoHover
        ? '<video muted loop playsinline preload="none" src="' + p.videoHover + '"></video>'
        : "") +
      '<span class="tarjeta_velo"></span>' +
      (p.logoCliente
        ? '<img class="tarjeta_logo" src="' + p.logoCliente + '" alt="" loading="lazy"' +
          (p.logoEscala ? ' style="height:calc(clamp(2.8rem, 5vw, 4.4rem) * ' + p.logoEscala + ')"' : "") + ">"
        : "") +
      "</div>" +
      '<div class="tarjeta_info">' +
      '<span class="tarjeta_titulo">' + p.titulo + "</span>" +
      '<span class="tarjeta_meta">' +
      '<span class="etiqueta">' + p.cliente + "</span>" +
      "</span></div>";
    return btn;
  }

  $$("[data-grid]").forEach((grid) => {
    const uniforme = grid.dataset.grid === "todos"; // Work: todos iguales
    const lista =
      grid.dataset.grid === "destacados"
        ? C.proyectos.filter((p) => p.destacado)
            .sort((x, y) => (x.ordenPortada || 99) - (y.ordenPortada || 99))
        : C.proyectos;
    lista.forEach((p) => grid.appendChild(crearTarjeta(p, C.proyectos.indexOf(p), uniforme)));
  });

  /* ==========================================================
     2. HOVER DE TARJETAS: reproduce el video de preview
     (patrón: crossfade imagen→video en mouseenter)
     ========================================================== */
  // Crea el player de Vimeo de una tarjeta (aparece hasta que el video
  // realmente reproduce, para que nunca se vea el arranque negro)
  function montarPlayer(tarjeta, p) {
    const inicio = (p.video && p.video.inicio) || 1; // salta el primer segundo
    const iframe = document.createElement("iframe");
    iframe.src =
      "https://player.vimeo.com/video/" + p.video.id +
      "?background=1&autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&dnt=1" +
      (inicio ? "#t=" + inicio + "s" : "");
    iframe.allow = "autoplay";
    iframe.tabIndex = -1;
    iframe.setAttribute("aria-hidden", "true");
    const [aw, ah] = (p.video.aspecto || "16x9").split(/[x:]/).map(Number);
    const ar = aw && ah ? aw / ah : 16 / 9;
    iframe.style.cssText =
      "position:absolute;top:50%;left:50%;" +
      "transform:translate(-50%,-50%) scale(1.06);" +
      "aspect-ratio:" + ar + ";min-width:101%;min-height:101%;" +
      "width:auto;height:auto;border:0;pointer-events:none;";
    const alMensaje = (ev) => {
      if (ev.source !== iframe.contentWindow) return;
      let d; try { d = JSON.parse(ev.data); } catch (_) { return; }
      if (d.event === "playProgress" || d.event === "timeupdate") {
        iframe.classList.add("cargado");
        // Tarjeta chica sin hover (el mouse ya se fue cuando el player quedó
        // listo): se pausa para que no siga reproduciendo de fondo.
        if (!tarjeta.classList.contains("tarjeta--grande") && !tarjeta.classList.contains("hover-activo")) {
          iframe.contentWindow.postMessage(JSON.stringify({ method: "pause" }), "*");
          return;
        }
        // Con "inicio" definido, cada vuelta del loop salta el arranque
        // negro; sin él, el listener ya no hace falta.
        const seg = d.data && d.data.seconds;
        if (inicio && typeof seg === "number" && seg < inicio - 0.4) {
          iframe.contentWindow.postMessage(JSON.stringify({ method: "setCurrentTime", value: inicio }), "*");
        } else if (!inicio) {
          window.removeEventListener("message", alMensaje);
        }
      }
    };
    window.addEventListener("message", alMensaje);
    iframe.addEventListener("load", () => {
      iframe.contentWindow.postMessage(JSON.stringify({ method: "addEventListener", value: "playProgress" }), "*");
      setTimeout(() => {
        if (document.visibilityState === "visible") iframe.classList.add("cargado");
      }, 2800);
    });
    $(".tarjeta_visual", tarjeta).appendChild(iframe);
    return iframe;
  }

  $$(".tarjeta").forEach((tarjeta) => {
    const video = $("video", tarjeta);
    const p = C.proyectos[+tarjeta.dataset.proyecto];
    const esGrande = tarjeta.classList.contains("tarjeta--grande");
    const esVimeo = !video && p && p.video && p.video.tipo === "vimeo";
    let iframe = null;
    const orden = (m) =>
      iframe && iframe.contentWindow &&
      iframe.contentWindow.postMessage(JSON.stringify({ method: m }), "*");

    // La tarjeta GRANDE reproduce sola en cuanto entra a pantalla;
    // fuera de pantalla se pausa.
    if (esGrande && esVimeo && !redLenta) {
      new IntersectionObserver(
        (entradas) => {
          entradas.forEach((e) => {
            if (e.isIntersecting) {
              if (!iframe) iframe = montarPlayer(tarjeta, p);
              else orden("play");
            } else if (iframe) {
              orden("pause");
            }
          });
        },
        { rootMargin: "150px" }
      ).observe(tarjeta);
    }

    // Hover (como la referencia): el video del proyecto se reproduce
    // seamless dentro de la tarjeta; al salir, se pausa y regresa la imagen.
    tarjeta.addEventListener("mouseenter", () => {
      tarjeta.classList.add("hover-activo");
      if (video) video.play().catch(() => {});
      else if (esVimeo && !esGrande && !redLenta) {
        if (!iframe) iframe = montarPlayer(tarjeta, p);
        else orden("play");
      }
    });
    tarjeta.addEventListener("mouseleave", () => {
      tarjeta.classList.remove("hover-activo");
      if (video) {
        video.pause();
        video.currentTime = 0;
      } else if (!esGrande && iframe) {
        orden("pause");
      }
    });
  });

  /* ==========================================================
     3. MODAL DE VIDEO (reproductor a pantalla completa)
     ========================================================== */
  const modal = $(".modal-video");
  const marco = $(".modal-video_marco");
  let tlModal = null;

  function urlEmbed(video) {
    if (video.tipo === "vimeo")
      return "https://player.vimeo.com/video/" + video.id + "?autoplay=1&title=0&byline=0&portrait=0";
    if (video.tipo === "youtube")
      return "https://www.youtube-nocookie.com/embed/" + video.id + "?autoplay=1&rel=0";
    return null;
  }

  // Pausa/reanuda los players de las tarjetas (evita que sigan
  // reproduciendo detrás del reproductor abierto). Al reanudar, SOLO las
  // grandes: las chicas se controlan por hover y no deben quedar andando.
  function playersTarjetas(metodo) {
    const sel = metodo === "play"
      ? ".tarjeta--grande .tarjeta_visual iframe"
      : ".tarjeta_visual iframe";
    $$(sel).forEach((f) => {
      if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ method: metodo }), "*");
    });
  }

  function abrirModal(p) {
    if (!modal) return;
    playersTarjetas("pause");
    // Panel de información (como el detalle de la referencia)
    $(".modal-video_titulo", modal).textContent = p.titulo;
    $(".modal-video_cliente", modal).textContent = p.cliente;
    $(".modal-video_categoria", modal).textContent = p.categoria || "—";
    $(".modal-video_anio", modal).textContent = p.anio || "—";
    const desc = $(".modal-video_descripcion", modal);
    desc.textContent = p.descripcion || "";
    desc.style.display = p.descripcion ? "" : "none";
    const url = urlEmbed(p.video);
    if (url) {
      marco.innerHTML = '<iframe src="' + url + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="' + p.titulo + '"></iframe>';
    } else {
      marco.innerHTML = '<video src="' + p.video.ruta + '" controls autoplay playsinline></video>';
    }
    if (window.lenis) window.lenis.stop();
    document.body.style.overflow = "hidden";
    modal.showModal();
    if (tlModal) tlModal.play(0);
  }

  function cerrarModal() {
    if (tlModal && !reducirMovimiento) tlModal.reverse();
    else alCerrar();
  }

  function alCerrar() {
    marco.innerHTML = ""; // detiene la reproducción
    modal.close();
    if (window.lenis) window.lenis.start();
    document.body.style.overflow = "";
    playersTarjetas("play"); // reanuda el video de la tarjeta grande
  }

  if (modal) {
    document.addEventListener("click", (e) => {
      const tarjeta = e.target.closest("[data-proyecto]");
      if (tarjeta) {
        // La tarjeta es un <a> (por SEO), pero el click abre el reproductor
        // aquí mismo. Con Cmd/Ctrl o click medio sí se va a la página propia.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        abrirModal(C.proyectos[+tarjeta.dataset.proyecto]);
      }
      if (e.target.closest("[data-cerrar-modal]")) cerrarModal();
    });
    modal.addEventListener("cancel", (e) => {
      e.preventDefault();
      cerrarModal();
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.classList.contains("modal-video_contenido")) cerrarModal();
    });
  }

  /* ==========================================================
     4. ANIMACIONES (GSAP + Lenis)
     ========================================================== */
  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, Flip);

  // Smooth scroll con Lenis
  if (typeof Lenis !== "undefined" && !reducirMovimiento) {
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (modal && !reducirMovimiento) {
    tlModal = gsap.timeline({ paused: true, onReverseComplete: alCerrar });
    tlModal
      .fromTo(".modal-video_fondo", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" })
      .fromTo(".modal-video_caja", { opacity: 0, y: "6rem" }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, "<0.05");
  }

  /* --- Nav: subrayado que viaja entre enlaces (FLIP) --- */
  const navLinks = $$(".nav_link");
  const navBorde = $(".nav_borde");
  const navWrap = $(".nav_links");
  if (navBorde && navWrap && navLinks.length) {
    // Normaliza rutas para que funcione con URLs limpias (/, /work) y con .html
    const norm = (p) => {
      p = (p || "/").replace(/index\.html$/, "").replace(/\.html$/, "");
      if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
      return p || "/";
    };
    const actual = norm(location.pathname);
    navLinks.forEach((l) => {
      if (norm(l.getAttribute("href")) === actual) l.classList.add("activo");
    });
    gsap.set(navBorde, { opacity: 0 });
    navLinks.forEach((link) => {
      link.addEventListener("mouseenter", function () {
        const oculto = gsap.getProperty(navBorde, "opacity") < 0.1;
        if (oculto) {
          this.appendChild(navBorde);
          gsap.to(navBorde, { opacity: 1, duration: 0.3, ease: "power1.inOut" });
        } else {
          const estado = Flip.getState(navBorde);
          this.appendChild(navBorde);
          Flip.from(estado, { duration: 0.4, ease: "power1.inOut" });
        }
      });
    });
    navWrap.addEventListener("mouseleave", () => {
      gsap.to(navBorde, { opacity: 0, duration: 0.3, ease: "power1.inOut" });
    });
  }

  /* --- Nav: se oculta al bajar, reaparece al subir --- */
  const nav = $(".nav");
  if (nav && !reducirMovimiento) {
    const ocultarNav = gsap.to(nav, { yPercent: -100, duration: 0.3, ease: "power2.inOut", paused: true });
    ScrollTrigger.create({
      start: "top top-=" + 80,
      end: "max",
      onUpdate: (self) => {
        if (document.body.style.overflow === "hidden") return;
        self.direction === 1 ? ocultarNav.play() : ocultarNav.reverse();
        document.documentElement.classList.toggle("nav-oculto", self.direction === 1);
      },
    });
  }

  /* --- Nav: cambia de color según la sección debajo --- */
  if (nav) {
    const secciones = $$("[data-tema]");
    function resolverTemaNav() {
      const h = nav.offsetHeight;
      for (let i = secciones.length - 1; i >= 0; i--) {
        const r = secciones[i].getBoundingClientRect();
        if (r.top <= h && r.bottom > h) {
          const tema = secciones[i].dataset.tema;
          // El nav usa texto oscuro solo sobre secciones claras ("luz" o "acento")
          nav.classList.toggle("nav--tinta", tema === "luz" || tema === "acento");
          return;
        }
      }
    }
    secciones.forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: () => "top " + nav.offsetHeight,
        end: () => "bottom " + nav.offsetHeight,
        onToggle: resolverTemaNav,
        invalidateOnRefresh: true,
      });
    });
    ScrollTrigger.addEventListener("scrollEnd", resolverTemaNav);
    resolverTemaNav();
  }

  /* --- Menú móvil --- */
  const hamburguesa = $(".nav_hamburguesa");
  const menuMovil = $(".menu-movil");
  if (hamburguesa && menuMovil) {
    const enlaces = $$("a > span", menuMovil);
    const tlMenu = gsap.timeline({ paused: true });
    tlMenu
      .set(menuMovil, { visibility: "visible" })
      .to(menuMovil, { clipPath: "inset(0 0 0% 0)", duration: 0.5, ease: "power3.inOut" })
      .from(enlaces, { yPercent: 110, duration: 0.5, stagger: 0.06, ease: "power3.out" }, "-=0.15");
    let abierto = false;
    hamburguesa.addEventListener("click", () => {
      abierto = !abierto;
      hamburguesa.classList.toggle("abierto", abierto);
      if (abierto) {
        if (window.lenis) window.lenis.stop();
        tlMenu.play();
      } else {
        if (window.lenis) window.lenis.start();
        tlMenu.reverse();
      }
    });
  }

  /* --- Entrada del hero (título línea por línea) --- */
  const lineasHero = $$(".hero_linea > span");
  if (lineasHero.length && !reducirMovimiento) {
    gsap.from(lineasHero, {
      yPercent: 110,
      duration: 1,
      stagger: 0.12,
      ease: "power4.out",
      delay: 0.3,
    });
  }

  /* --- Optimización: recalcula posiciones de scroll cuando terminan
         de cargar las imágenes (evita reveals desfasados) --- */
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });

  /* --- Reveals al hacer scroll (fade + subida, en lotes) --- */
  const revelables = $$("[data-revelar]");
  if (revelables.length) {
    if (reducirMovimiento) {
      gsap.set(revelables, { autoAlpha: 1, y: 0 });
    } else {
      // will-change vive SOLO durante el tween (el onComplete lo limpia);
      // dejarlo fijo en CSS crea capas de más y traba el scroll.
      gsap.set(revelables, { autoAlpha: 0, y: 50, willChange: "transform, opacity" });
      ScrollTrigger.batch(revelables, {
        once: true,
        start: "top 95%",
        onEnter: (lote) =>
          gsap.to(lote, {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
            overwrite: "auto",
            onComplete: () => gsap.set(lote, { clearProps: "willChange" }),
          }),
      });
    }
  }

  /* --- Filtro de Work: muestra solo los proyectos de una categoría --- */
  const filtros = $("[data-filtros]");
  if (filtros) {
    const gridFiltro = $('[data-grid="todos"]');
    const nombres = ["All", ...new Set(C.proyectos.map((p) => p.filtro).filter(Boolean))];
    nombres.forEach((nombre, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = nombre;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-pressed") === "true") return;
        $$("button", filtros).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        const visibles = $$(".tarjeta", gridFiltro).filter((t) => {
          t.hidden = i !== 0 && C.proyectos[+t.dataset.proyecto].filtro !== nombre;
          return !t.hidden;
        });
        ScrollTrigger.refresh();
        // Si ya iba bajando, regresa al inicio de la cuadrícula
        const inicio = gridFiltro.getBoundingClientRect().top + window.scrollY -
          nav.offsetHeight - filtros.offsetHeight - 12;
        if (window.scrollY > inicio) {
          if (window.lenis) window.lenis.scrollTo(inicio, { immediate: true, force: true });
          else window.scrollTo(0, inicio);
        }
        history.replaceState(null, "", i === 0 ? location.pathname : "#" + nombre.toLowerCase());
        gsap.killTweensOf(visibles);
        if (reducirMovimiento) {
          gsap.set(visibles, { autoAlpha: 1, y: 0 });
        } else {
          gsap.fromTo(visibles, { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", clearProps: "willChange" });
        }
      });
      filtros.appendChild(b);
    });
    // Enlace directo a una categoría: twowaves.mx/work#automotive
    const inicial = $$("button", filtros).find((b) => "#" + b.textContent.toLowerCase() === location.hash);
    if (inicial) inicial.click();
  }

  /* --- Reseñas (About): reveal limpio, una tarjeta a la vez al bajar --- */
  const tarjetasResena = $$(".resena");
  if (tarjetasResena.length) {
    if (reducirMovimiento) {
      gsap.set(tarjetasResena, { autoAlpha: 1, y: 0 });
    } else {
      gsap.set(tarjetasResena, { autoAlpha: 0, y: 48, willChange: "transform, opacity" });
      ScrollTrigger.create({
        trigger: ".resenas_grid",
        start: "top 82%",
        once: true,
        onEnter: () =>
          gsap.to(tarjetasResena, {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.16,
            ease: "power3.out",
            overwrite: "auto",
            onComplete: () => gsap.set(tarjetasResena, { clearProps: "willChange" }),
          }),
      });
    }
  }
})();
