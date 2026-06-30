document.addEventListener("DOMContentLoaded", () => {
  /* ── INICIALIZACIÓN PRINCIPAL ─────────────────────────── */
  /* Este bloque se ejecuta cuando la página ya cargó. */

  /* ── ESTADO ──────────────────────────────────────────── */
  const carrito = {};

  /* ── REFERENCIAS ─────────────────────────────────────── */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const cartPanel = $("#carrito");
  const cartBackdrop = $("#cartBackdrop");
  const listaCarrito = $("#listaCarrito");
  const totalEl = $("#total");
  const contadorEl = $("#contador");
  const vaciarBtn = $("#vaciar");
  const pagarBtn = $("#realizarPago");
  const toastEl = $("#toast");

  const btnCanasta = $("#btnCanasta");
  const btnCerrarCart = $("#btnCerrarCarrito");

  const menuOpciones = $("#menuOpciones");
  const navOpciones = $("#navOpciones");

  const modalCuenta = $("#modalCuenta");
  const btnCuenta = $("#btnCuenta");
  const btnCerrarModal = $("#btnCerrarModal");
  const formLogin = $("#formIniciarSesion");
  const btnCrear = $("#btnCrearCuenta");
  const togglePass = $("#togglePass");

  /* ── TOAST: ventanas breves de mensaje en pantalla ───────────────────────────────────────────── */
  let toastTimer;
  function showToast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
  }

  /* ── FORMATEAR PRECIO ────────────────────────────────── */
  function fmt(n) {
    return Number(n).toFixed(2);
  }

  /* ── RENDER CARRITO ──────────────────────────────────── */
  function renderCarrito() {
    const items = Object.values(carrito);
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const count = items.reduce((s, i) => s + i.qty, 0);

    listaCarrito.innerHTML = "";

    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "cart-empty";
      li.textContent = "🛒 Tu canasta está vacía.";
      listaCarrito.appendChild(li);
    } else {
      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML = `
          <img src="${item.img}" alt="${item.name}" />
          <div class="item-info">
            <strong>${item.name}</strong>
            <span>S/ ${fmt(item.price)} × ${item.qty}</span>
          </div>
          <div class="item-controls">
            <button class="qty-btn" data-action="dec" data-id="${item.name}" aria-label="Reducir">−</button>
            <span class="qty-count">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.name}" aria-label="Aumentar">+</button>
            <button class="remove-btn" data-id="${item.name}" aria-label="Eliminar">×</button>
          </div>
        `;
        listaCarrito.appendChild(li);
      });
    }

    totalEl.textContent = fmt(total);
    contadorEl.textContent = count;

    if (count > 0) {
      contadorEl.classList.add("has-items");
    } else {
      contadorEl.classList.remove("has-items");
    }

    // bind controls
    listaCarrito.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (btn.dataset.action === "inc") cambiarCantidad(id, 1);
        else cambiarCantidad(id, -1);
      });
    });

    listaCarrito.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        delete carrito[btn.dataset.id];
        renderCarrito();
        showToast("Producto eliminado");
      });
    });
  }

  function cambiarCantidad(id, delta) {
    if (!carrito[id]) return;
    carrito[id].qty += delta;
    if (carrito[id].qty <= 0) delete carrito[id];
    renderCarrito();
  }

  /* ── AGREGAR PRODUCTO ─────────────────────────────────── */
  function agregarProducto(producto) {
    if (carrito[producto.name]) {
      carrito[producto.name].qty += 1;
    } else {
      carrito[producto.name] = { ...producto, qty: 1 };
    }
    renderCarrito();
    showToast(`✓ ${producto.name} agregado`);
    abrirCarrito();
  }

  /* ── CARRITO PANEL ───────────────────────────────────── */
  function abrirCarrito() {
    cartPanel.classList.add("open");
    cartBackdrop.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
  }

  function cerrarCarrito() {
    cartPanel.classList.remove("open");
    cartBackdrop.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
  }

  btnCanasta.addEventListener("click", (e) => {
    e.preventDefault();
    if (cartPanel.classList.contains("open")) cerrarCarrito();
    else abrirCarrito();
  });

  btnCerrarCart.addEventListener("click", cerrarCarrito);
  cartBackdrop.addEventListener("click", cerrarCarrito);

  vaciarBtn.addEventListener("click", () => {
    Object.keys(carrito).forEach((k) => delete carrito[k]);
    renderCarrito();
    showToast("Canasta vaciada");
  });

  pagarBtn.addEventListener("click", () => {
    if (Object.keys(carrito).length === 0) {
      showToast("Tu canasta está vacía");
      return;
    }
    showToast("Redirigiendo al pago...");
    cerrarCarrito();
  });

  /* ── AGREGAR DESDE CARDS: botón + dentro de cada tarjeta de producto ─────────────────────────────── */
  $$(".card .btn-add").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      const name = card.querySelector("h3")?.textContent.trim() ?? "Producto";
      const priceText = card.querySelector(".cur-price")?.textContent ?? "0";
      const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;
      const img = card.querySelector("img")?.src ?? "";

      // Animación del botón
      btn.style.transform = "scale(0.85)";
      setTimeout(() => (btn.style.transform = ""), 200);

      agregarProducto({ name, price, img });
    });
  });

  /* ── FILTRO CATEGORÍAS ───────────────────────────────── */
  $$(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".cat-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const cat = btn.dataset.cat;
      const cards = $$(".card");
      let visible = 0;

      cards.forEach((card) => {
        const match = cat === "all" || card.dataset.cat === cat;
        card.classList.toggle("hidden", !match);
        if (match) visible++;
      });

      const countEl = $("#sectionCount");
      if (countEl)
        countEl.textContent = `${visible} producto${visible !== 1 ? "s" : ""}`;
    });
  });

  /* ── MENÚ OPCIONES ───────────────────────────────────── */
  navOpciones.addEventListener("click", (e) => {
    e.stopPropagation();
    menuOpciones.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (
      !e.target.closest("#navOpciones") &&
      !e.target.closest("#menuOpciones")
    ) {
      menuOpciones.classList.remove("open");
    }
  });

  menuOpciones.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const action = a.dataset.menuAction;
      menuOpciones.classList.remove("open");
      if (action === "logout") showToast("Sesión cerrada");
      else if (action === "orders") showToast("Abriendo mis pedidos...");
      else if (action === "coupons") showToast("Abriendo cupones...");
      else if (action === "promotions") showToast("Abriendo promociones...");
    });
  });

  /* ── MODAL CUENTA ────────────────────────────────────── */
  function abrirModal() {
    modalCuenta.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function cerrarModal() {
    modalCuenta.classList.remove("open");
    document.body.style.overflow = "";
  }

  btnCuenta.addEventListener("click", (e) => {
    e.preventDefault();
    abrirModal();
  });
  btnCerrarModal.addEventListener("click", cerrarModal);
  modalCuenta.addEventListener("click", (e) => {
    if (e.target === modalCuenta) cerrarModal();
  });

  // Tabs
  $$(".tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab-btn").forEach((t) => t.classList.remove("active"));
      $$(".tab-content").forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      $(
        "#tab" +
          tab.dataset.tab.charAt(0).toUpperCase() +
          tab.dataset.tab.slice(1),
      ).classList.add("active");
    });
  });

  // Toggle password
  if (togglePass) {
    togglePass.addEventListener("click", () => {
      const input = $("#loginContrasena");
      const isPass = input.type === "password";
      input.type = isPass ? "text" : "password";
    });
  }

  // Login submit
  formLogin?.addEventListener("submit", (e) => {
    e.preventDefault();
    const correo = $("#loginCorreo").value.trim();
    if (!correo) return;
    showToast(`¡Bienvenido, ${correo}!`);
    formLogin.reset();
    cerrarModal();
  });

  btnCrear?.addEventListener("click", () => {
    showToast("Redirigiendo a registro...");
    cerrarModal();
  });

  // Cerrar con Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cerrarModal();
      cerrarCarrito();
      menuOpciones.classList.remove("open");
    }
  });

  /* ── SCROLL HEADER ───────────────────────────────────── */
  const header = $("#header");
  window.addEventListener(
    "scroll",
    () => {
      header.style.borderBottomColor =
        window.scrollY > 10
          ? "rgba(255,255,255,0.12)"
          : "rgba(255,255,255,0.06)";
    },
    { passive: true },
  );

  /* ── INIT ────────────────────────────────────────────── */
  renderCarrito();

  // Abrir modal al cargar (como el original)
  setTimeout(abrirModal, 400);
});

/* ── CARRUSEL HERO ─────────────────────────────────────────── */
(function initCarousel() {
  const track   = document.getElementById("carouselTrack");
  const dots    = document.querySelectorAll(".carousel-dot");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");
  if (!track) return;

  const TOTAL       = 3;
  const AUTO_MS     = 4500;   // ms entre slides automáticos
  let current       = 0;
  let autoTimer;

  function goTo(idx) {
    current = (idx + TOTAL) % TOTAL;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), AUTO_MS);
  }

  prevBtn?.addEventListener("click", () => { goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener("click", () => { goTo(current + 1); startAuto(); });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => { goTo(+dot.dataset.index); startAuto(); });
  });

  /* Swipe táctil */
  let touchX = 0;
  track.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend",   (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { goTo(dx < 0 ? current + 1 : current - 1); startAuto(); }
  }, { passive: true });

  /* Pausar al hover */
  track.closest(".hero-carousel")?.addEventListener("mouseenter", () => clearInterval(autoTimer));
  track.closest(".hero-carousel")?.addEventListener("mouseleave", startAuto);

  goTo(0);
  startAuto();
})();

/* ── TOGGLE TEMA CLARO / OSCURO ────────────────────────── */
(function initTema() {
  const btn      = document.getElementById("btnTema");
  const iconSol  = document.getElementById("iconaSol");
  const iconLuna = document.getElementById("iconaLuna");
  if (!btn || !iconSol || !iconLuna) return;

  function aplicarLight() {
    document.body.classList.add("light");
    iconSol.style.display = "none";
    iconLuna.style.display = "";
    localStorage.setItem("bh-tema", "light");
  }

  function aplicarDark() {
    document.body.classList.remove("light");
    iconSol.style.display = "";
    iconLuna.style.display = "none";
    localStorage.setItem("bh-tema", "dark");
  }

  const guardado = localStorage.getItem("bh-tema");
  if (guardado === "light") {
    aplicarLight();
  } else {
    aplicarDark();
  }

  btn.addEventListener("click", () => {
    if (document.body.classList.contains("light")) {
      aplicarDark();
    } else {
      aplicarLight();
    }
  });
})();
