/* ============================================================
   MINIMARKET ESCOBAR — cart.js
   Gestión del carrito con persistencia en localStorage
   ============================================================ */

const CART_STORAGE_KEY = 'minimarket_escobar_cart';
const COUPON_STORAGE_KEY = 'minimarket_escobar_coupon';

// Obtener carrito de localStorage o inicializar con productos de ejemplo si está vacío
function getCart() {
  const data = localStorage.getItem(CART_STORAGE_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Error parseando carrito", e);
    }
  }
  // Default de prueba con los 4 productos de Figma
  const defaultCart = [
    { id: 1, nombre: "Palta Hass", descripcion: "Venta por kilo · 1 kg", precio: 10.00, cantidad: 1, imagen: "https://images.unsplash.com/photo-1560155016-bd4879ae8f21?w=80&h=80&fit=crop" },
    { id: 2, nombre: "Leche entera", descripcion: "Caja · 1 litro", precio: 8.50, cantidad: 2, imagen: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=80&h=80&fit=crop" },
    { id: 3, nombre: "Huevos de campo", descripcion: "Bandeja · 12 unidades", precio: 11.57, cantidad: 1, imagen: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=80&h=80&fit=crop" },
    { id: 4, nombre: "Pasta espirales", descripcion: "Bolsa · 400 g", precio: 4.50, cantidad: 2, imagen: "https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=80&h=80&fit=crop" }
  ];
  saveCart(defaultCart);
  return defaultCart;
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  actualizarHeaderCarrito();
}

// Actualiza los badges y montos del header en todas las páginas
function actualizarHeaderCarrito() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
  const totalMonto = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  const cartBadge = document.getElementById('cartBadge');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');

  if (cartBadge) cartBadge.textContent = totalItems;
  if (cartCount) cartCount.textContent = totalItems;
  if (cartTotal) cartTotal.textContent = totalMonto.toFixed(2);
}

// Agregar producto por ID
function agregarAlCarrito(productoId, cantidad = 1) {
  const producto = (typeof PRODUCTOS_DATA !== 'undefined')
    ? PRODUCTOS_DATA.find(p => p.id === productoId)
    : null;

  if (!producto && typeof PRODUCTOS_DATA !== 'undefined') {
    mostrarToast("Producto no disponible.");
    return;
  }

  // RN01: No permitir agregar sin stock
  if (producto && !producto.enStock) {
    mostrarToast("Este producto se encuentra agotado (Sin stock).", "danger");
    return;
  }

  const cart = getCart();
  const existing = cart.find(item => item.id === productoId);

  if (existing) {
    existing.cantidad += parseInt(cantidad, 10);
  } else if (producto) {
    cart.push({
      id: producto.id,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      cantidad: parseInt(cantidad, 10),
      imagen: producto.imagen
    });
  } else {
    // Si no cargó PRODUCTOS_DATA por algún motivo
    cart.push({
      id: productoId,
      nombre: "Producto #" + productoId,
      descripcion: "Unidad",
      precio: 10.00,
      cantidad: parseInt(cantidad, 10),
      imagen: "https://images.unsplash.com/photo-1560155016-bd4879ae8f21?w=80&h=80&fit=crop"
    });
  }

  saveCart(cart);
  mostrarToast(`¡${producto ? producto.nombre : 'Producto'} agregado al carrito!`);
}

// Cambiar cantidad (+1 o -1)
function cambiarCantidad(productoId, delta) {
  let cart = getCart();
  const item = cart.find(p => p.id === productoId);
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    cart = cart.filter(p => p.id !== productoId);
  }

  saveCart(cart);

  // Si estamos en la página del carrito, volver a renderizarla
  if (window.location.pathname.includes('carrito.html') || document.querySelector('.carrito-table')) {
    renderCarritoPage();
  }
}

// Eliminar producto
function eliminarDelCarrito(productoId) {
  let cart = getCart();
  const item = cart.find(p => p.id === productoId);
  cart = cart.filter(p => p.id !== productoId);
  saveCart(cart);
  mostrarToast(`Se eliminó ${item ? item.nombre : 'el producto'} del carrito.`);

  if (window.location.pathname.includes('carrito.html') || document.querySelector('.carrito-table')) {
    renderCarritoPage();
  }
}

// Renderiza la tabla y resumen en carrito.html
function renderCarritoPage() {
  const cart = getCart();
  const container = document.querySelector('.carrito-table');
  const countBadge = document.getElementById('carritoProductosCount');
  if (!container) return;

  const totalProductos = cart.length;
  const totalUnidades = cart.reduce((sum, item) => sum + item.cantidad, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const costoEnvio = totalProductos > 0 ? 6.00 : 0.00;
  
  // Descuento por cupón
  const cupon = localStorage.getItem(COUPON_STORAGE_KEY);
  const descuento = cupon === 'ESCOBAR10' ? (subtotal * 0.10) : 0.00;
  const total = subtotal + costoEnvio - descuento;

  if (countBadge) {
    countBadge.textContent = `${totalProductos} productos`;
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="p-5 text-center" role="status">
        <i class="fa-solid fa-cart-shopping mb-3" style="font-size: 48px; color: var(--color-text-muted);" aria-hidden="true"></i>
        <h3>Tu carrito está vacío</h3>
        <p class="text-muted">Parece que aún no has agregado productos a tu compra.</p>
        <a href="catalogo.html" class="btn btn-primary-custom mt-2">Explorar catálogo</a>
      </div>
    `;
  } else {
    let html = `
      <div class="carrito-header d-none d-md-flex">
        <span class="carrito-col-producto">PRODUCTO</span>
        <span class="carrito-col-precio">PRECIO UNIT.</span>
        <span class="carrito-col-cantidad">CANTIDAD</span>
        <span class="carrito-col-subtotal">SUBTOTAL</span>
        <span class="carrito-col-accion"></span>
      </div>
    `;

    cart.forEach(item => {
      const itemSubtotal = (item.precio * item.cantidad).toFixed(2);
      html += `
        <div class="carrito-item" data-id="${item.id}">
          <div class="carrito-col-producto d-flex align-items-center gap-3">
            <img src="${item.imagen}" alt="${item.nombre}" class="carrito-img">
            <div>
              <h3 class="carrito-nombre">${item.nombre}</h3>
              <p class="carrito-desc">${item.descripcion}</p>
            </div>
          </div>
          <span class="carrito-col-precio">S/ ${item.precio.toFixed(2)}</span>
          <div class="carrito-col-cantidad">
            <div class="cantidad-control">
              <button class="btn-qty" onclick="cambiarCantidad(${item.id}, -1)" aria-label="Disminuir cantidad de ${item.nombre}">−</button>
              <input type="number" value="${item.cantidad}" min="1" class="qty-input" aria-label="Cantidad de ${item.nombre}" readonly>
              <button class="btn-qty" onclick="cambiarCantidad(${item.id}, 1)" aria-label="Aumentar cantidad de ${item.nombre}">+</button>
            </div>
          </div>
          <span class="carrito-col-subtotal fw-bold">S/ ${itemSubtotal}</span>
          <button class="carrito-col-accion btn-eliminar" onclick="eliminarDelCarrito(${item.id})" aria-label="Eliminar ${item.nombre}">
            <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
          </button>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  // Actualizar resumen
  const resumenCard = document.querySelector('.resumen-card');
  if (resumenCard) {
    const subtotalEl = resumenCard.querySelector('.resumen-linea:nth-of-type(1) span:last-child');
    const envioEl = resumenCard.querySelector('.resumen-linea:nth-of-type(2) span:last-child');
    const descEl = resumenCard.querySelector('.resumen-linea:nth-of-type(3) span:last-child');
    const totalEl = resumenCard.querySelector('.resumen-total-precio');

    if (subtotalEl) subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
    if (envioEl) envioEl.textContent = `S/ ${costoEnvio.toFixed(2)}`;
    if (descEl) descEl.textContent = `S/ ${descuento.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `S/ ${total.toFixed(2)}`;
  }
}

// Aplicar cupón de descuento
function aplicarCupon() {
  const input = document.getElementById('inputCupon');
  if (!input) return;
  const codigo = input.value.trim().toUpperCase();
  if (codigo === 'ESCOBAR10') {
    localStorage.setItem(COUPON_STORAGE_KEY, 'ESCOBAR10');
    mostrarToast("¡Cupón del 10% aplicado con éxito!");
    renderCarritoPage();
  } else if (codigo === '') {
    localStorage.removeItem(COUPON_STORAGE_KEY);
    renderCarritoPage();
  } else {
    mostrarToast("Cupón inválido o expirado.", "danger");
  }
}

// Mensajes Toast accesibles
function mostrarToast(mensaje, tipo = "success") {
  let toast = document.getElementById('minimarketToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'minimarketToast';
    toast.className = 'toast-notificacion';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  const icon = tipo === "danger"
    ? '<i class="fa-solid fa-triangle-exclamation text-warning" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-circle-check text-success" aria-hidden="true"></i>';

  toast.innerHTML = `${icon} <span>${mensaje}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Auto-inicializar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  actualizarHeaderCarrito();
  if (window.location.pathname.includes('carrito.html') || document.querySelector('.carrito-table')) {
    renderCarritoPage();
  }
});

// Fallback accesible para imágenes externas que fallen al cargar
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img && img.tagName === 'IMG' && !img.dataset.fallbackApplied) {
    img.dataset.fallbackApplied = 'true';
    img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23eef5f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2323834B' font-family='Arial,sans-serif' font-size='14'%3EMinimarket Escobar%3C/text%3E%3C/svg%3E";
  }
}, true);
