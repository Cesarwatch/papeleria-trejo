// Claves compartidas
const PROFILE_KEY = 'elTintero_profile_v1';
const ORDERS_KEY = 'elTintero_orders_v1';
const CART_KEY = 'elTintero_cart_v1';

// Elementos del DOM
const avatarInput = document.getElementById('avatarInput');
const avatarPreview = document.getElementById('avatarPreview');
const removeAvatarBtn = document.getElementById('removeAvatar');
const profileForm = document.getElementById('profileForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const resetBtn = document.getElementById('resetBtn');
const logoutBtn = document.getElementById('logoutBtn');
const ordersList = document.getElementById('ordersList');

// Opcional: badge de carrito si existe en la UI
function loadCartFromStorage(){
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function updateCartBadge(){
  const cart = loadCartFromStorage();
  const totalItems = cart.reduce((s,i) => s + i.qty, 0);
  const badge = document.getElementById('cartBadge');
  if(badge) badge.textContent = totalItems > 0 ? totalItems : '';
}

// Datos de ejemplo para historial
const SAMPLE_ORDERS = [
  { id: 'ORD-1001', date: '2026-05-10', total: 12.20, items: 2 },
  { id: 'ORD-1002', date: '2026-04-28', total: 5.50, items: 1 }
];

// Utilidades de almacenamiento
function saveProfile(profile){
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
function loadProfile(){
  const raw = localStorage.getItem(PROFILE_KEY);
  if(!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function saveOrders(list){
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
}
function loadOrders(){
  const raw = localStorage.getItem(ORDERS_KEY);
  if(!raw) {
    saveOrders(SAMPLE_ORDERS);
    return SAMPLE_ORDERS.slice();
  }
  try { return JSON.parse(raw); } catch { return []; }
}

// Conversión de archivo a dataURL
function dataURLFromFile(file, cb){
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

// Renderizado del perfil
function renderProfile(){
  const p = loadProfile();
  if(!p) return;
  nameInput.value = p.name || '';
  emailInput.value = p.email || '';
  phoneInput.value = p.phone || '';
  addressInput.value = p.address || '';
  if(p.avatar){
    avatarPreview.src = p.avatar;
    avatarPreview.style.background = 'transparent';
  } else {
    avatarPreview.src = '';
    avatarPreview.style.background = '#fff';
  }
}

// Renderizado de pedidos
function renderOrders(){
  const orders = loadOrders();
  ordersList.innerHTML = '';
  if(orders.length === 0){
    ordersList.innerHTML = '<div style="color:var(--muted);padding:12px">No hay pedidos recientes.</div>';
    return;
  }
  orders.forEach(o => {
    const node = document.createElement('div');
    node.className = 'order-card';
    node.innerHTML = `
      <div class="order-info">
        <div class="order-id">${o.id}</div>
        <div class="order-meta">${o.date} · ${o.items} artículos</div>
      </div>
      <div class="order-total"><strong>$${o.total.toFixed(2)}</strong></div>
    `;
    ordersList.appendChild(node);
  });
}

// Eventos: avatar
if(avatarInput){
  avatarInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if(!file) return;
    dataURLFromFile(file, (dataUrl) => {
      avatarPreview.src = dataUrl;
      const profile = loadProfile() || {};
      profile.avatar = dataUrl;
      saveProfile(profile);
    });
  });
}

if(removeAvatarBtn){
  removeAvatarBtn.addEventListener('click', () => {
    const profile = loadProfile() || {};
    delete profile.avatar;
    saveProfile(profile);
    avatarPreview.src = '';
    avatarPreview.style.background = '#fff';
  });
}

// Formulario de perfil
if(profileForm){
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    if(!name || !email){
      alert('Por favor completa nombre y correo.');
      return;
    }
    const profile = loadProfile() || {};
    profile.name = name;
    profile.email = email;
    profile.phone = phoneInput.value.trim();
    profile.address = addressInput.value.trim();
    saveProfile(profile);
    alert('Perfil guardado.');
    renderProfile();
  });
}

if(resetBtn){
  resetBtn.addEventListener('click', () => {
    const p = loadProfile();
    if(!p) {
      profileForm.reset();
      avatarPreview.src = '';
      avatarPreview.style.background = '#fff';
      return;
    }
    nameInput.value = p.name || '';
    emailInput.value = p.email || '';
    phoneInput.value = p.phone || '';
    addressInput.value = p.address || '';
    avatarPreview.src = p.avatar || '';
    avatarPreview.style.background = p.avatar ? 'transparent' : '#fff';
  });
}

// Logout (simulado)
if(logoutBtn){
  logoutBtn.addEventListener('click', () => {
    alert('Sesión cerrada (simulado).');
  });
}

// Navegación rápida si hay botones con data-link
function attachNavButtons(){
  document.querySelectorAll('[data-link]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-link');
      if(target) window.location.href = target;
    });
  });
  // Botón rápido al carrito si existe
  document.querySelectorAll('[data-go="cart"]').forEach(b => {
    b.addEventListener('click', () => window.location.href = 'cart.html');
  });
}

// Sincronización entre pestañas: actualizar badge y pedidos si cambian
window.addEventListener('storage', (e) => {
  if(e.key === CART_KEY){
    updateCartBadge();
  }
  if(e.key === ORDERS_KEY){
    renderOrders();
  }
  if(e.key === PROFILE_KEY){
    renderProfile();
  }
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  // Si no hay perfil, crear uno de ejemplo para pruebas
  if(!loadProfile()){
    saveProfile({ name: 'Angel', email: 'angel@example.com', phone: '', address: '' });
  }
  // Si no hay pedidos, inicializar ejemplo
  if(!localStorage.getItem(ORDERS_KEY)){
    saveOrders(SAMPLE_ORDERS);
  }

  renderProfile();
  renderOrders();
  attachNavButtons();
  updateCartBadge();
});
// Este bloque interno de tu profile.js se acoplará perfecto al nuevo diseño css:
node.className = 'order-card'; //
node.innerHTML = `
  <div class="order-info">
    <div class="order-id">${o.id}</div> 
    <div class="order-meta">${o.date} · ${o.items} artículos</div>
  </div>
  <div class="order-total"><strong>$${o.total.toFixed(2)}</strong></div>
`; //