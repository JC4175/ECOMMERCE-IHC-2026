/* ============================================================
   MINIMARKET ESCOBAR — checkout.js
   Lógica del proceso de compra, entrega, validaciones y pago
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutResumen();
  setupEntregaToggle();
  setupPagoValidation();
  renderPagoExitoso();
});

// Renderiza el resumen dinámico en checkout.html y pago.html
function renderCheckoutResumen() {
  const container = document.querySelector('.resumen-productos');
  if (!container || typeof getCart !== 'function') return;

  const cart = getCart();
  const entregaDelivery = document.getElementById('entregaDelivery');
  const esDelivery = entregaDelivery ? entregaDelivery.checked : true;
  const costoEnvio = esDelivery ? 6.00 : 0.00;

  const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const total = subtotal + costoEnvio;

  // Renderizar items
  container.innerHTML = cart.map(item => `
    <div class="resumen-producto">
      <img src="${item.imagen}" alt="${item.nombre}">
      <div class="resumen-producto-info">
        <strong>${item.nombre}</strong>
        <small class="d-block text-muted">${item.descripcion}</small>
        <small class="text-muted">${item.cantidad} × S/ ${item.precio.toFixed(2)}</small>
      </div>
      <span class="fw-bold">S/ ${(item.precio * item.cantidad).toFixed(2)}</span>
    </div>
  `).join('');

  // Actualizar subtotales
  const subtotalEl = document.querySelector('.resumen-linea:nth-of-type(1) span:last-child');
  const envioEl = document.querySelector('.resumen-linea:nth-of-type(2) span:last-child');
  const totalEl = document.querySelector('.resumen-total-precio');

  if (subtotalEl) subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
  if (envioEl) envioEl.textContent = `S/ ${costoEnvio.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `S/ ${total.toFixed(2)}`;
}

// Configura cambio entre Delivery y Recojo en tienda
function setupEntregaToggle() {
  const deliveryRadio = document.getElementById('entregaDelivery');
  const retiroRadio = document.getElementById('entregaRetiro');
  const direccionSection = document.querySelectorAll('.checkout-section')[1]; // Dirección de entrega

  if (!deliveryRadio || !retiroRadio) return;

  function actualizarEntrega() {
    const options = document.querySelectorAll('.entrega-option');
    options.forEach(opt => opt.classList.remove('selected'));

    if (deliveryRadio.checked) {
      deliveryRadio.closest('.entrega-option').classList.add('selected');
      if (direccionSection) direccionSection.style.display = 'block';
    } else {
      retiroRadio.closest('.entrega-option').classList.add('selected');
      if (direccionSection) direccionSection.style.display = 'none';
    }
    renderCheckoutResumen();
  }

  deliveryRadio.addEventListener('change', actualizarEntrega);
  retiroRadio.addEventListener('change', actualizarEntrega);
}

// Validación y procesamiento de pago
function setupPagoValidation() {
  const formPago = document.getElementById('formTarjeta');
  const btnConfirmar = document.querySelector('a[href="pago-exitoso.html"]');

  if (btnConfirmar) {
    btnConfirmar.addEventListener('click', (e) => {
      const cart = getCart();
      if (cart.length === 0) {
        e.preventDefault();
        alert("Tu carrito está vacío. Agrega productos antes de continuar.");
        window.location.href = 'catalogo.html';
        return;
      }

      // Guardar pedido completado
      const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
      const pedido = {
        numero: "ME-2026-" + Math.floor(100000 + Math.random() * 900000),
        fecha: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
        items: cart,
        subtotal: subtotal,
        costoEnvio: 6.00,
        total: subtotal + 6.00,
        cliente: "Ana Escobar",
        direccion: "Av. Los Jardines 123, Dpto. 201, San Juan de Lurigancho, Lima",
        metodoPago: "Tarjeta · terminada en 4242"
      };

      localStorage.setItem('minimarket_ultimo_pedido', JSON.stringify(pedido));
      // Limpiar carrito tras compra exitosa
      localStorage.removeItem(CART_STORAGE_KEY);
    });
  }
}

// Renderiza datos dinámicos en pago-exitoso.html
function renderPagoExitoso() {
  const pedidoData = localStorage.getItem('minimarket_ultimo_pedido');
  if (!pedidoData || !window.location.pathname.includes('pago-exitoso.html')) return;

  try {
    const pedido = JSON.parse(pedidoData);
    const numEl = document.querySelector('.pago-exitoso-card p.fw-bold');
    if (numEl) numEl.textContent = `Pedido N.° ${pedido.numero}`;

    const totalEl = document.querySelector('.resumen-total-precio');
    if (totalEl) totalEl.textContent = `S/ ${pedido.total.toFixed(2)}`;

    const tbody = document.querySelector('.table tbody');
    if (tbody && pedido.items) {
      tbody.innerHTML = pedido.items.map(item => `
        <tr>
          <td class="fw-semibold">${item.nombre}</td>
          <td class="text-muted">${item.cantidad} unidades</td>
          <td class="text-end fw-bold">S/ ${(item.precio * item.cantidad).toFixed(2)}</td>
        </tr>
      `).join('');
    }
  } catch (e) {
    console.error("Error cargando pedido exitoso", e);
  }
}
