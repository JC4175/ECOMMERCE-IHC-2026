/* ============================================================
   MINIMARKET ESCOBAR — auth.js
   Gestión de sesión, autenticación, registro, roles y permisos
   ============================================================ */

const AUTH_USER_KEY = 'minimarket_escobar_user';
const AUTH_USERS_KEY = 'minimarket_escobar_users';

const ROLES_PERMISOS = {
  admin: ['dashboard', 'productos', 'pos', 'pedidos', 'inventario', 'usuarios', 'reportes'],
  empleado: ['dashboard', 'productos', 'pos', 'pedidos', 'inventario'],
  cliente: ['comprar', 'listas']
};

const DEFAULT_USERS = [
  {
    nombre: 'Administrador Escobar',
    email: 'admin@minimarketescobar.cl',
    telefono: '976000001',
    passwordHash: 'Admin2026!',
    rol: 'admin'
  },
  {
    nombre: 'José Carrasco',
    email: 'caja@minimarketescobar.cl',
    telefono: '976000002',
    passwordHash: 'Caja2026!',
    rol: 'empleado'
  },
  {
    nombre: 'Ana Escobar',
    email: 'ana.escobar@gmail.com',
    telefono: '987654321',
    passwordHash: 'Cliente2026!',
    rol: 'cliente'
  }
];

function isAdminPath() {
  return window.location.pathname.replace(/\\/g, '/').includes('/admin/');
}

function resolvePath(relativeFromRoot) {
  return isAdminPath() ? '../' + relativeFromRoot : relativeFromRoot;
}

function getRegisteredUsers() {
  const raw = localStorage.getItem(AUTH_USERS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.error('Error leyendo usuarios registrados', e);
    }
  }
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return [...DEFAULT_USERS];
}

function saveRegisteredUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const data = localStorage.getItem(AUTH_USER_KEY);
  if (!data) return null;
  try {
    const user = JSON.parse(data);
    if (!user || !user.email || !user.rol) return null;
    return user;
  } catch (e) {
    return null;
  }
}

function setCurrentUser(user) {
  const safeUser = {
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    permisos: ROLES_PERMISOS[user.rol] || ROLES_PERMISOS.cliente,
    loginAt: new Date().toISOString()
  };
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(safeUser));
  actualizarHeaderUsuario();
}

function hasPermission(permiso) {
  const user = getCurrentUser();
  if (!user) return false;
  const permisos = user.permisos || ROLES_PERMISOS[user.rol] || [];
  return permisos.includes(permiso);
}

function logout() {
  localStorage.removeItem(AUTH_USER_KEY);
  actualizarHeaderUsuario();
  window.location.href = resolvePath('login.html');
}

function requireStaffAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.replace(resolvePath('login.html?reason=auth_required'));
    return null;
  }
  if (user.rol !== 'admin' && user.rol !== 'empleado') {
    window.location.replace(resolvePath('index.html'));
    return null;
  }
  return user;
}

function mostrarFeedbackAuth(mensaje, tipo = 'danger') {
  const box = document.getElementById('authFeedback');
  if (box) {
    box.className = `alert alert-${tipo} mx-auto mb-4`;
    box.textContent = mensaje;
    box.focus?.();
    return;
  }
  if (typeof mostrarToast === 'function') {
    mostrarToast(mensaje, tipo === 'danger' ? 'danger' : 'success');
  }
}

function actualizarHeaderUsuario() {
  const user = getCurrentUser();
  const accountEl = document.querySelector('.header-account');
  if (!accountEl) return;

  const isStaff = user && (user.rol === 'admin' || user.rol === 'empleado');
  const firstName = user && user.nombre ? user.nombre.split(' ')[0] : '';

  accountEl.replaceChildren();
  const icon = document.createElement('i');
  icon.className = 'fa-regular fa-user me-2';
  icon.setAttribute('aria-hidden', 'true');

  const wrapper = document.createElement('div');
  const small = document.createElement('small');
  small.className = 'd-block text-muted';
  small.style.fontSize = '11px';

  const span = document.createElement('span');
  span.className = 'fw-semibold';
  span.style.fontSize = '14px';

  if (user) {
    small.textContent = `Hola, ${firstName}`;
    span.textContent = isStaff ? 'Panel Admin' : 'Mi cuenta';
    accountEl.href = isStaff ? resolvePath('admin/dashboard.html') : resolvePath('mis-listas.html');
    accountEl.setAttribute('aria-label', isStaff ? 'Ir al panel administrativo' : 'Ir a mi cuenta');
  } else {
    small.textContent = 'Hola, bienvenido';
    span.textContent = 'Mi cuenta';
    accountEl.href = resolvePath('login.html');
    accountEl.setAttribute('aria-label', 'Iniciar sesión o ir a mi cuenta');
  }

  wrapper.append(small, span);
  accountEl.append(icon, wrapper);
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const icon = btn ? btn.querySelector('i') : null;
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.className = 'fa-regular fa-eye-slash';
    if (btn) btn.setAttribute('aria-label', 'Ocultar contraseña');
  } else {
    input.type = 'password';
    if (icon) icon.className = 'fa-regular fa-eye';
    if (btn) btn.setAttribute('aria-label', 'Mostrar contraseña');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  getRegisteredUsers();
  actualizarHeaderUsuario();

  if (window.location.pathname.includes('login.html')) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') === 'auth_required') {
      mostrarFeedbackAuth('Debes iniciar sesión con una cuenta autorizada para acceder al panel.', 'warning');
    }
  }

  const showPassCheckbox = document.getElementById('showPass');
  if (showPassCheckbox) {
    showPassCheckbox.addEventListener('change', () => {
      const loginPass = document.getElementById('loginPassword');
      if (loginPass) {
        loginPass.type = showPassCheckbox.checked ? 'text' : 'password';
      }
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        mostrarFeedbackAuth('Por favor completa tu correo y contraseña.', 'danger');
        return;
      }

      const users = getRegisteredUsers();
      const found = users.find(
        (u) => u.email.toLowerCase() === email && u.passwordHash === password
      );

      if (!found) {
        mostrarFeedbackAuth('Correo electrónico o contraseña incorrectos.', 'danger');
        return;
      }

      setCurrentUser(found);
      if (found.rol === 'admin' || found.rol === 'empleado') {
        window.location.href = resolvePath('admin/dashboard.html');
      } else {
        window.location.href = resolvePath('index.html');
      }
    });
  }

  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombres = document.getElementById('regNombres').value.trim();
      const apellidos = document.getElementById('regApellidos').value.trim();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const telefono = document.getElementById('regTelefono').value.trim();
      const password = document.getElementById('regPassword').value;
      const passwordConfirm = document.getElementById('regPasswordConfirm').value;
      const acceptTerms = document.getElementById('acceptTerms').checked;

      if (!nombres || !apellidos || !email || !telefono) {
        mostrarFeedbackAuth('Completa todos los campos obligatorios del registro.', 'danger');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        mostrarFeedbackAuth('Ingresa un correo electrónico válido.', 'danger');
        return;
      }

      if (!/^[0-9+\-\s]{7,15}$/.test(telefono)) {
        mostrarFeedbackAuth('Ingresa un número de teléfono válido.', 'danger');
        return;
      }

      if (password.length < 8) {
        mostrarFeedbackAuth('La contraseña debe tener al menos 8 caracteres.', 'danger');
        return;
      }

      if (password !== passwordConfirm) {
        mostrarFeedbackAuth('Las contraseñas no coinciden.', 'danger');
        return;
      }

      if (!acceptTerms) {
        mostrarFeedbackAuth('Debes aceptar los términos y condiciones para crear tu cuenta.', 'danger');
        return;
      }

      const users = getRegisteredUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        mostrarFeedbackAuth('Ya existe una cuenta registrada con ese correo electrónico.', 'danger');
        return;
      }

      const newUser = {
        nombre: `${nombres} ${apellidos}`,
        email,
        telefono,
        passwordHash: password,
        rol: 'cliente'
      };

      users.push(newUser);
      saveRegisteredUsers(users);
      setCurrentUser(newUser);
      mostrarFeedbackAuth('¡Cuenta creada exitosamente! Redirigiendo...', 'success');
      setTimeout(() => {
        window.location.href = resolvePath('index.html');
      }, 800);
    });
  }
});
