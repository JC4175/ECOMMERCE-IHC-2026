

const AUTH_USER_KEY = 'minimarket_escobar_user';

// Iniciar sesión rápida para pruebas de prototipo y roles (RF01 y RN12)
function loginRapido(rol) {
  if (rol === 'admin') {
    setCurrentUser({
      nombre: "El Admin",
      email: "admin@minimarketescobar.cl",
      rol: "admin"
    });
    alert("¡Bienvenido Administrador! Redirigiendo al panel de control.");
    window.location.href = 'admin/dashboard.html';
  } else if (rol === 'empleado') {
    setCurrentUser({
      nombre: "José Carrasco",
      email: "caja@minimarketescobar.cl",
      rol: "empleado"
    });
    alert("¡Bienvenido al sistema de caja/tienda! Redirigiendo al Dashboard.");
    window.location.href = 'admin/dashboard.html';
  } else {
    setCurrentUser({
      nombre: "Ana Escobar",
      email: "ana.escobar@gmail.com",
      rol: "cliente"
    });
    alert("¡Bienvenida Ana Escobar! Sesión iniciada.");
    window.location.href = 'index.html';
  }
}

function getCurrentUser() {
  const data = localStorage.getItem(AUTH_USER_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return null;
    }
  }
  return null;
}

function setCurrentUser(user) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  actualizarHeaderUsuario();
}

function logout() {
  localStorage.removeItem(AUTH_USER_KEY);
  actualizarHeaderUsuario();
  window.location.href = 'index.html';
}

function actualizarHeaderUsuario() {
  const user = getCurrentUser();
  const accountEl = document.querySelector('.header-account');
  if (!accountEl) return;

  if (user) {
    accountEl.innerHTML = `
      <i class="fa-regular fa-user me-2"></i>
      <div>
        <small class="d-block text-muted" style="font-size:11px;">Hola, ${user.nombre.split(' ')[0]}</small>
        <span class="fw-semibold" style="font-size:14px;">${user.rol === 'admin' ? 'Panel Admin' : 'Mi cuenta'}</span>
      </div>
    `;
    accountEl.href = user.rol === 'admin' ? 'admin/dashboard.html' : 'mis-listas.html';
  } else {
    accountEl.innerHTML = `
      <i class="fa-regular fa-user me-2"></i>
      <div>
        <small class="d-block text-muted" style="font-size:11px;">Hola, bienvenido</small>
        <span class="fw-semibold" style="font-size:14px;">Mi cuenta</span>
      </div>
    `;
    accountEl.href = 'login.html';
  }
}

// Toggle ver / ocultar contraseña
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const icon = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-regular fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-regular fa-eye';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  actualizarHeaderUsuario();


  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        alert("Por favor completa todos los campos.");
        return;
      }

      // Si es admin
      if (email.toLowerCase().includes('admin')) {
        setCurrentUser({
          nombre: "Administrador Escobar",
          email: email,
          rol: "admin"
        });
        window.location.href = 'admin/dashboard.html';
      } else {
        // Cliente
        setCurrentUser({
          nombre: "Ana Escobar",
          email: email,
          rol: "cliente"
        });
        window.location.href = 'index.html';
      }
    });
  }

  // Register form handler
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombres = document.getElementById('regNombres').value.trim();
      const apellidos = document.getElementById('regApellidos').value.trim();
      const email = document.getElementById('regEmail').value.trim();

      setCurrentUser({
        nombre: `${nombres} ${apellidos}`,
        email: email,
        rol: "cliente"
      });

      alert("¡Cuenta creada exitosamente! Bienvenido a Minimarket Escobar.");
      window.location.href = 'index.html';
    });
  }
});
