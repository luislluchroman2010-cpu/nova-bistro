/* ==========================================================================
   NOVA BISTRO · Interactividad
   Sin frameworks. Todo se inicializa cuando el DOM está listo.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Configuración ---------- */
  const CONFIG = {
    restaurante: "NOVA BISTRO",
    // Número de DEMOSTRACIÓN (ficticio). Formato internacional sin "+", espacios ni guiones.
    // Reemplázalo por el número real del cliente cuando el proyecto se entregue.
    whatsappNumero: "5217440000000",
    // Horario de reservaciones
    horaInicio: "13:00",
    horaFin: "21:30",
    intervaloMinutos: 30,
    diaCerrado: 1, // 0 = domingo, 1 = lunes
    maxPersonas: 12,
  };

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================================
     1. Pie de página: año actual
     ========================================================================== */
  function initYear() {
    const el = $("#anio");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     2. Encabezado: sombra al hacer scroll
     ========================================================================== */
  function initHeaderScroll() {
    const header = $(".site-header");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ==========================================================================
     3. Menú móvil (accesible: aria-expanded, Escape, cierre al navegar)
     ========================================================================== */
  function initMobileNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#menu-navegacion");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    // Si la pantalla crece, cierra el menú móvil
    window.matchMedia("(min-width: 881px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ==========================================================================
     4. Enlace activo según la sección visible
     ========================================================================== */
  function initActiveLink() {
    const links = $$(".nav-list a");
    const sections = links
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          links.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
  }

  /* ==========================================================================
     5. Animaciones de aparición
     ========================================================================== */
  function initReveal() {
    const items = $$(".reveal");
    if (items.length === 0) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ==========================================================================
     6. Menú digital: filtros por categoría
     ========================================================================== */
  function initMenuFilters() {
    const buttons = $$(".filter-btn");
    const items = $$("#lista-menu .menu-item");
    const emptyMsg = $("#menu-vacio");
    if (buttons.length === 0 || items.length === 0) return;

    const applyFilter = (filter) => {
      let visibles = 0;
      items.forEach((item) => {
        const match = filter === "todos" || item.dataset.category === filter;
        item.hidden = !match;
        if (match) visibles++;
      });
      buttons.forEach((btn) => {
        const activo = btn.dataset.filter === filter;
        btn.classList.toggle("is-active", activo);
        btn.setAttribute("aria-pressed", String(activo));
      });
      if (emptyMsg) emptyMsg.hidden = visibles > 0;
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });
  }

  /* ==========================================================================
     7. Galería: visor con el elemento <dialog> nativo
     ========================================================================== */
  function initGallery() {
    const triggers = $$(".gallery-btn");
    const dialog = $("#visor");
    if (triggers.length === 0 || !dialog || typeof dialog.showModal !== "function") return;

    const img = $("#visor-img");
    const caption = $("#visor-caption");
    const count = $("#visor-count");
    const btnPrev = $("#visor-prev");
    const btnNext = $("#visor-next");
    const btnClose = $(".lightbox-close");

    const items = triggers.map((btn) => {
      const source = btn.querySelector("img");
      return {
        src: source.getAttribute("src"),
        alt: source.getAttribute("alt"),
        caption: btn.getAttribute("aria-label").replace(/^Ver imagen \d+:\s*/, ""),
      };
    });

    let current = 0;
    let lastTrigger = null;

    const render = (index) => {
      current = (index + items.length) % items.length;
      const item = items[current];
      img.src = item.src;
      img.alt = item.alt;
      caption.textContent = item.caption;
      count.textContent = `${current + 1} / ${items.length}`;
    };

    const open = (index, trigger) => {
      lastTrigger = trigger;
      render(index);
      dialog.showModal();
      btnClose.focus();
    };

    triggers.forEach((btn, i) => {
      btn.addEventListener("click", () => open(i, btn));
    });

    btnPrev.addEventListener("click", () => render(current - 1));
    btnNext.addEventListener("click", () => render(current + 1));
    btnClose.addEventListener("click", () => dialog.close());

    // Navegación con flechas dentro del visor
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") render(current - 1);
      if (event.key === "ArrowRight") render(current + 1);
    });

    // Clic en el fondo cierra el visor
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ==========================================================================
     8. Reservaciones: formulario con validaciones
     ========================================================================== */
  const REGLAS = {
    nombre: /^[\p{L}\s'.-]+$/u,
    telefono: /^\d{10}$/,
  };

  const MENSAJES = {
    nombre: {
      vacio: "Escribe tu nombre completo.",
      corto: "El nombre debe tener al menos 3 caracteres.",
      largo: "El nombre no puede superar 60 caracteres.",
      formato: "Usa solo letras, espacios, apóstrofes, puntos o guiones.",
    },
    telefono: {
      vacio: "Escribe tu número de teléfono.",
      formato: "Debe tener 10 dígitos (sin lada internacional).",
    },
    fecha: {
      vacio: "Selecciona una fecha.",
      pasada: "La fecha no puede ser anterior a hoy.",
      lunes: "Cerramos los lunes. Elige otro día.",
      lejana: "Solo aceptamos reservaciones con hasta 90 días de anticipación.",
    },
    hora: {
      vacio: "Selecciona una hora.",
      invalida: "Elige una hora de la lista.",
    },
    personas: {
      vacio: "Indica el número de personas.",
      rango: `Debe ser un número entre 1 y ${CONFIG.maxPersonas}.`,
    },
    notas: {
      largo: "Las notas no pueden superar 300 caracteres.",
    },
  };

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // Convierte "YYYY-MM-DD" a fecha local sin desfase de zona horaria
  function parseISODate(value) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function buildTimeOptions(select) {
    const [hI, mI] = CONFIG.horaInicio.split(":").map(Number);
    const [hF, mF] = CONFIG.horaFin.split(":").map(Number);
    let minutos = hI * 60 + mI;
    const fin = hF * 60 + mF;

    while (minutos <= fin) {
      const h = String(Math.floor(minutos / 60)).padStart(2, "0");
      const m = String(minutos % 60).padStart(2, "0");
      const option = document.createElement("option");
      option.value = `${h}:${m}`;
      option.textContent = `${h}:${m}`;
      select.appendChild(option);
      minutos += CONFIG.intervaloMinutos;
    }
  }

  function initReservations() {
    const form = $("#form-reserva");
    if (!form) return;

    const campos = {
      nombre: $("#nombre"),
      telefono: $("#telefono"),
      fecha: $("#fecha"),
      hora: $("#hora"),
      personas: $("#personas"),
      notas: $("#notas"),
    };
    const estado = $("#estado-form");
    const resumen = $("#resumen");
    const resumenDatos = $("#resumen-datos");
    const enlaceWhatsapp = $("#enviar-whatsapp");

    // Fechas: desde hoy hasta 90 días
    const hoy = new Date();
    const limite = new Date();
    limite.setDate(hoy.getDate() + 90);
    campos.fecha.min = toISODate(hoy);
    campos.fecha.max = toISODate(limite);

    buildTimeOptions(campos.hora);

    // ---- Validadores: devuelven mensaje de error o "" si es válido ----
    const validators = {
      nombre() {
        const v = campos.nombre.value.trim();
        if (!v) return MENSAJES.nombre.vacio;
        if (v.length < 3) return MENSAJES.nombre.corto;
        if (v.length > 60) return MENSAJES.nombre.largo;
        if (!REGLAS.nombre.test(v)) return MENSAJES.nombre.formato;
        return "";
      },
      telefono() {
        const v = campos.telefono.value.replace(/[\s-]/g, "");
        if (!v) return MENSAJES.telefono.vacio;
        if (!REGLAS.telefono.test(v)) return MENSAJES.telefono.formato;
        return "";
      },
      fecha() {
        const v = campos.fecha.value;
        if (!v) return MENSAJES.fecha.vacio;
        const fecha = parseISODate(v);
        const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
        if (fecha < inicioHoy) return MENSAJES.fecha.pasada;
        if (fecha > limite) return MENSAJES.fecha.lejana;
        if (fecha.getDay() === CONFIG.diaCerrado) return MENSAJES.fecha.lunes;
        return "";
      },
      hora() {
        const v = campos.hora.value;
        if (!v) return MENSAJES.hora.vacio;
        const existe = Array.from(campos.hora.options).some((o) => o.value === v);
        if (!existe) return MENSAJES.hora.invalida;
        return "";
      },
      personas() {
        const raw = campos.personas.value.trim();
        if (!raw) return MENSAJES.personas.vacio;
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 1 || n > CONFIG.maxPersonas) return MENSAJES.personas.rango;
        return "";
      },
      notas() {
        if (campos.notas.value.length > 300) return MENSAJES.notas.largo;
        return "";
      },
    };

    const mostrarError = (name, mensaje) => {
      const campo = campos[name];
      const errorEl = $(`#err-${name}`);
      campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
      if (errorEl) errorEl.textContent = mensaje;
    };

    const validarCampo = (name) => {
      const mensaje = validators[name]();
      mostrarError(name, mensaje);
      return mensaje === "";
    };

    // Validación al salir del campo (mejor experiencia sin molestar mientras se escribe)
    Object.keys(campos).forEach((name) => {
      const eventName = campos[name].tagName === "SELECT" ? "change" : "blur";
      campos[name].addEventListener(eventName, () => {
        if (campos[name].value !== "" || campos[name].getAttribute("aria-invalid") === "true") {
          validarCampo(name);
        }
      });
    });

    // Al escribir en un campo con error, se valida de nuevo para limpiar el mensaje
    campos.telefono.addEventListener("input", () => {
      if (campos.telefono.getAttribute("aria-invalid") === "true") validarCampo("telefono");
    });

    // Evita escribir letras en el teléfono
    campos.telefono.addEventListener("input", () => {
      campos.telefono.value = campos.telefono.value.replace(/[^\d\s-]/g, "");
    });

    const construirMensajeWhatsapp = (datos) => {
      const lineas = [
        `Hola ${CONFIG.restaurante}, quisiera solicitar una reservación (mensaje de DEMOSTRACIÓN):`,
        "",
        `Nombre: ${datos.nombre}`,
        `Teléfono: ${datos.telefono}`,
        `Fecha: ${datos.fechaTexto}`,
        `Hora: ${datos.hora}`,
        `Personas: ${datos.personas}`,
      ];
      if (datos.ocasion) lineas.push(`Ocasión: ${datos.ocasion}`);
      if (datos.notas) lineas.push(`Notas: ${datos.notas}`);
      return lineas.join("\n");
    };

    const OCASIONES = {
      aniversario: "Aniversario",
      cumpleanos: "Cumpleaños",
      negocios: "Cena de negocios",
      otra: "Otra",
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nombres = Object.keys(validators);
      const resultados = nombres.map((name) => validarCampo(name));
      const todoValido = resultados.every(Boolean);

      if (!todoValido) {
        resumen.hidden = true;
        estado.textContent = "Revisa los campos marcados en rojo.";
        estado.classList.add("is-error");
        const primero = nombres.find((name) => campos[name].getAttribute("aria-invalid") === "true");
        if (primero) campos[primero].focus();
        return;
      }

      estado.classList.remove("is-error");
      estado.textContent = "Solicitud revisada correctamente.";

      const fechaValor = parseISODate(campos.fecha.value);
      const fechaTexto = fechaValor.toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      const datos = {
        nombre: campos.nombre.value.trim(),
        telefono: campos.telefono.value.replace(/[\s-]/g, ""),
        fechaTexto,
        hora: campos.hora.value,
        personas: campos.personas.value.trim(),
        ocasion: OCASIONES[$("#ocasion").value] || "",
        notas: campos.notas.value.trim(),
      };

      resumenDatos.innerHTML = "";
      [
        ["Nombre", datos.nombre],
        ["Teléfono", datos.telefono],
        ["Fecha", datos.fechaTexto],
        ["Hora", datos.hora],
        ["Personas", datos.personas],
        ...(datos.ocasion ? [["Ocasión", datos.ocasion]] : []),
        ...(datos.notas ? [["Notas", datos.notas]] : []),
      ].forEach(([termino, valor]) => {
        const dt = document.createElement("dt");
        dt.textContent = termino;
        const dd = document.createElement("dd");
        dd.textContent = valor;
        resumenDatos.append(dt, dd);
      });

      enlaceWhatsapp.href = buildWhatsappUrl(construirMensajeWhatsapp(datos));
      resumen.hidden = false;
      resumen.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
      enlaceWhatsapp.focus({ preventScroll: true });
    });

    form.addEventListener("reset", () => {
      // Espera al reset nativo para limpiar errores y el resumen
      setTimeout(() => {
        $$(".field-error", form).forEach((el) => (el.textContent = ""));
        $$("[aria-invalid]", form).forEach((el) => el.setAttribute("aria-invalid", "false"));
        resumen.hidden = true;
        estado.textContent = "";
        estado.classList.remove("is-error");
        campos.personas.value = "2";
      }, 0);
    });
  }

  /* ==========================================================================
     9. WhatsApp: enlaces con número de demostración
     ========================================================================== */
  function buildWhatsappUrl(mensaje = "") {
    const base = `https://wa.me/${CONFIG.whatsappNumero}`;
    return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
  }

  function initWhatsappLinks() {
    const mensajeGeneral = `Hola ${CONFIG.restaurante}, tengo una pregunta (mensaje de DEMOSTRACIÓN).`;
    $$(".js-whatsapp").forEach((link) => {
      link.href = buildWhatsappUrl(mensajeGeneral);
    });
  }

  /* ==========================================================================
     Arranque
     ========================================================================== */
  function init() {
    initYear();
    initHeaderScroll();
    initMobileNav();
    initActiveLink();
    initReveal();
    initMenuFilters();
    initGallery();
    initReservations();
    initWhatsappLinks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
