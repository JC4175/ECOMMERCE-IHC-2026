/* ============================================================
   MINIMARKET ESCOBAR — catalog.js
   Filtros, ordenamiento, búsqueda y renderizado del catálogo
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('productosGrid');
  if (!grid || typeof PRODUCTOS_DATA === 'undefined') return;

  const searchInput = document.getElementById('searchProductos');
  const priceRange = document.getElementById('precioRange');
  const sortSelect = document.querySelector('.catalogo-control select');
  const limpiarBtn = document.getElementById('limpiarFiltros');

  // Leer categoría desde URL si existe (ej: catalogo.html?cat=frutas)
  const urlParams = new URLSearchParams(window.location.search);
  let categoriaActiva = urlParams.get('cat') || 'todos';

  // Si vino por URL, marcar el input correspondiente
  if (categoriaActiva !== 'todos') {
    const radio = document.querySelector(`input[name="cat"][value="${categoriaActiva}"]`);
    if (radio) radio.checked = true;
    const todosRadio = document.querySelector('input[name="categoria"][value="todos"]');
    if (todosRadio) todosRadio.checked = false;
  }

  function getFiltros() {
    const busqueda = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const maxPrecio = priceRange ? parseFloat(priceRange.value) : 100;
    
    // Categorías seleccionadas
    const catCheckboxes = Array.from(document.querySelectorAll('input[name="cat"]:checked')).map(el => el.value);
    const soloStockEl = document.querySelector('input[name="disp"][value="stock"]');
    const soloStock = soloStockEl ? soloStockEl.checked : false;
    const soloOfertasEl = document.querySelector('input[name="disp"][value="ofertas"]');
    const soloOfertas = soloOfertasEl ? soloOfertasEl.checked : false;

    return { busqueda, maxPrecio, catCheckboxes, soloStock, soloOfertas };
  }

  function renderizarProductos() {
    const { busqueda, maxPrecio, catCheckboxes, soloStock, soloOfertas } = getFiltros();

    let filtrados = PRODUCTOS_DATA.filter(prod => {
      // Filtro búsqueda
      if (busqueda && !prod.nombre.toLowerCase().includes(busqueda) && !prod.categoriaNombre.toLowerCase().includes(busqueda)) {
        return false;
      }
      // Filtro precio
      if (prod.precio > maxPrecio) {
        return false;
      }
      // Filtro categorías
      if (catCheckboxes.length > 0 && !catCheckboxes.includes(prod.categoria)) {
        return false;
      }
      // Filtro stock
      if (soloStock && !prod.enStock) {
        return false;
      }
      // Filtro ofertas
      if (soloOfertas && !prod.oferta) {
        return false;
      }
      return true;
    });

    // Ordenamiento
    const orden = sortSelect ? sortSelect.value : 'Recomendados';
    if (orden === 'Menor precio') {
      filtrados.sort((a, b) => a.precio - b.precio);
    } else if (orden === 'Mayor precio') {
      filtrados.sort((a, b) => b.precio - a.precio);
    }

    if (filtrados.length === 0) {
      grid.innerHTML = `
        <div class="col-12 text-center p-5" role="status">
          <i class="fa-solid fa-box-open mb-3" style="font-size:42px; color:var(--color-text-muted);" aria-hidden="true"></i>
          <h3>No encontramos productos</h3>
          <p class="text-muted">Prueba cambiando tus filtros o buscando con otra palabra.</p>
          <a href="catalogo.html" class="btn btn-outline-success btn-sm mt-2">Ver todo el catálogo</a>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtrados.map(prod => `
      <div class="col-6 col-md-4 col-xl-3">
        <div class="card-producto">
          <div class="card-producto-img">
            ${prod.descuento ? `<span class="badge-descuento">${prod.descuento}</span>` : ''}
            ${!prod.enStock ? `<span class="badge-sin-stock">Sin stock</span>` : ''}
            <button class="btn-favorito" onclick="toggleFavorito(this, ${prod.id})" aria-label="Guardar ${prod.nombre} en favoritos"><i class="fa-regular fa-heart" aria-hidden="true"></i></button>
            <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
          </div>
          <div class="card-producto-body">
            <span class="card-producto-cat">${prod.categoriaNombre.toUpperCase()}</span>
            <h3 class="card-producto-nombre">${prod.nombre}</h3>
            <p class="card-producto-desc">${prod.descripcion}</p>
            <div class="card-producto-precio">
              <span class="precio-actual">S/ ${prod.precio.toFixed(2)}</span>
              ${prod.precioAnterior ? `<span class="precio-anterior">S/${prod.precioAnterior.toFixed(2)}</span>` : ''}
            </div>
            <div class="card-producto-cantidad">
              <span style="font-size:12px;">Cantidad</span>
              <div class="cantidad-control">
                <button class="btn-qty" onclick="ajustarQtyCard(this, -1)" aria-label="Disminuir cantidad de ${prod.nombre}">−</button>
                <input type="number" value="1" min="1" class="qty-input" id="qty-card-${prod.id}" aria-label="Cantidad de ${prod.nombre}">
                <button class="btn-qty" onclick="ajustarQtyCard(this, 1)" aria-label="Aumentar cantidad de ${prod.nombre}">+</button>
              </div>
            </div>
            <button class="btn btn-agregar" onclick="agregarConQty(${prod.id})" ${!prod.enStock ? 'disabled' : ''}>
              <i class="fa-solid fa-plus me-1" aria-hidden="true"></i> ${prod.enStock ? 'Agregar al carrito' : 'Agotado'}
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Event listeners
  if (searchInput) searchInput.addEventListener('input', renderizarProductos);
  if (priceRange) priceRange.addEventListener('input', renderizarProductos);
  if (sortSelect) sortSelect.addEventListener('change', renderizarProductos);

  document.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(input => {
    input.addEventListener('change', renderizarProductos);
  });

  if (limpiarBtn) {
    limpiarBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (priceRange) priceRange.value = 100;
      document.querySelectorAll('input[name="cat"]').forEach(cb => cb.checked = false);
      const todosRadio = document.querySelector('input[name="categoria"][value="todos"]');
      if (todosRadio) todosRadio.checked = true;
      renderizarProductos();
    });
  }

  // Render inicial
  renderizarProductos();
});

function ajustarQtyCard(btn, delta) {
  const container = btn.closest('.cantidad-control');
  const input = container.querySelector('.qty-input');
  if (input) {
    let val = parseInt(input.value, 10) || 1;
    val = Math.max(1, val + delta);
    input.value = val;
  }
}

function agregarConQty(prodId) {
  const input = document.getElementById(`qty-card-${prodId}`);
  const qty = input ? parseInt(input.value, 10) : 1;
  agregarAlCarrito(prodId, qty);
}

function toggleFavorito(btn, prodId) {
  btn.classList.toggle('favorito-activo');
  const icon = btn.querySelector('i');
  if (btn.classList.contains('favorito-activo')) {
    icon.className = 'fa-solid fa-heart text-danger';
    mostrarToast("Producto guardado en tus favoritos.");
  } else {
    icon.className = 'fa-regular fa-heart';
  }
}
