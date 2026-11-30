const PRODUCTS = [
  { id: "cama-roble", name: "Cama Roble Pasco", room: "Dormitorio", price: 1890, img: "assets/cama_roble.webp", desc: "Cama de madera maciza, 2 plazas." },
  { id: "velador", name: "Velador Nórdico", room: "Dormitorio", price: 320, img: "assets/velador_nordico.webp", desc: "Velador con cajón y acabado natural." },
  { id: "sofa-lino", name: "Sofá Lino 3 cuerpos", room: "Sala", price: 2490, img: "assets/sofa_lino_3_cuerpos.webp", desc: "Sofá tapizado a medida." },
  { id: "mesa-centro", name: "Mesa de centro", room: "Sala", price: 680, img: "assets/mesa_de_centro.webp", desc: "Mesa baja en parihuela y roble." },
  { id: "comedor-6", name: "Comedor 6 sillas", room: "Comedor", price: 2780, img: "assets/comedor_6_sillas.webp", desc: "Mesa rectangular y sillas tapizadas." },
  { id: "escritorio", name: "Escritorio Ejecutivo", room: "Oficina", price: 980, img: "assets/escritorio_ejecutivo.webp", desc: "Escritorio con cajonera y cableado." },
  { id: "estante", name: "Estante modular", room: "Oficina", price: 740, img: "assets/estante_modular.webp", desc: "Librero a medida para oficina." },
  { id: "isla", name: "Isla de cocina", room: "Cocina", price: 3200, img: "assets/isla_de_cocina.webp", desc: "Isla con cubierta y almacenaje." }
];

const money = (n) =>
  n.toLocaleString("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 });

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const toast = (msg) => {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1800);
};

const updateBadges = () => {
  const cart = read("risso-cart", []);
  const favs = read("risso-favs", []);
  const cartBadge = document.getElementById("cart-count");
  const favBadge = document.getElementById("fav-count");
  if (cartBadge) {
    cartBadge.textContent = cart.length;
    cartBadge.classList.toggle("show", cart.length > 0);
  }
  if (favBadge) {
    favBadge.textContent = favs.length;
    favBadge.classList.toggle("show", favs.length > 0);
  }
};

const addToCart = (id) => {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  const cart = read("risso-cart", []);
  cart.push(product);
  write("risso-cart", cart);
  updateBadges();
  toast("Agregado al carrito");
  renderCart();
};

const toggleFav = (id) => {
  const favs = read("risso-favs", []);
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1);
  else favs.push(id);
  write("risso-favs", favs);
  updateBadges();
  renderCatalog();
  renderFavorites();
  toast(i >= 0 ? "Quitado de favoritos" : "Guardado en favoritos");
};

const renderCart = () => {
  const list = document.getElementById("cart-list");
  if (!list) return;
  const cart = read("risso-cart", []);
  if (!cart.length) {
    list.innerHTML = '<p class="empty">Tu carrito está vacío.</p>';
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  list.innerHTML =
    cart
      .map(
        (item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div class="meta">${money(item.price)}</div>
        </div>
        <button class="ghost" data-remove="${index}">Quitar</button>
      </div>`
      )
      .join("") + `<p><strong>Total: ${money(total)}</strong></p>`;
};

const renderCatalog = () => {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  const favs = read("risso-favs", []);
  const params = new URLSearchParams(location.search);
  const room = params.get("ambiente") || "Todos";
  const q = (params.get("q") || "").toLowerCase();

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.dataset.filter === room);
  });

  const items = PRODUCTS.filter((p) => {
    const roomOk = room === "Todos" || p.room === room;
    const qOk = !q || `${p.name} ${p.room} ${p.desc}`.toLowerCase().includes(q);
    return roomOk && qOk;
  });

  grid.innerHTML = items
    .map(
      (p) => {
        const isFav = favs.includes(p.id);
        return `
      <article class="product">
        <img src="${p.img}" alt="${p.name}">
        <div class="product-body">
          <h3>${p.name}</h3>
          <p class="meta">${p.room} · ${p.desc}</p>
          <div class="product-row">
            <span class="price">${money(p.price)}</span>
            <div>
              <button class="ghost ${isFav ? "is-on" : ""}" data-fav="${p.id}" aria-label="Favorito">${isFav ? "♥" : "♡"}</button>
              <button class="ghost" data-cart="${p.id}">Agregar</button>
            </div>
          </div>
        </div>
      </article>`;
      }
    )
    .join("") || '<p class="empty">No encontramos muebles con esa búsqueda.</p>';
};

const renderFavorites = () => {
  const grid = document.getElementById("favorites-grid");
  if (!grid) return;
  const favs = read("risso-favs", []);
  const items = PRODUCTS.filter((p) => favs.includes(p.id));

  if (!items.length) {
    grid.innerHTML = '<p class="empty">Aún no tienes diseños marcados con corazón en el catálogo.</p>';
    return;
  }

  grid.innerHTML = items
    .map(
      (p) => `
      <article class="product">
        <img src="${p.img}" alt="${p.name}">
        <div class="product-body">
          <h3>${p.name}</h3>
          <p class="meta">${p.room} · ${p.desc}</p>
          <div class="product-row">
            <span class="price">${money(p.price)}</span>
            <div>
              <button class="ghost is-on" data-fav="${p.id}" aria-label="Quitar de favoritos">♥</button>
              <button class="ghost" data-cart="${p.id}">Agregar</button>
            </div>
          </div>
        </div>
      </article>`
    )
    .join("");
};

document.addEventListener("click", (e) => {
  const cartId = e.target.closest("[data-cart]")?.dataset.cart;
  const favId = e.target.closest("[data-fav]")?.dataset.fav;
  const remove = e.target.closest("[data-remove]")?.dataset.remove;
  const filter = e.target.closest("[data-filter]")?.dataset.filter;

  if (cartId) addToCart(cartId);
  if (favId) toggleFav(favId);
  if (remove !== undefined) {
    const cart = read("risso-cart", []);
    cart.splice(Number(remove), 1);
    write("risso-cart", cart);
    updateBadges();
    renderCart();
  }
  if (filter) {
    const url = new URL(location.href);
    url.searchParams.set("ambiente", filter);
    history.replaceState({}, "", url);
    renderCatalog();
  }
  if (e.target.closest("#open-cart")) {
    document.getElementById("cart-drawer")?.classList.add("open");
    renderCart();
  }
  if (e.target.closest("[data-close-cart]")) {
    document.getElementById("cart-drawer")?.classList.remove("open");
  }
  if (e.target.closest("#menu-toggle")) {
    document.getElementById("site-nav")?.classList.toggle("open");
  }
});

document.querySelectorAll("[data-search]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = form.querySelector("input")?.value.trim() || "";
    const url = new URL("catalogo.html", location.href);
    if (q) url.searchParams.set("q", q);
    location.href = url.href;
  });
});

document.getElementById("quote-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);

  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    const { error } = await supabaseClient
      .from('proyectos_medida')
      .insert([
        {
          nombre: data.nombre,
          ambiente: data.ambiente,
          detalle: data.detalle
        }
      ]);

    if (error) {
      console.error("Error al registrar en Supabase:", error.message);
      toast("Hubo un error al registrar la cotización");
      return;
    }
  }

  const text = encodeURIComponent(
    `Hola Risso, quiero cotizar un proyecto a medida.\nNombre: ${data.nombre}\nAmbiente: ${data.ambiente}\nDetalle: ${data.detalle}`
  );
  window.open(`https://wa.me/51918247224?text=${text}`, "_blank");
  toast("¡Cotización guardada y enviada a WhatsApp!");
  e.target.reset();
});

updateBadges();
renderCatalog();
renderFavorites();