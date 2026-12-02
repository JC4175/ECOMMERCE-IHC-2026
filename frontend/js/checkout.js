/* ============================================================
   MINIMARKET ESCOBAR — checkout.js
   Flujo completo: checkout -> pago -> confirmación
   ============================================================ */

const CHECKOUT_STORAGE_KEY = 'minimarket_checkout_data';
const LAST_ORDER_KEY = 'minimarket_ultimo_pedido';
const ORDERS_HISTORY_KEY = 'minimarket_pedidos_historial';

document.addEventListener('DOMContentLoaded', () => {
  prefillCheckoutForm();
  renderCheckoutResumen();
  setupEntregaToggle();
  setupCheckoutContinue();
  setupPagoMethodToggle();
  renderPagoDireccion();
  setupPagoValidation();
  renderPagoExitoso();
});

function getCheckoutData() {
  const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Error leyendo checkout data', e);
    }
  }
  return {
    nombres: 'Ana',
    apellidos: 'Escobar',
    telefono: '987654321',
    email: 'ana.escobar@gmail.com',
    departamento: 'Cajamarca',
    provincia: 'Cajamarca',
    distrito: 'Cajamarca Centro',
    direccion: 'Av. Los Jardines 123, Dpto. 201',
    referencia: 'Frente al parque',
    metodoEntrega: 'delivery',
    costoEnvio: 6.00
  };
}

function getSelectedEnvioCost() {
  const entregaRetiro = document.getElementById('entregaRetiro');
  const entregaDelivery = document.getElementById('entregaDelivery');
  if (entregaRetiro && entregaRetiro.checked) return 0.00;
  if (entregaDelivery && entregaDelivery.checked) {
    const distritoEl = document.getElementById('chkDistrito');
    if (distritoEl && distritoEl.value === 'Baños del Inca') return 7.00;
    if (distritoEl && distritoEl.value === 'Cajamarca') return 5.00;
    return 6.00;
  }
  const saved = getCheckoutData();
  return saved.metodoEntrega === 'retiro' ? 0.00 : (Number(saved.costoEnvio) || 6.00);
}

function prefillCheckoutForm() {
  if (!window.location.pathname.includes('checkout.html')) return;
  const user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
  const saved = getCheckoutData();

  const nombresEl = document.getElementById('chkNombres');
  const apellidosEl = document.getElementById('chkApellidos');
  const emailEl = document.getElementById('chkEmail');
  const telEl = document.getElementById('chkTelefono');
  const dirEl = document.getElementById('chkDireccion');
  const refEl = document.getElementById('chkReferencia');

  if (user && user.nombre && nombresEl && !nombresEl.value) {
    const parts = user.nombre.split(' ');
    nombresEl.value = parts[0] || '';
    if (apellidosEl && !apellidosEl.value) apellidosEl.value = parts.slice(1).join(' ');
  } else if (nombresEl && !nombresEl.value && saved.nombres) {
    nombresEl.value = saved.nombres;
    if (apellidosEl && !apellidosEl.value) apellidosEl.value = saved.apellidos || '';
  }

  if (emailEl && !emailEl.value) emailEl.value = (user && user.email) || saved.email || '';
  if (telEl && !telEl.value) telEl.value = saved.telefono || '';
  if (dirEl && !dirEl.value) dirEl.value = saved.direccion || '';
  if (refEl && !refEl.value) refEl.value = saved.referencia || '';
}

function renderCheckoutResumen() {
  const container = document.querySelector('.resumen-productos');
  if (!container || typeof getCart !== 'function') return;

  const cart = getCart();
  const costoEnvio = cart.length > 0 ? getSelectedEnvioCost() : 0.00;
  const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const cupon = (typeof COUPON_STORAGE_KEY !== 'undefined') ? localStorage.getItem(COUPON_STORAGE_KEY) : null;
  const descuento = cupon === 'ESCOBAR10' ? subtotal * 0.10 : 0.00;
  const total = Math.max(0, subtotal + costoEnvio - descuento);

  const countText = document.querySelector('.resumen-card > p.text-muted');
  if (countText) {
    const totalUnidades = cart.reduce((sum, item) => sum + item.cantidad, 0);
    countText.textContent = `${cart.length} productos · ${totalUnidades} unidades`;
  }

  if (cart.length === 0) {
    container.innerHTML = '<p class="text-muted py-3 mb-0">Tu carrito está vacío.</p>';
  } else {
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
  }

  const lineas = document.querySelectorAll('.resumen-card .resumen-linea');
  if (lineas[0]) lineas[0].querySelector('span:last-child').textContent = `S/ ${subtotal.toFixed(2)}`;
  if (lineas[1]) {
    lineas[1].querySelector('span:first-child').textContent = costoEnvio === 0 ? 'Costo de envío · Recojo en tienda' : 'Costo de envío · Delivery';
    lineas[1].querySelector('span:last-child').textContent = `S/ ${costoEnvio.toFixed(2)}`;
  }
  if (lineas[2]) lineas[2].querySelector('span:last-child').textContent = `S/ ${descuento.toFixed(2)}`;

  const totalEl = document.querySelector('.resumen-total-precio');
  if (totalEl) totalEl.textContent = `S/ ${total.toFixed(2)}`;
}

function setupEntregaToggle() {
  const deliveryRadio = document.getElementById('entregaDelivery');
  const retiroRadio = document.getElementById('entregaRetiro');
  const distritoEl = document.getElementById('chkDistrito');
  const direccionSection = document.querySelectorAll('.checkout-section')[1];

  if (!deliveryRadio || !retiroRadio) return;

  function actualizarEntrega() {
    document.querySelectorAll('.entrega-option').forEach(opt => opt.classList.remove('selected'));
    if (deliveryRadio.checked) {
      deliveryRadio.closest('.entrega-option').classList.add('selected');
      if (direccionSection) direccionSection.style.display = 'block';
    } else {
      retiroRadio.closest('.entrega-option').classList.add('selected');
      if (direccionSection) direccionSection.style.display = 'none';
    }
    const precioEntregaEl = document.querySelector('.entrega-precio');
    if (precioEntregaEl) {
      const cost = getSelectedEnvioCost();
      precioEntregaEl.textContent = `S/ ${(deliveryRadio.checked ? cost : 6.00).toFixed(2)}`;
    }
    renderCheckoutResumen();
  }

  deliveryRadio.addEventListener('change', actualizarEntrega);
  retiroRadio.addEventListener('change', actualizarEntrega);
  if (distritoEl) distritoEl.addEventListener('change', actualizarEntrega);
}

function setupCheckoutContinue() {
  if (!window.location.pathname.includes('checkout.html')) return;
  const btnPago = document.querySelector('a[href="pago.html"]');
  if (!btnPago) return;

  btnPago.addEventListener('click', (e) => {
    const cart = (typeof getCart === 'function') ? getCart() : [];
    if (cart.length === 0) {
      e.preventDefault();
      if (typeof mostrarToast === 'function') mostrarToast('Tu carrito está vacío.', 'danger');
      return;
    }

    const nombres = (document.getElementById('chkNombres')?.value || '').trim();
    const apellidos = (document.getElementById('chkApellidos')?.value || '').trim();
    const telefono = (document.getElementById('chkTelefono')?.value || '').trim();
    const email = (document.getElementById('chkEmail')?.value || '').trim();
    const esDelivery = document.getElementById('entregaDelivery')?.checked ?? true;
    const departamento = document.getElementById('chkDepartamento')?.value || 'Cajamarca';
    const provincia = document.getElementById('chkProvincia')?.value || 'Cajamarca';
    const distrito = document.getElementById('chkDistrito')?.value || 'Cajamarca';
    const direccion = (document.getElementById('chkDireccion')?.value || '').trim();
    const referencia = (document.getElementById('chkReferencia')?.value || '').trim();

    if (!nombres || !apellidos || !telefono || !email) {
      e.preventDefault();
      if (typeof mostrarToast === 'function') mostrarToast('Completa tus datos personales para continuar.', 'danger');
      return;
    }

    if (esDelivery && !direccion) {
      e.preventDefault();
      if (typeof mostrarToast === 'function') mostrarToast('Ingresa tu dirección de entrega.', 'danger');
      return;
    }

    const checkoutData = {
      nombres,
      apellidos,
      telefono,
      email,
      departamento,
      provincia,
      distrito,
      direccion: esDelivery ? direccion : 'Recojo en tienda · Minimarket Escobar, Cajamarca',
      referencia: esDelivery ? referencia : 'Retiro en mostrador',
      metodoEntrega: esDelivery ? 'delivery' : 'retiro',
      costoEnvio: getSelectedEnvioCost()
    };

    localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(checkoutData));
  });
}

function renderPagoDireccion() {
  if (!window.location.pathname.includes('pago.html')) return;
  const infoBox = document.getElementById('pagoDireccionResumen');
  if (!infoBox) return;

  const data = getCheckoutData();
  const envioTexto = data.metodoEntrega === 'retiro'
    ? 'Recojo en tienda · Gratis'
    : `Delivery · S/ ${Number(data.costoEnvio || 6).toFixed(2)}`;

  infoBox.innerHTML = `
    <strong>${data.nombres} ${data.apellidos}</strong> · ${data.direccion}<br>
    ${data.distrito}, ${data.provincia}${data.referencia ? ' · ' + data.referencia : ''}<br>
    <strong class="text-success">${envioTexto}</strong><br>
    <small class="text-muted">Contacto: ${data.telefono} · ${data.email}</small>
  `;
}

function setupPagoMethodToggle() {
  if (!window.location.pathname.includes('pago.html')) return;
  const cards = document.querySelectorAll('.pago-option-card');
  const radios = document.querySelectorAll('input[name="metodoPago"]');
  const formTarjeta = document.getElementById('formTarjeta');
  const panelDigital = document.getElementById('panelPagoDigital');
  const panelEfectivo = document.getElementById('panelPagoEfectivo');
  const resumenMetodo = document.getElementById('resumenMetodoSeleccionado');

  if (!cards.length) return;

  const labels = {
    tarjeta: 'Tarjeta · crédito o débito',
    yape: 'Yape · billetera digital',
    plin: 'Plin · billetera digital',
    efectivo: 'Efectivo contra entrega'
  };

  function updateMethodUI(val) {
    cards.forEach(c => {
      const r = c.querySelector('input[name="metodoPago"]');
      c.classList.toggle('selected', r && r.value === val);
    });
    if (formTarjeta) formTarjeta.classList.toggle('d-none', val !== 'tarjeta');
    if (panelDigital) panelDigital.classList.toggle('d-none', val !== 'yape' && val !== 'plin');
    if (panelEfectivo) panelEfectivo.classList.toggle('d-none', val !== 'efectivo');
    if (resumenMetodo) resumenMetodo.textContent = labels[val] || labels.tarjeta;
  }

  cards.forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      const radio = card.querySelector('input[name="metodoPago"]');
      if (radio) {
        radio.checked = true;
        updateMethodUI(radio.value);
      }
    });
  });

  radios.forEach(r => {
    r.addEventListener('change', () => updateMethodUI(r.value));
  });
}

function setupPagoValidation() {
  if (!window.location.pathname.includes('pago.html')) return;
  const btnConfirmar = document.querySelector('a[href="pago-exitoso.html"]');
  if (!btnConfirmar) return;

  btnConfirmar.addEventListener('click', (e) => {
    const cart = (typeof getCart === 'function') ? getCart() : [];
    if (cart.length === 0) {
      e.preventDefault();
      if (typeof mostrarToast === 'function') mostrarToast('Tu carrito está vacío.', 'danger');
      setTimeout(() => { window.location.href = 'catalogo.html'; }, 800);
      return;
    }

    const selectedRadio = document.querySelector('input[name="metodoPago"]:checked');
    const metodo = selectedRadio ? selectedRadio.value : 'tarjeta';
    const checkoutData = getCheckoutData();
    const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const cupon = (typeof COUPON_STORAGE_KEY !== 'undefined') ? localStorage.getItem(COUPON_STORAGE_KEY) : null;
    const descuento = cupon === 'ESCOBAR10' ? subtotal * 0.10 : 0.00;
    const costoEnvio = checkoutData.metodoEntrega === 'retiro' ? 0.00 : Number(checkoutData.costoEnvio || 6.00);
    const total = Math.max(0, subtotal + costoEnvio - descuento);

    let metodoLabel = 'Tarjeta · crédito o débito';
    if (metodo === 'tarjeta') {
      const num = (document.getElementById('numTarjeta')?.value || '').replace(/\s+/g, '');
      const last4 = num.length >= 4 ? num.slice(-4) : '4242';
      metodoLabel = `Tarjeta · terminada en ${last4}`;
    } else if (metodo === 'yape') {
      metodoLabel = 'Yape · pago digital';
    } else if (metodo === 'plin') {
      metodoLabel = 'Plin · pago digital';
    } else if (metodo === 'efectivo') {
      metodoLabel = 'Efectivo contra entrega';
    }

    const pedido = {
      numero: 'ME-2026-' + Math.floor(100000 + Math.random() * 900000),
      fecha: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
      items: cart,
      subtotal,
      costoEnvio,
      descuento,
      total,
      cliente: `${checkoutData.nombres} ${checkoutData.apellidos}`,
      direccion: `${checkoutData.direccion}, ${checkoutData.distrito}`,
      referencia: checkoutData.referencia || '',
      metodoEntrega: checkoutData.metodoEntrega,
      metodoPago: metodoLabel
    };

    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(pedido));

    try {
      const hist = JSON.parse(localStorage.getItem(ORDERS_HISTORY_KEY) || '[]');
      hist.unshift(pedido);
      localStorage.setItem(ORDERS_HISTORY_KEY, JSON.stringify(hist.slice(0, 20)));
    } catch (err) {
      console.error('Error guardando historial de pedidos', err);
    }

    if (typeof CART_STORAGE_KEY !== 'undefined') localStorage.removeItem(CART_STORAGE_KEY);
    if (typeof COUPON_STORAGE_KEY !== 'undefined') localStorage.removeItem(COUPON_STORAGE_KEY);
  });
}

function renderPagoExitoso() {
  if (!window.location.pathname.includes('pago-exitoso.html')) return;
  const pedidoData = localStorage.getItem(LAST_ORDER_KEY);
  if (!pedidoData) return;

  try {
    const pedido = JSON.parse(pedidoData);
    const numEl = document.getElementById('pedidoNumero');
    if (numEl) numEl.textContent = `Pedido N.° ${pedido.numero}`;

    const entregaEl = document.getElementById('pedidoDireccionInfo');
    if (entregaEl) {
      entregaEl.innerHTML = `
        <h3 class="fw-semibold">Dirección de entrega</h3>
        <p class="fw-bold mb-1">${pedido.cliente}</p>
        <p class="mb-0">${pedido.direccion}${pedido.referencia ? '<br>' + pedido.referencia : ''}</p>
      `;
    }

    const pagoEl = document.getElementById('pedidoPagoInfo');
    if (pagoEl) {
      const envioTxt = pedido.metodoEntrega === 'retiro' ? 'Recojo en tienda · Gratis' : `Delivery · S/ ${Number(pedido.costoEnvio).toFixed(2)}`;
      pagoEl.innerHTML = `
        <h3 class="fw-semibold">Método de pago</h3>
        <p class="fw-bold mb-1 text-decoration-underline">${pedido.metodoPago}</p>
        <p class="mb-0">${envioTxt}<br><small class="text-muted">Confirmación de pedido registrada en el prototipo.</small></p>
      `;
    }

    const countEl = document.getElementById('pedidoResumenCount');
    if (countEl && Array.isArray(pedido.items)) {
      const unidades = pedido.items.reduce((s, i) => s + i.cantidad, 0);
      countEl.textContent = `${pedido.items.length} productos · ${unidades} unidades`;
    }

    const tbody = document.querySelector('.table tbody');
    if (tbody && Array.isArray(pedido.items)) {
      tbody.innerHTML = pedido.items.map(item => `
        <tr>
          <td class="fw-semibold">${item.nombre}</td>
          <td class="text-muted">${item.cantidad} un.</td>
          <td class="text-end fw-bold">S/ ${(item.precio * item.cantidad).toFixed(2)}</td>
        </tr>
      `).join('');
    }

    const subEl = document.getElementById('pedidoSubtotal');
    const envEl = document.getElementById('pedidoEnvio');
    const descEl = document.getElementById('pedidoDescuento');
    const totalEl = document.querySelector('.resumen-total-precio');

    if (subEl) subEl.textContent = `S/ ${Number(pedido.subtotal).toFixed(2)}`;
    if (envEl) envEl.textContent = `S/ ${Number(pedido.costoEnvio).toFixed(2)}`;
    if (descEl) descEl.textContent = `S/ ${Number(pedido.descuento || 0).toFixed(2)}`;
    if (totalEl) totalEl.textContent = `S/ ${Number(pedido.total).toFixed(2)}`;
  } catch (e) {
    console.error('Error cargando pedido exitoso', e);
  }
}
