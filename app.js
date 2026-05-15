/* ===== DATA ===== */
const WORDS = ['Local', 'Fast', 'Fresh', 'Swadeshi'];
let wordIdx = 0;

const PRODUCTS_DEFAULT = [
  { id:1, name:'Dabur Red Paste', vendor:'Ravi Kirana Store', area:'Sector 14, Gandhinagar', price:55, mrp:95, weight:'200 g', category:'Care', localAlt:'Colgate alternative', rating:4.8, stock:18, image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=500&q=80' },
  { id:2, name:'Patanjali Kanti Soap', vendor:'Patel General Store', area:'Ring Road, Ahmedabad', price:39, mrp:85, weight:'150 g', category:'Care', localAlt:'Dove alternative', rating:4.6, stock:25, image:'https://images.unsplash.com/photo-1607006483224-512c11757212?auto=format&fit=crop&w=500&q=80' },
  { id:3, name:'Haldiram Bhujia', vendor:'Ravi Kirana Store', area:'Sector 14, Gandhinagar', price:20, mrp:20, weight:'90 g', category:'Snacks', localAlt:'Chips alternative', rating:4.9, stock:40, image:'https://images.unsplash.com/photo-1613919113640-25732ec5e61f?auto=format&fit=crop&w=500&q=80' },
  { id:4, name:'Toor Dal Premium', vendor:'Sharma Bazaar', area:'CG Road, Ahmedabad', price:138, mrp:160, weight:'1 kg', category:'Grocery', localAlt:'Local mill packed', rating:4.7, stock:31, image:'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=500&q=80' },
  { id:5, name:'Khadi Herbal Shampoo', vendor:'Apna Desi Mart', area:'Navrangpura', price:155, mrp:220, weight:'210 ml', category:'Care', localAlt:'Imported shampoo alternative', rating:4.5, stock:14, image:'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=500&q=80' },
  { id:6, name:'Cold Pressed Groundnut Oil', vendor:'Patel General Store', area:'Ring Road, Ahmedabad', price:245, mrp:285, weight:'1 L', category:'Grocery', localAlt:'Refined oil alternative', rating:4.8, stock:12, image:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80' },
];

const ORDERS_DEFAULT = [
  { id:'SWD-2089', items:'Khadi Herbal Shampoo x 1, Patanjali Kanti Soap x 2', amount:233, address:'Plot 22, Vastrapur', status:'Preparing', when:'Just now' },
  { id:'SWD-2076', items:'Cold Pressed Groundnut Oil x 1', amount:245, address:'Bopal Road, Ahmedabad', status:'Preparing', when:'5 min ago' },
  { id:'SWD-1042', items:'Dabur Red Paste, Haldiram Bhujia', amount:75, address:'Sector 14, Gandhinagar', status:'On the way', when:'Today' },
  { id:'SWD-1031', items:'Toor Dal Premium x 2', amount:276, address:'Office, CG Road', status:'Delivered', when:'Yesterday' },
];

const TRACKING_STEPS = [
  { status:'Preparing',     title:'Order Placed',        banner:'Your order has been placed with the local vendor', emoji:'📝' },
  { status:'Confirmed',     title:'Vendor Confirmed',    banner:'Vendor accepted your order — being packed now',   emoji:'✅' },
  { status:'Rider assigned',title:'Picked Up From Shop', banner:'Rider has collected your order from the shop',    emoji:'📦' },
  { status:'On the way',    title:'On The Way',          banner:'Rider is heading to your address — arriving soon!',emoji:'🛵' },
  { status:'Delivered',     title:'Delivered',           banner:'Order delivered. Thanks for buying local!',        emoji:'🎉' },
];

const CATEGORIES = ['All','Grocery','Care','Snacks'];

/* ===== STATE ===== */
let session  = JSON.parse(localStorage.getItem('swadeshi_session') || 'null');
let products = JSON.parse(localStorage.getItem('swadeshi_products') || 'null') || [...PRODUCTS_DEFAULT];
let orders   = JSON.parse(localStorage.getItem('swadeshi_orders')   || 'null') || [...ORDERS_DEFAULT];
let cart     = {};
let tab      = 'shop';
let search   = '';
let category = 'All';
let activeOrderId = orders[0]?.id || '';
let trackTimer = null;

/* ===== PERSIST ===== */
function save() {
  localStorage.setItem('swadeshi_session', JSON.stringify(session));
  localStorage.setItem('swadeshi_products', JSON.stringify(products));
  localStorage.setItem('swadeshi_orders', JSON.stringify(orders));
}

/* ===== WORD CYCLE ===== */
function startWordCycle() {
  const els = document.querySelectorAll('.word-cycle');
  setInterval(() => {
    wordIdx = (wordIdx + 1) % WORDS.length;
    els.forEach(el => {
      el.style.animation = 'none';
      el.textContent = WORDS[wordIdx];
      void el.offsetWidth;
      el.style.animation = '';
    });
  }, 2400);
}

/* ===== AUTH ===== */
let currentRole = 'user';
function setRole(role) {
  currentRole = role;
  document.getElementById('role-buyer').classList.toggle('active', role === 'user');
  document.getElementById('role-vendor').classList.toggle('active', role === 'vendor');
  document.getElementById('name-label').textContent = role === 'vendor' ? 'Owner or shop name' : 'Full name';
  document.getElementById('addr-label').textContent = role === 'vendor' ? 'Shop address' : 'Delivery address';
  document.getElementById('auth-name').placeholder  = role === 'vendor' ? 'Ravi Kirana Store' : 'Amit Patel';
}

function submitAuth() {
  const name  = document.getElementById('auth-name').value.trim();
  const phone = document.getElementById('auth-phone').value.trim();
  const addr  = document.getElementById('auth-addr').value.trim();
  const err   = document.getElementById('auth-error');
  if (!name || !phone || !addr) { err.textContent = 'Please fill all fields.'; return; }
  if (!/^\d{10}$/.test(phone))  { err.textContent = 'Enter a valid 10-digit phone number.'; return; }
  err.textContent = '';
  session = { role: currentRole, name, address: addr };
  save();
  tab = currentRole === 'vendor' ? 'vendor' : 'shop';
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  initApp();
}

function logout() {
  session = null;
  cart = {};
  localStorage.removeItem('swadeshi_session');
  document.getElementById('app').style.display = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
}

/* ===== TOAST ===== */
let toastTimer;
function notify(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ===== CART HELPERS ===== */
function cartCount() { return Object.values(cart).reduce((s,q)=>s+q,0); }
function cartTotal() { return products.reduce((s,p)=> s + (cart[p.id]||0)*p.price, 0); }
function cartProducts() { return products.filter(p=>cart[p.id]>0); }

function updateQty(id, delta) {
  const p = products.find(x=>x.id===id);
  const next = Math.max(0, Math.min(p?.stock||99, (cart[id]||0)+delta));
  if (next===0) delete cart[id]; else cart[id]=next;
  renderAll();
}

/* ===== CHECKOUT ===== */
function checkout() {
  if (!cartCount()) { notify('Add at least one product before checkout.'); switchTab('shop'); return; }
  const newOrder = {
    id: `SWD-${Math.floor(2000+Math.random()*7000)}`,
    items: cartProducts().map(p=>`${p.name} x ${cart[p.id]}`).join(', '),
    amount: cartTotal(),
    address: session.address,
    status: 'Preparing',
    when: 'Now',
  };
  orders.unshift(newOrder);
  activeOrderId = newOrder.id;
  cart = {};
  save();
  notify('Order placed! Rider will be assigned soon.');
  switchTab('track');
}

/* ===== ORDER STATUS ===== */
function updateOrderStatus(id, newStatus) {
  const o = orders.find(x=>x.id===id);
  if (o) { o.status = newStatus; save(); }
  notify(`Order ${id} → ${newStatus}`);
  renderAll();
}

/* ===== NAV ===== */
function switchTab(t) {
  tab = t;
  renderAll();
}
function goHome() { switchTab(session?.role==='vendor'?'vendor':'shop'); }

/* ===== TRACK AUTO-PROGRESS ===== */
function startTrackTimer(orderId) {
  clearTimeout(trackTimer);
  const o = orders.find(x=>x.id===orderId);
  if (!o || o.status==='Rejected' || o.status==='Delivered') return;
  const stepIdx = TRACKING_STEPS.findIndex(s=>s.status===o.status);
  if (stepIdx<=0 || stepIdx>=TRACKING_STEPS.length-1) return; // pause at 0 (Preparing)
  trackTimer = setTimeout(()=>{
    const next = TRACKING_STEPS[stepIdx+1];
    if (next) { updateOrderStatus(orderId, next.status); }
  }, 6000);
}

/* ===== VENDOR ADD PRODUCT ===== */
function addVendorProduct(e) {
  e.preventDefault();
  const name   = document.getElementById('vp-name').value.trim();
  const price  = parseFloat(document.getElementById('vp-price').value);
  const mrp    = parseFloat(document.getElementById('vp-mrp').value) || price;
  const weight = document.getElementById('vp-weight').value.trim() || '1 pc';
  const stock  = parseInt(document.getElementById('vp-stock').value) || 10;
  const cat    = document.getElementById('vp-cat').value;
  const img    = document.getElementById('vp-img').value.trim() || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=500&q=80';
  if (!name || !price) { notify('Enter product name and valid price.'); return; }
  products.unshift({ id: Date.now(), name, vendor: session.name, area: session.address, price, mrp, weight, category: cat, localAlt:'Added by local vendor', rating:4.5, stock, image: img });
  save();
  notify('Product is now live for buyers!');
  document.getElementById('vendor-form').reset();
  renderAll();
}

/* ===== RENDER ===== */
function initApp() {
  document.getElementById('hero-welcome').textContent = `Welcome, ${session.name}`;
  document.getElementById('header-sub').textContent   = session.role==='vendor' ? 'Vendor dashboard' : 'Buyer app';
  const btn = document.querySelector('.btn-saffron');
  if (btn) btn.textContent = session.role==='vendor' ? 'Add Product' : 'Start Shopping';
  renderAll();
  startWordCycle();
}

function renderAll() {
  renderNav();
  renderContent();
}

function renderNav() {
  const nav = document.getElementById('app-nav');
  const items = session.role === 'vendor'
    ? [['vendor','Vendor'],['shop','Market'],['track','Track'],['history','Sales'],['about','About']]
    : [['shop','Shop'],['track','Track'],['cart',`Cart${cartCount()?` (${cartCount()})`:''}` ],['history','History'],['about','About']];
  nav.style.gridTemplateColumns = `repeat(${items.length}, 1fr)`;
  nav.innerHTML = items.map(([id,label])=>
    `<button class="nav-btn${tab===id?' active':''}" onclick="switchTab('${id}')">${label}</button>`
  ).join('');
}

function renderContent() {
  const el = document.getElementById('app-content');
  if (tab==='shop')    el.innerHTML = renderShop();
  if (tab==='cart')    el.innerHTML = renderCart();
  if (tab==='track')   el.innerHTML = renderTrack();
  if (tab==='vendor')  el.innerHTML = renderVendor();
  if (tab==='history') el.innerHTML = renderHistory();
  if (tab==='about')   el.innerHTML = renderAbout();
}

/* ===== SHOP ===== */
function renderShop() {
  const text = search.trim().toLowerCase();
  const filtered = products.filter(p=>{
    const matchText = !text || [p.name,p.vendor,p.category,p.localAlt].some(v=>v.toLowerCase().includes(text));
    const matchCat  = category==='All' || p.category===category;
    return matchText && matchCat;
  });

  const cards = filtered.length===0
    ? `<div class="empty-state"><p>🛒</p><p style="margin-top:.5rem;font-weight:700;color:#888">No products found</p></div>`
    : filtered.map(p=>{
        const disc = p.mrp > p.price ? Math.round((1-p.price/p.mrp)*100) : 0;
        const inCart = cart[p.id]||0;
        const footer = inCart>0
          ? `<div class="qty-ctrl"><button onclick="updateQty(${p.id},-1)">−</button><span>${inCart}</span><button onclick="updateQty(${p.id},1)">+</button></div>`
          : `<button class="add-btn" onclick="updateQty(${p.id},1)">+ Add</button>`;
        return `
          <div class="product-card">
            <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy"/>
            <div class="product-body">
              <span class="product-badge">${p.localAlt}</span>
              <div class="product-name">${p.name}</div>
              <div class="product-vendor">🏪 ${p.vendor} · ${p.weight}</div>
              <div class="product-prices">
                <span class="product-price">₹${p.price}</span>
                ${p.mrp>p.price?`<span class="product-mrp">₹${p.mrp}</span><span class="product-discount">${disc}% off</span>`:''}
              </div>
              <div class="product-footer">
                <span class="product-rating">⭐ ${p.rating} · ${p.stock} left</span>
                ${footer}
              </div>
            </div>
          </div>`;
      }).join('');

  const cartBar = cartCount()>0 ? `
    <div class="cart-bar">
      <div class="cart-bar-info">
        <p>₹${cartTotal()}</p>
        <p>${cartCount()} item(s) in cart</p>
      </div>
      <div class="cart-bar-btns">
        <button onclick="switchTab('cart')">View Cart</button>
        <button onclick="checkout()">Place Order →</button>
      </div>
    </div>` : '';

  return `
    <div class="search-bar" style="margin-bottom:.5rem">
      <input class="search-input" value="${search}" placeholder="Search dal, soap, oil, vendor..." oninput="search=this.value;renderAll()" />
      <button class="search-btn" onclick="notify('${filtered.length} products found near you.')">Search</button>
    </div>
    <div class="chips">
      ${CATEGORIES.map(c=>`<button class="chip${category===c?' active':''}" onclick="category='${c}';renderAll()">${c}</button>`).join('')}
    </div>
    <div class="pro-tip" style="margin:1rem 0">
      <p style="font-size:.7rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#bf6000">Swadeshi Pro Tip 💡</p>
      <p style="font-size:.85rem;color:#7f6043;margin-top:.25rem">Buy from vendors within 2 km for fastest 30-minute local delivery.</p>
    </div>
    <div class="products-grid">${cards}</div>
    ${cartBar}
  `;
}

/* ===== CART ===== */
function renderCart() {
  const cp = cartProducts();
  const empty = cp.length===0;
  const items = empty
    ? `<div class="empty-state"><p>🛒</p><p style="font-family:'Baloo 2';font-size:1.2rem;font-weight:700;color:#8d6a33;margin-top:.5rem">Your cart is empty</p><p style="font-size:.85rem;color:#a08660;margin:.25rem 0 1rem">Browse and add products from the shop.</p><button class="btn-saffron" onclick="switchTab('shop')">Browse Products</button></div>`
    : cp.map(p=>`
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}" />
          <div class="cart-item-info">
            <div style="display:flex;justify-content:space-between;align-items:start">
              <strong>${p.name}</strong>
              <button onclick="updateQty(${p.id},-${cart[p.id]})" style="color:#ef4444;font-size:.85rem">✕</button>
            </div>
            <p>${p.vendor} · ${p.weight}</p>
            <p style="color:var(--green);font-size:.75rem">${p.localAlt}</p>
            <div style="display:flex;gap:.5rem;align-items:center;margin-top:.25rem">
              <span style="font-weight:700">₹${p.price}</span>
              ${p.mrp>p.price?`<span style="text-decoration:line-through;font-size:.8rem;color:#aaa">₹${p.mrp}</span>`:''}
            </div>
          </div>
          <div class="cart-item-right">
            <div class="qty-ctrl"><button onclick="updateQty(${p.id},-1)">−</button><span>${cart[p.id]}</span><button onclick="updateQty(${p.id},1)">+</button></div>
            <strong style="font-family:'Baloo 2';font-size:1.1rem;color:var(--navy)">₹${p.price*cart[p.id]}</strong>
          </div>
        </div>`).join('');

  return `
    <div class="cart-layout">
      <div class="card card-pad">
        <p class="section-label">Cart</p>
        <h2 style="font-family:'Baloo 2';font-size:1.9rem;font-weight:800;color:var(--navy);margin:.2rem 0 .75rem">Review your basket</h2>
        ${items}
      </div>
      <div>
        <div class="payment-card">
          <p style="font-family:'Baloo 2';font-size:1.4rem;font-weight:800">Payment summary</p>
          <div style="margin-top:1rem">
            <div class="payment-row"><span>Subtotal</span><span>₹${cartTotal()}</span></div>
            <div class="payment-row"><span>Delivery</span><span style="color:#4ade80">FREE</span></div>
          </div>
          <p style="font-size:.85rem;color:rgba(255,255,255,.65);margin-top:.75rem">Deliver to: <strong style="color:#fff">${session.address}</strong></p>
          <div class="payment-total">
            <span style="font-weight:700">Total</span>
            <span>₹${cartTotal()}</span>
          </div>
          <button class="btn-saffron full-width" onclick="checkout()">Confirm Order</button>
          <button onclick="switchTab('shop')" style="width:100%;margin-top:.75rem;border:1.5px solid rgba(255,255,255,.25);border-radius:.75rem;padding:.75rem;color:#fff;font-weight:700">Add More Items</button>
        </div>
      </div>
    </div>
  `;
}

/* ===== TRACK ===== */
function renderTrack() {
  const o = orders.find(x=>x.id===activeOrderId) || orders[0];
  if (!o) return `<div class="empty-state"><p>📦</p><p style="margin-top:.5rem;font-weight:700">No orders yet</p></div>`;

  const isRejected = o.status==='Rejected';
  const stepIdx = isRejected ? -1 : Math.max(0, TRACKING_STEPS.findIndex(s=>s.status===o.status));
  const currentStep = stepIdx>=0 ? TRACKING_STEPS[stepIdx] : null;
  const eta = Math.max(2, 25 - stepIdx*6);

  // start auto-progress
  startTrackTimer(o.id);

  const headerBg = isRejected ? '#ef4444' : '#48b445';
  const headerTitle = isRejected ? 'Order Rejected' : (currentStep?.title||'Tracking...');
  const headerSub   = isRejected ? 'Vendor could not fulfill this order' : `Arriving in ${eta} minutes`;

  const timeline = TRACKING_STEPS.map((step,idx)=>{
    const done = !isRejected && idx<=stepIdx;
    const curr = !isRejected && idx===stepIdx;
    return `
      <div class="timeline-step${done?' done':''}">
        <div class="timeline-dot${curr?' current':done?' done':''}">${done?'✓':idx+1}</div>
        <div class="timeline-info${!done?' dim':''}">
          <strong>${step.title}</strong>
          ${done?`<p>${curr?'Just now':'Completed'}</p>`:(!done&&idx===stepIdx+1?`<p style="color:#bf6000">Up next...</p>`:'')}
        </div>
      </div>`;
  }).join('');

  const rejectedBox = isRejected ? `
    <div style="background:#fef2f2;border-radius:.75rem;padding:1rem;margin-top:1rem">
      <p style="font-weight:700;color:#ef4444">❌ Order rejected by the vendor</p>
      <p style="font-size:.8rem;color:#f87171;margin-top:.25rem">No payment will be charged.</p>
    </div>` : '';

  return `
    <div class="track-layout">
      <div class="card" style="overflow:hidden">
        <div class="track-status-header" style="background:${headerBg}">
          <p style="font-family:'Baloo 2';font-size:1.6rem;font-weight:800">${headerTitle}</p>
          <p style="opacity:.85;font-size:.9rem">${headerSub}</p>
        </div>
        <div style="position:relative;height:320px;overflow:hidden">
          <iframe
            title="Live Map"
            style="position:absolute;inset:0;width:100%;height:100%;border:0"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=${encodeURIComponent('Sector 14 Gandhinagar to ' + o.address)}&output=embed">
          </iframe>
          <div class="map-label shop">🏪 Shop Pickup</div>
          <div class="map-label home">🏠 ${o.address}</div>
        </div>
        ${!isRejected && currentStep ? `
        <div class="status-banner" style="border-top:1px solid var(--border)">
          <div class="status-emoji">${currentStep.emoji}</div>
          <div style="flex:1">
            <p style="font-size:.7rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--green)">Live Status</p>
            <p style="font-family:'Baloo 2';font-weight:700;color:var(--navy)">${currentStep.banner}</p>
          </div>
          <div class="status-dot">●</div>
        </div>` : ''}
      </div>

      <aside>
        <div class="card card-pad" style="margin-bottom:1rem">
          <p class="section-label">Order Tracking</p>
          <h2 style="font-family:'Baloo 2';font-size:1.5rem;font-weight:800;color:var(--navy);margin:.2rem 0 .25rem">${o.id}</h2>
          <p style="font-size:.85rem;color:#777">${o.items}</p>
          <p style="font-size:.9rem;font-weight:700;color:var(--green);margin-top:.25rem">Total: ₹${o.amount}</p>
          <div class="timeline" style="margin-top:1.5rem">${timeline}</div>
          ${rejectedBox}
        </div>
        <div style="background:#fff3e0;border-radius:1.25rem;padding:1.25rem">
          <p style="font-family:'Baloo 2';font-size:1.1rem;font-weight:700;color:#bf6000">Need help with this order?</p>
          <div style="display:grid;gap:.5rem;margin-top:.75rem">
            <button onclick="notify('Calling rider Anirudh on +91 98XXX XXXXX...')" style="background:#fff;border-radius:.75rem;padding:.75rem;font-weight:700;color:#bf6000;border:1px solid #eadcc7">📞 Call Rider</button>
            <button onclick="notify('Support ticket opened. We will contact you in 5 min.')" style="background:#fff;border-radius:.75rem;padding:.75rem;font-weight:700;color:#bf6000;border:1px solid #eadcc7">💬 Contact Support</button>
          </div>
        </div>
      </aside>
    </div>
  `;
}

/* ===== VENDOR ===== */
function renderVendor() {
  const pending = orders.filter(o=>o.status==='Preparing');
  const pendingHTML = pending.length===0
    ? `<div class="empty-state"><p>✅</p><p style="font-weight:700;color:var(--green)">All caught up!</p><p style="font-size:.85rem;color:#777">No pending orders. Click "Add Demo Order" to test.</p></div>`
    : pending.map(o=>`
        <div class="pending-order">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem">
            <div>
              <p style="font-family:'Baloo 2';font-weight:700;color:var(--navy)">${o.id}</p>
              <p style="font-size:.85rem;color:#555">${o.items}</p>
              <p style="font-size:.75rem;color:#888;margin-top:.2rem">📍 ${o.address}</p>
            </div>
            <div style="text-align:right">
              <p style="font-family:'Baloo 2';font-size:1.4rem;font-weight:800;color:var(--green)">₹${o.amount}</p>
              <p style="font-size:.75rem;color:#aaa">${o.when}</p>
            </div>
          </div>
          <div class="order-actions">
            <button class="btn-green" onclick="updateOrderStatus('${o.id}','Confirmed')">✓ Confirm</button>
            <button class="btn-red"   onclick="updateOrderStatus('${o.id}','Rejected')">✕ Reject</button>
          </div>
        </div>`).join('');

  const salesRows = orders.map(o=>{
    const cls = o.status==='Rejected'?'status-rejected':o.status==='Delivered'?'status-delivered':o.status==='Preparing'?'status-preparing':'status-other';
    return `
      <tr>
        <td style="padding:.75rem;font-weight:700;color:var(--navy)">${o.id}</td>
        <td style="padding:.75rem;font-size:.85rem">${o.items}</td>
        <td style="padding:.75rem;font-weight:600">₹${o.amount}</td>
        <td style="padding:.75rem;font-size:.85rem;color:#777">${o.address}</td>
        <td style="padding:.75rem"><span class="status-pill ${cls}">${o.status}</span></td>
      </tr>`;
  }).join('');

  return `
    <div class="vendor-layout">
      <div class="card card-pad vendor-form" id="vendor-form-card">
        <p class="section-label">Vendor Panel</p>
        <h2 style="font-family:'Baloo 2';font-size:1.9rem;font-weight:800;color:var(--navy);margin:.2rem 0 1rem">Add Product</h2>
        <form id="vendor-form" onsubmit="addVendorProduct(event)">
          <div class="form-group"><label>Product photo URL</label><input id="vp-img" placeholder="https://..." /></div>
          <div class="form-group"><label>Product name</label><input id="vp-name" placeholder="Toor Dal, Soap..." required /></div>
          <div class="two-col">
            <div class="form-group"><label>Price (₹)</label><input id="vp-price" type="number" placeholder="99" required /></div>
            <div class="form-group"><label>MRP (₹)</label><input id="vp-mrp" type="number" placeholder="120" /></div>
          </div>
          <div class="two-col">
            <div class="form-group"><label>Weight / Size</label><input id="vp-weight" placeholder="500 g" /></div>
            <div class="form-group"><label>Stock</label><input id="vp-stock" type="number" placeholder="20" /></div>
          </div>
          <div class="form-group"><label>Category</label>
            <select id="vp-cat"><option>Grocery</option><option>Care</option><option>Snacks</option></select>
          </div>
          <button class="btn-saffron full-width" type="submit" style="border-radius:.75rem;margin-bottom:.5rem">Make Product Live</button>
          <button type="button" onclick="document.getElementById('vp-img').value='https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=500&q=80';notify('Demo photo added.')" style="width:100%;padding:.75rem;border:1.5px solid var(--border);border-radius:.75rem;font-weight:700;color:var(--navy)">Use Demo Photo</button>
        </form>
      </div>

      <div style="display:flex;flex-direction:column;gap:1.5rem">
        <div class="card card-pad" style="border:2px solid var(--saffron)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.75rem">
            <div style="display:flex;align-items:center;gap:.75rem">
              <span style="width:40px;height:40px;background:var(--saffron);border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.1rem${pending.length?';animation:pulse 1.4s infinite':''}">!</span>
              <div>
                <p style="font-size:.7rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#bf6000">Action needed</p>
                <h3 style="font-family:'Baloo 2';font-size:1.5rem;font-weight:800;color:var(--navy)">Pending Orders (${pending.length})</h3>
              </div>
            </div>
            <button class="btn-primary" onclick="addDemoOrder()">+ Add Demo Order</button>
          </div>
          <div style="margin-top:1rem">${pendingHTML}</div>
        </div>

        <div class="card card-pad">
          <p class="section-label">Sales History</p>
          <h3 style="font-family:'Baloo 2';font-size:1.5rem;font-weight:800;color:var(--navy);margin:.2rem 0 1rem">What sold, how much, where</h3>
          <div style="overflow-x:auto">
            <table style="width:100%;min-width:600px;border-collapse:collapse;font-size:.85rem;text-align:left">
              <thead style="background:#fff3e0">
                <tr>
                  <th style="padding:.75rem;color:var(--saffron);font-family:'Baloo 2'">Order</th>
                  <th style="padding:.75rem;color:var(--saffron);font-family:'Baloo 2'">Items</th>
                  <th style="padding:.75rem;color:var(--saffron);font-family:'Baloo 2'">Amount</th>
                  <th style="padding:.75rem;color:var(--saffron);font-family:'Baloo 2'">Delivery</th>
                  <th style="padding:.75rem;color:var(--saffron);font-family:'Baloo 2'">Status</th>
                </tr>
              </thead>
              <tbody>${salesRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

function addDemoOrder() {
  const demo = { id:`SWD-${Math.floor(2000+Math.random()*7000)}`, items:'Demo: Toor Dal x 1, Patanjali Soap x 2', amount:215, address:`Demo Buyer, ${session.address}`, status:'Preparing', when:'Just now' };
  orders.unshift(demo);
  save();
  notify('New demo order received!');
  renderAll();
}

/* ===== HISTORY ===== */
function renderHistory() {
  const label = session.role==='vendor' ? 'Sales History' : 'Order History';
  const rows = orders.map(o=>{
    const cls = o.status==='Rejected'?'status-rejected':o.status==='Delivered'?'status-delivered':o.status==='Preparing'?'status-preparing':'status-other';
    const actions = session.role==='vendor'
      ? (o.status==='Preparing'?`<button class="btn-green" onclick="updateOrderStatus('${o.id}','Confirmed')" style="font-size:.8rem;padding:.4rem .9rem">Confirm</button><button class="btn-red" onclick="updateOrderStatus('${o.id}','Rejected')" style="font-size:.8rem;padding:.4rem .9rem">Reject</button>`:'')
      : `<button onclick="switchTab('track');activeOrderId='${o.id}';renderAll()" style="background:#e8f5e9;color:var(--green);border-radius:2rem;padding:.4rem 1rem;font-weight:700;font-size:.8rem">Track</button>`;
    return `
      <div class="history-item">
        <div class="history-header">
          <strong style="color:var(--navy)">${o.id}</strong>
          <span style="font-size:.8rem;color:#aaa">${o.when}</span>
        </div>
        <p style="font-weight:600;margin:.35rem 0 .2rem">${o.items}</p>
        <p style="font-size:.85rem;color:#777">₹${o.amount} · ${o.address}</p>
        <div style="display:flex;align-items:center;gap:.5rem;margin-top:.6rem;flex-wrap:wrap">
          <span class="status-pill ${cls}">${o.status}</span>
          ${actions}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="card card-pad">
      <p class="section-label">${label}</p>
      <h2 style="font-family:'Baloo 2';font-size:1.9rem;font-weight:800;color:var(--navy);margin:.2rem 0 1rem">Past activity</h2>
      ${rows || `<div class="empty-state"><p>📭</p><p style="margin-top:.5rem;color:#888;font-weight:700">No history yet</p></div>`}
    </div>
  `;
}

/* ===== ABOUT ===== */
function renderAbout() {
  return `
    <div class="about-card card card-pad">
      <p class="section-label">Our Mission</p>
      <h2 style="font-family:'Baloo 2';font-size:2.5rem;font-weight:800;color:var(--navy);margin:.3rem 0 1rem">Useful local delivery<br/>for Bharat</h2>
      <div style="height:4px;background:linear-gradient(to right,var(--saffron),#fff,var(--green));border-radius:2px;margin-bottom:1.25rem"></div>
      <p style="line-height:1.9;color:#555">Swadeshi is a local commerce marketplace that connects buyers with nearby vendors. It promotes desi, swadeshi alternatives to foreign brands while enabling fast, hyper-local delivery.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1rem;margin-top:1.5rem">
        ${[['🛒','Smart Shopping','Filter by category, search vendors'],['🗺️','Live Tracking','Real-time rider tracking on map'],['🏪','Vendor Tools','Add products, manage orders'],['♻️','Local First','Support Bharat, buy swadeshi']].map(([emoji,title,desc])=>`
          <div style="background:var(--warm-white);border-radius:1rem;padding:1rem;border:1px solid var(--border)">
            <p style="font-size:1.75rem">${emoji}</p>
            <p style="font-family:'Baloo 2';font-weight:700;color:var(--navy);margin:.4rem 0 .2rem">${title}</p>
            <p style="font-size:.8rem;color:#777">${desc}</p>
          </div>`).join('')}
      </div>
    </div>
  `;
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', ()=>{
  startWordCycle();
  if (session) {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    tab = session.role==='vendor' ? 'vendor' : 'shop';
    initApp();
  }
});
