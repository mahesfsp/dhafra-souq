'use strict';

/*
 * Dhafra Souq — a free shop page + QR code for Al Dhafra family businesses.
 * No server: the whole shop (name, WhatsApp number, products) is packed into
 * the link itself, so any producer can create a shop in two minutes and any
 * visitor can keep ordering by WhatsApp after the festival.
 */

const app = document.getElementById('app');

const AREAS = ['Liwa', "Mezaira'a", 'Madinat Zayed', 'Ghayathi', 'Ruwais', 'Mirfa', 'Sila', 'Delma Island', 'Other – Al Dhafra'];
const EMIRATES = ['Abu Dhabi', 'Al Dhafra', 'Al Ain', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah', 'Outside UAE'];
const ICONS = ['🌴', '🍯', '🧺', '🐪', '🥛', '🧀', '☕', '🍪', '🌶️', '🧴', '🪔', '🎨', '🧵', '🐟', '🥚', '🌿'];
const MAX_PRODUCTS = 8;
const LS_SAVED = 'dhafrasouq.saved.v1';
const LS_DRAFT = 'dhafrasouq.draft.v1';

// Fictional demo shop used for walkthroughs (no real phone number).
const DEMO_SHOP = {
  n: 'Umm Saeed Dates & Honey',
  o: 'Umm Saeed (demo family business)',
  w: '',
  a: "Mezaira'a",
  s: 'Our family has grown dates in Liwa for three generations. We sell at Liwa Festival every December – now you can order from us all year round.',
  d: 'Courier to any emirate in 2–3 days · 25 AED, free over 200 AED',
  p: [
    ['Khalas dates', '70', '1 kg box', '🌴'],
    ['Sidr honey', '180', '500 g jar', '🍯'],
    ['Date paste', '35', '1 kg', '🌴'],
    ['Camel milk chocolate', '25', 'bar', '🐪'],
    ['Palm-frond basket (khoos)', '60', 'medium', '🧺'],
  ],
  demo: 1,
};

/* ---------- small helpers ---------- */

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

function readLS(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function writeLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
  }
  toast('Copied');
}

function money(n) {
  const v = Math.round(Number(n) * 100) / 100;
  return `${Number.isInteger(v) ? v : v.toFixed(2)} AED`;
}

// Accepts 050 123 4567, +971 50 123 4567, 00971..., 501234567 → 971501234567
function normalizePhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '971' + d.slice(1);
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;
  return d.length >= 10 && d.length <= 15 ? d : '';
}

function shopBaseUrl() {
  return location.origin + location.pathname;
}

/* ---------- encoding the shop into the link ---------- */

function b64urlFromBytes(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bytesFromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipeThrough(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

async function encodeShop(shop) {
  const bytes = new TextEncoder().encode(JSON.stringify(shop));
  if (typeof CompressionStream === 'function') {
    try { return 'z' + b64urlFromBytes(await pipeThrough(bytes, new CompressionStream('deflate-raw'))); } catch { /* fall back */ }
  }
  return 'j' + b64urlFromBytes(bytes);
}

async function decodeShop(code) {
  const kind = code[0];
  let bytes = bytesFromB64url(code.slice(1));
  if (kind === 'z') bytes = await pipeThrough(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('Unknown link format');
  return cleanShop(JSON.parse(new TextDecoder().decode(bytes)));
}

function cleanShop(raw) {
  const str = (v, max) => String(v ?? '').trim().slice(0, max);
  const shop = {
    n: str(raw.n, 60),
    o: str(raw.o, 60),
    w: normalizePhone(raw.w),
    a: str(raw.a, 40),
    s: str(raw.s, 280),
    d: str(raw.d, 120),
    p: (Array.isArray(raw.p) ? raw.p : []).slice(0, MAX_PRODUCTS).map(p => [
      str(p[0], 50), str(p[1], 8), str(p[2], 24), ICONS.includes(p[3]) ? p[3] : '🌴',
    ]).filter(p => p[0] && Number(p[1]) > 0),
  };
  if (raw.demo) shop.demo = 1;
  if (!shop.n || !shop.p.length) throw new Error('Shop is missing a name or products');
  return shop;
}

/* ---------- saved shops (visitor side) ---------- */

function getSaved() { return readLS(LS_SAVED, []); }
function isSaved(code) { return getSaved().some(s => s.code === code); }
function saveShop(shop, code) {
  const list = getSaved().filter(s => s.code !== code);
  list.unshift({ code, name: shop.n, area: shop.a, savedAt: Date.now() });
  writeLS(LS_SAVED, list.slice(0, 50));
}
function unsaveShop(code) { writeLS(LS_SAVED, getSaved().filter(s => s.code !== code)); }

/* ---------- views ---------- */

function renderHome() {
  document.title = 'Dhafra Souq – keep buying from Al Dhafra families after the festival';
  app.innerHTML = `
    <section class="hero">
      <div class="eyebrow">Al Dhafra · Liwa Festival</div>
      <h1>The festival ends. The sales shouldn't.</h1>
      <p>Hundreds of thousands of visitors buy dates, honey and crafts from Al Dhafra families at Liwa Festival — then go home, and the sales stop.
      <strong>Dhafra Souq</strong> gives every family business a free shop page and a QR code, so visitors can keep ordering by WhatsApp all year.</p>
      <div class="btn-row">
        <a class="btn" href="#create">Create my shop – 2 min</a>
        <a class="btn secondary" href="#demo">See a demo shop</a>
      </div>
    </section>

    <div class="grid2">
      <a class="card link-card" href="#create">
        <div class="big">🧺</div>
        <h2>I sell in Al Dhafra</h2>
        <p class="muted">Add your products and WhatsApp number. Get a link and a QR poster to put on your stall.</p>
      </a>
      <a class="card link-card" href="#saved">
        <div class="big">❤️</div>
        <h2>I visited Liwa</h2>
        <p class="muted">Find the shops you saved at the festival and order again from home.</p>
      </a>
    </div>

    <section class="card">
      <h2>How it works</h2>
      <ol class="steps">
        <li><strong>Producer</strong> creates a shop page – no app, no account, no fees.</li>
        <li>Prints the <strong>QR poster</strong> and puts it on the festival stall or product bags.</li>
        <li><strong>Visitor</strong> scans, saves the shop, and later orders on WhatsApp with one tap.</li>
        <li>The order arrives in the producer's own WhatsApp – they deliver by courier or pickup.</li>
      </ol>
    </section>`;
}

function productRowHTML(p = ['', '', '', '🌴']) {
  return `
    <div class="product-row">
      <select class="p-icon" aria-label="Icon">${ICONS.map(i => `<option${i === p[3] ? ' selected' : ''}>${i}</option>`).join('')}</select>
      <input class="p-name" placeholder="e.g. Khalas dates" maxlength="50" value="${esc(p[0])}" aria-label="Product name">
      <input class="p-price" type="number" min="1" step="0.5" placeholder="AED" value="${esc(p[1])}" aria-label="Price in AED">
      <input class="p-unit unit" placeholder="1 kg box" maxlength="24" value="${esc(p[2])}" aria-label="Unit">
      <button type="button" class="icon-btn p-remove" title="Remove product" aria-label="Remove product">✕</button>
    </div>`;
}

function renderCreate() {
  document.title = 'Create your shop – Dhafra Souq';
  const draft = readLS(LS_DRAFT, null);
  const d = draft || { n: '', o: '', w: '', a: 'Liwa', s: '', d: '', p: [['', '', '', '🌴']] };

  app.innerHTML = `
    <h1>Create your shop page</h1>
    <p class="muted">Free, no account. Orders go straight to your WhatsApp.</p>

    <form id="shopForm" class="card" novalidate>
      <label for="f-n">Shop name *</label>
      <input id="f-n" maxlength="60" required placeholder="e.g. Umm Saeed Dates & Honey" value="${esc(d.n)}">

      <label for="f-o">Owner / family name</label>
      <input id="f-o" maxlength="60" placeholder="e.g. Umm Saeed" value="${esc(d.o)}">

      <label for="f-w">WhatsApp number for orders *</label>
      <input id="f-w" inputmode="tel" placeholder="050 123 4567" value="${esc(d.w)}">
      <div class="hint">UAE numbers like 050… are fine. Visitors' orders will open a chat with this number.</div>

      <label for="f-a">Where are you in Al Dhafra?</label>
      <select id="f-a">${AREAS.map(a => `<option${a === d.a ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>

      <label for="f-s">Your story (short)</label>
      <textarea id="f-s" maxlength="280" placeholder="Who you are, what makes your products special.">${esc(d.s)}</textarea>

      <label for="f-d">Delivery / pickup</label>
      <input id="f-d" maxlength="120" placeholder="e.g. Courier to all emirates, 25 AED" value="${esc(d.d)}">

      <label>Products * <span class="muted small">(up to ${MAX_PRODUCTS})</span></label>
      <div class="product-head"><span>Icon</span><span>Name</span><span>Price</span><span class="unit">Unit</span><span></span></div>
      <div id="productRows">${d.p.map(productRowHTML).join('')}</div>
      <button type="button" class="btn secondary" id="addProduct">+ Add product</button>

      <div id="formError" class="error" role="alert"></div>
      <div class="btn-row">
        <button class="btn block" type="submit">Create my shop link & QR</button>
      </div>
    </form>

    <div id="result"></div>`;

  const rows = document.getElementById('productRows');
  const addBtn = document.getElementById('addProduct');
  const syncAdd = () => { addBtn.disabled = rows.children.length >= MAX_PRODUCTS; };
  syncAdd();

  addBtn.addEventListener('click', () => {
    if (rows.children.length >= MAX_PRODUCTS) return;
    rows.insertAdjacentHTML('beforeend', productRowHTML());
    rows.lastElementChild.querySelector('.p-name').focus();
    syncAdd();
  });
  rows.addEventListener('click', e => {
    if (!e.target.closest('.p-remove')) return;
    if (rows.children.length === 1) { rows.firstElementChild.querySelectorAll('input').forEach(i => { i.value = ''; }); return; }
    e.target.closest('.product-row').remove();
    syncAdd();
  });

  document.getElementById('shopForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('formError');
    err.textContent = '';

    const products = [...rows.querySelectorAll('.product-row')].map(r => [
      r.querySelector('.p-name').value.trim(),
      r.querySelector('.p-price').value.trim(),
      r.querySelector('.p-unit').value.trim(),
      r.querySelector('.p-icon').value,
    ]);
    const raw = {
      n: document.getElementById('f-n').value,
      o: document.getElementById('f-o').value,
      w: document.getElementById('f-w').value,
      a: document.getElementById('f-a').value,
      s: document.getElementById('f-s').value,
      d: document.getElementById('f-d').value,
      p: products,
    };
    writeLS(LS_DRAFT, raw); // keep the producer's work if they come back to edit

    if (!raw.n.trim()) { err.textContent = 'Please add a shop name.'; return; }
    if (!normalizePhone(raw.w)) { err.textContent = 'Please enter a valid WhatsApp number (e.g. 050 123 4567).'; return; }
    if (!products.some(p => p[0] && Number(p[1]) > 0)) { err.textContent = 'Add at least one product with a name and a price.'; return; }

    let shop;
    try { shop = cleanShop(raw); } catch (ex) { err.textContent = ex.message; return; }
    const code = await encodeShop(shop);
    renderResult(shop, code);
  });
}

function makeQR(el, text, size) {
  el.innerHTML = '';
  if (typeof QRCode !== 'function') {
    el.innerHTML = '<p class="error">QR code could not load (check your internet). The link still works – copy and share it.</p>';
    return;
  }
  try {
    new QRCode(el, { text, width: size, height: size, correctLevel: QRCode.CorrectLevel.L });
  } catch {
    el.innerHTML = '<p class="error">This shop has too much text for a QR code. Shorten the story or remove a product.</p>';
  }
}

function renderResult(shop, code) {
  const url = `${shopBaseUrl()}#shop/${code}`;
  const box = document.getElementById('result');
  box.innerHTML = `
    <section class="card result">
      <h2>🎉 Your shop is ready</h2>
      <p class="muted">Share this link on WhatsApp or Instagram, and print the QR poster for your stall.</p>
      <label for="shopUrl">Your shop link</label>
      <input id="shopUrl" readonly value="${esc(url)}">
      <div class="qr-box" id="qr"></div>
      <div class="btn-row">
        <a class="btn" href="#shop/${code}">Open my shop</a>
        <button class="btn secondary" id="copyLink" type="button">Copy link</button>
        <button class="btn secondary" id="printPoster" type="button">Print QR poster</button>
        <a class="btn whatsapp" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Order from ${shop.n} any time: ${url}`)}">Share on WhatsApp</a>
      </div>
    </section>
    <div id="poster">
      <h1>${esc(shop.n)}</h1>
      <p>Enjoyed our products at Liwa Festival?<br><strong>Scan to order again from home – by WhatsApp.</strong></p>
      <div class="poster-qr" id="posterQr"></div>
      <p>🌴 Dhafra Souq · ${esc(shop.a)}, Al Dhafra</p>
    </div>`;
  makeQR(document.getElementById('qr'), url, 220);
  makeQR(document.getElementById('posterQr'), url, 380);
  document.getElementById('copyLink').addEventListener('click', () => copyText(url));
  document.getElementById('printPoster').addEventListener('click', () => window.print());
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildOrderMessage(shop, cart, buyer) {
  const lines = [];
  let total = 0;
  shop.p.forEach((p, i) => {
    const q = cart[i] || 0;
    if (!q) return;
    const sub = q * Number(p[1]);
    total += sub;
    lines.push(`• ${q} × ${p[0]}${p[2] ? ` (${p[2]})` : ''} = ${money(sub)}`);
  });
  return [
    'Salam! New order via Dhafra Souq 🌴',
    `Shop: ${shop.n}`,
    '',
    ...lines,
    '',
    `Total (before delivery): ${money(total)}`,
    `Name: ${buyer.name || '-'}`,
    `Deliver to: ${buyer.emirate}${buyer.note ? ` – ${buyer.note}` : ''}`,
  ].join('\n');
}

function renderShop(shop, code) {
  document.title = `${shop.n} – Dhafra Souq`;
  const cart = new Array(shop.p.length).fill(0);
  const isDemo = !!shop.demo;

  app.innerHTML = `
    <section class="shop-header">
      <div>${isDemo ? '<span class="badge demo">DEMO – fictional shop</span>' : ''}<span class="badge">📍 ${esc(shop.a || 'Al Dhafra')}</span></div>
      <h1 style="margin-top:10px">${esc(shop.n)}</h1>
      ${shop.o ? `<p style="margin:0;opacity:.9">by ${esc(shop.o)}</p>` : ''}
    </section>

    ${shop.s ? `<section class="card"><p style="margin:0">${esc(shop.s)}</p></section>` : ''}
    ${shop.d ? `<p class="muted small">🚚 ${esc(shop.d)}</p>` : ''}

    <div class="btn-row" style="margin-bottom:14px">
      <button class="btn secondary" id="saveBtn" type="button"></button>
      <button class="btn secondary" id="shareBtn" type="button">Share shop</button>
    </div>

    <h2>Products</h2>
    <div class="products">
      ${shop.p.map((p, i) => `
        <div class="product">
          <div class="emoji">${p[3]}</div>
          <div>
            <div class="name">${esc(p[0])}</div>
            <div class="meta">${money(p[1])}${p[2] ? ` · ${esc(p[2])}` : ''}</div>
          </div>
          <div class="stepper">
            <button type="button" data-i="${i}" data-d="-1" aria-label="Remove one ${esc(p[0])}">−</button>
            <span class="qty" id="q${i}">0</span>
            <button type="button" data-i="${i}" data-d="1" aria-label="Add one ${esc(p[0])}">+</button>
          </div>
        </div>`).join('')}
    </div>

    <section class="card" style="margin-top:14px">
      <h2>Your details</h2>
      <label for="b-name">Your name</label>
      <input id="b-name" maxlength="40" placeholder="e.g. Aisha">
      <label for="b-em">Deliver to</label>
      <select id="b-em">${EMIRATES.map(e => `<option>${e}</option>`).join('')}</select>
      <label for="b-note">Area / note (optional)</label>
      <input id="b-note" maxlength="80" placeholder="e.g. Al Barsha, after 5 pm">
    </section>

    <div class="cartbar">
      <div class="inner">
        <div><div class="muted small">Total</div><div class="total" id="total">0 AED</div></div>
        <button class="btn whatsapp" id="orderBtn" type="button" disabled>Order on WhatsApp</button>
      </div>
    </div>`;

  const saveBtn = document.getElementById('saveBtn');
  const paintSave = () => { saveBtn.textContent = isSaved(code) ? '❤️ Saved' : '🤍 Save this shop'; };
  paintSave();
  saveBtn.addEventListener('click', () => {
    if (isSaved(code)) { unsaveShop(code); toast('Removed from My shops'); }
    else { saveShop(shop, code); toast('Saved to My shops'); }
    paintSave();
  });

  const shareUrl = code === 'demo' ? `${shopBaseUrl()}#demo` : `${shopBaseUrl()}#shop/${code}`;
  document.getElementById('shareBtn').addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: shop.n, text: `Order from ${shop.n} (Al Dhafra)`, url: shareUrl }); return; } catch { /* cancelled */ }
    }
    copyText(shareUrl);
  });

  const totalEl = document.getElementById('total');
  const orderBtn = document.getElementById('orderBtn');
  app.querySelector('.products').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const i = Number(b.dataset.i);
    cart[i] = Math.max(0, Math.min(99, cart[i] + Number(b.dataset.d)));
    document.getElementById(`q${i}`).textContent = cart[i];
    const total = cart.reduce((sum, q, k) => sum + q * Number(shop.p[k][1]), 0);
    totalEl.textContent = money(total);
    orderBtn.disabled = total === 0;
  });

  orderBtn.addEventListener('click', () => {
    const buyer = {
      name: document.getElementById('b-name').value.trim(),
      emirate: document.getElementById('b-em').value,
      note: document.getElementById('b-note').value.trim(),
    };
    const msg = buildOrderMessage(shop, cart, buyer);
    saveShop(shop, code); paintSave(); // ordering also keeps the shop in "My shops"
    if (isDemo || !shop.w) { showPreview(msg); return; }
    window.open(`https://wa.me/${shop.w}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
}

function showPreview(msg) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="pvTitle">
      <h2 id="pvTitle">Order message preview</h2>
      <p class="muted small">This is a demo shop, so nothing is sent. In a real shop this message opens in WhatsApp, addressed to the producer.</p>
      <div class="msg-preview">${esc(msg)}</div>
      <div class="btn-row">
        <a class="btn whatsapp" href="#create">Create a real shop</a>
        <button class="btn secondary" type="button" id="pvClose">Close</button>
      </div>
    </div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.querySelector('#pvClose').addEventListener('click', close);
  bg.querySelector('a').addEventListener('click', close);
}

function renderSaved() {
  document.title = 'My shops – Dhafra Souq';
  const list = getSaved();
  app.innerHTML = `
    <h1>My Al Dhafra shops</h1>
    <p class="muted">Shops you saved or ordered from. They stay on this phone so you can order again any time.</p>
    ${list.length ? list.map(s => `
      <div class="card saved-item">
        <div>
          <div style="font-weight:600">${esc(s.name)}</div>
          <div class="muted small">📍 ${esc(s.area || 'Al Dhafra')} · saved ${new Date(s.savedAt).toLocaleDateString()}</div>
        </div>
        <a class="btn" href="${s.code === 'demo' ? '#demo' : `#shop/${esc(s.code)}`}">Order again</a>
      </div>`).join('') : `
      <div class="card">
        <p>No saved shops yet.</p>
        <p class="muted small">Scan a shop's QR code at Liwa Festival and tap “Save this shop”, or try the demo.</p>
        <a class="btn secondary" href="#demo">Open the demo shop</a>
      </div>`}`;
}

function renderError() {
  app.innerHTML = `
    <div class="card">
      <h1>This shop link is broken</h1>
      <p class="muted">The link may have been cut off when it was copied. Ask the shop to send it again, or scan their QR code.</p>
      <a class="btn" href="#">Go to Dhafra Souq</a>
    </div>`;
}

/* ---------- router ---------- */

async function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  window.scrollTo(0, 0);
  if (!h) return renderHome();
  if (h === 'create') return renderCreate();
  if (h === 'saved') return renderSaved();
  if (h === 'demo') return renderShop(DEMO_SHOP, 'demo');
  if (h.startsWith('shop/')) {
    const code = h.slice(5);
    try { return renderShop(await decodeShop(code), code); } catch { return renderError(); }
  }
  return renderHome();
}

window.addEventListener('hashchange', route);
route();
