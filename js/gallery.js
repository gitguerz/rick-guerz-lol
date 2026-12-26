// Rick Casey Photography — Interactive 12-Plate Archival Monograph,
// Live Frame Print Configurator, Fullscreen Lightbox & Gallery Lighting Toggle.

const PLATES = [
  { num: '01', src: 'images/photo-01.jpg', title: 'Stone Wall & Winding Road', alt: 'A winding country road between stone walls and bare trees' },
  { num: '02', src: 'images/photo-02.jpg', title: 'Brick Storefront, Evening', alt: 'An old brick storefront in warm evening light' },
  { num: '03', src: 'images/photo-03.jpg', title: 'Misty Wooden Dock', alt: 'A wooden dock reaching into calm, misty water' },
  { num: '04', src: 'images/photo-04.jpg', title: 'First Frost on Oak', alt: 'A frost-covered oak leaf on the ground' },
  { num: '05', src: 'images/photo-05.jpg', title: 'Blue Hour Truss Bridge', alt: 'A steel truss bridge over a river at blue hour' },
  { num: '06', src: 'images/photo-06.jpg', title: 'Red Barn in Snow', alt: 'A weathered red barn in a snowy field' },
  { num: '07', src: 'images/photo-07.jpg', title: 'Great Blue Heron', alt: 'A great blue heron wading in shallow water' },
  { num: '08', src: 'images/photo-08.jpg', title: 'Rain on the Avenue', alt: 'City street seen through a rainy windshield' },
  { num: '09', src: 'images/photo-09.jpg', title: 'Hands & Silver Film', alt: 'Weathered hands holding a vintage film camera' },
  { num: '10', src: 'images/photo-10.jpg', title: 'Hudson Bend at Sunset', alt: 'A river winding between wooded hills at sunset' },
  { num: '11', src: 'images/photo-11.jpg', title: 'Park Bench Under Lamplight', alt: 'A snowy park bench under a lit streetlamp at night' },
  { num: '12', src: 'images/photo-12.jpg', title: 'Quiet Marina at Dusk', alt: 'Small boats moored at a marina on a calm river' }
];

const CONTACT_EMAIL = 'rick@example.com';

// ---------- Gallery Lighting Toggle (Darkroom Obsidian <-> Museum Linen) ----------
const themeBtn = document.getElementById('theme-toggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const isGallery = document.documentElement.getAttribute('data-theme') === 'gallery';
    const next = isGallery ? 'darkroom' : 'gallery';
    document.documentElement.setAttribute('data-theme', next);
    themeBtn.setAttribute('aria-pressed', String(next === 'gallery'));
    themeBtn.textContent = next === 'gallery' ? 'Darkroom' : 'Gallery Light';
  });
}

// ---------- Accessible Mobile Menu Disclosure ----------
const menuBtn = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
if (menuBtn && mobileNav) {
  const closeMenu = () => {
    mobileNav.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  };
  menuBtn.addEventListener('click', () => {
    const opening = mobileNav.hidden;
    mobileNav.hidden = !opening;
    menuBtn.setAttribute('aria-expanded', String(opening));
    menuBtn.textContent = opening ? 'Close' : 'Menu';
  });
  mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileNav.hidden) {
      closeMenu();
      menuBtn.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!mobileNav.hidden && !mobileNav.contains(e.target) && !menuBtn.contains(e.target)) {
      closeMenu();
    }
  });
}

// ---------- Interactive 12-Plate Monograph Flipbook ----------
let currentIndex = 0;
const plateStack = document.getElementById('plate-stack');
const pileEdge = document.getElementById('pile-edge');
const plateIndexEl = document.getElementById('plate-index');
const plateTitleEl = document.getElementById('plate-title');
const plateDescEl = document.getElementById('plate-desc');
const contactSheet = document.getElementById('contact-sheet');
const bookShell = document.getElementById('book-shell');

const pageEls = [];
const thumbEls = [];

if (plateStack && contactSheet) {
  plateStack.innerHTML = '';
  PLATES.forEach((p, i) => {
    const page = document.createElement('div');
    page.className = 'book-page';
    page.style.zIndex = String(PLATES.length - i);
    const img = document.createElement('img');
    img.src = p.src;
    img.width = 1600;
    img.height = 1067;
    img.alt = p.alt;
    img.loading = i < 2 ? 'eager' : 'lazy';
    page.appendChild(img);
    plateStack.appendChild(page);
    pageEls.push(page);

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'thumb-btn';
    thumb.setAttribute('role', 'listitem');
    thumb.setAttribute('aria-label', `Jump to Plate ${p.num}: ${p.title}`);
    const tImg = document.createElement('img');
    tImg.src = p.src;
    tImg.width = 320;
    tImg.height = 213;
    tImg.alt = '';
    tImg.loading = 'lazy';
    thumb.appendChild(tImg);
    thumb.addEventListener('click', () => goToPlate(i));
    contactSheet.appendChild(thumb);
    thumbEls.push(thumb);
  });
}

function goToPlate(index) {
  currentIndex = (index + PLATES.length) % PLATES.length;
  pageEls.forEach((el, i) => {
    el.classList.toggle('is-turned', i < currentIndex);
  });
  thumbEls.forEach((btn, i) => {
    if (i === currentIndex) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
  if (pileEdge) {
    const remaining = (PLATES.length - 1 - currentIndex) / (PLATES.length - 1);
    pileEdge.style.transform = `scaleX(${Math.max(0.05, remaining).toFixed(3)})`;
  }
  const p = PLATES[currentIndex];
  if (plateIndexEl) plateIndexEl.textContent = `PLATE ${p.num} / ${PLATES.length}`;
  if (plateTitleEl) plateTitleEl.textContent = p.title;
  if (plateDescEl) plateDescEl.textContent = `${p.alt}.`;
}

document.getElementById('tap-prev')?.addEventListener('click', () => goToPlate(currentIndex - 1));
document.getElementById('tap-next')?.addEventListener('click', () => goToPlate(currentIndex + 1));
document.getElementById('btn-prev')?.addEventListener('click', () => goToPlate(currentIndex - 1));
document.getElementById('btn-next')?.addEventListener('click', () => goToPlate(currentIndex + 1));

// Keyboard arrow navigation when monograph is focused
bookShell?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); goToPlate(currentIndex + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); goToPlate(currentIndex - 1); }
});

// Touch swipe support on mobile
let touchStartX = null;
bookShell?.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });
bookShell?.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(dx) > 42) {
    goToPlate(dx < 0 ? currentIndex + 1 : currentIndex - 1);
  }
}, { passive: true });

// ---------- Collector Print Shop Grid ----------
const shopGrid = document.getElementById('shop-grid');
if (shopGrid) {
  PLATES.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'print-card';
    li.innerHTML = `
      <div class="print-card-mat">
        <button type="button" data-open-studio="${i}" aria-label="Preview framing for Plate ${p.num}: ${p.title}">
          <img src="${p.src}" width="1600" height="1067" alt="${p.alt}" loading="lazy">
        </button>
      </div>
      <div class="print-card-body">
        <div class="print-card-top">
          <h3>${p.title}</h3>
          <span class="mono print-card-num">NO. ${p.num}</span>
        </div>
        <p class="print-card-meta">8×10 · 11×14 · 16×20 in · Archival Pigment</p>
        <div class="print-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-open-studio="${i}">Configure Print</button>
          <button type="button" class="btn btn-outline btn-sm" data-open-lb="${i}">View</button>
        </div>
      </div>
    `;
    shopGrid.appendChild(li);
  });
}

// ---------- Interactive Print Studio & Live Frame Configurator Modal ----------
const printModal = document.getElementById('print-modal');
const modalPlate = document.getElementById('modal-plate');
const modalTitle = document.getElementById('modal-title');
const modalImg = document.getElementById('modal-img');
const previewWall = document.getElementById('preview-wall');
const previewCaption = document.getElementById('preview-caption');
const modalMailto = document.getElementById('modal-mailto');
const modalCopy = document.getElementById('modal-copy');
const copyStatus = document.getElementById('copy-status');

let studioIndex = 0;
let selectedSize = '11×14 in';
let selectedFrame = 'black';
let selectedFrameLabel = 'Matte Black Ash Frame';

function syncStudioInquiry() {
  const p = PLATES[studioIndex];
  if (previewWall) previewWall.setAttribute('data-frame', selectedFrame);
  if (previewCaption) previewCaption.textContent = `${selectedSize} · ${selectedFrameLabel}`;
  const subject = `Print Inquiry — Plate ${p.num}: ${p.title}`;
  const body = `Hi Rick,\n\nI'd love to inquire about a print of:\n• Plate ${p.num} — ${p.title}\n• Size: ${selectedSize}\n• Presentation: ${selectedFrameLabel}\n\nPlease let me know pricing and availability!`;
  if (modalMailto) {
    modalMailto.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  if (copyStatus) copyStatus.textContent = '';
}

function openPrintStudio(index) {
  studioIndex = index;
  const p = PLATES[studioIndex];
  if (modalPlate) modalPlate.textContent = `PLATE ${p.num} OF ${PLATES.length}`;
  if (modalTitle) modalTitle.textContent = p.title;
  if (modalImg) {
    modalImg.src = p.src;
    modalImg.alt = p.alt;
  }
  syncStudioInquiry();
  printModal?.showModal();
}

document.getElementById('size-options')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-size]');
  if (!btn) return;
  selectedSize = btn.getAttribute('data-size');
  document.querySelectorAll('#size-options .opt-btn').forEach((b) =>
    b.setAttribute('aria-pressed', String(b === btn))
  );
  syncStudioInquiry();
});

document.getElementById('frame-options')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-frame]');
  if (!btn) return;
  selectedFrame = btn.getAttribute('data-frame');
  selectedFrameLabel = btn.getAttribute('data-label');
  document.querySelectorAll('#frame-options .opt-btn').forEach((b) =>
    b.setAttribute('aria-pressed', String(b === btn))
  );
  syncStudioInquiry();
});

modalCopy?.addEventListener('click', async () => {
  const p = PLATES[studioIndex];
  const text = `Print Inquiry — Plate ${p.num}: ${p.title} | Size: ${selectedSize} | Presentation: ${selectedFrameLabel}`;
  try {
    await navigator.clipboard.writeText(text);
    if (copyStatus) copyStatus.textContent = 'Copied inquiry details to clipboard.';
  } catch {
    if (copyStatus) copyStatus.textContent = text;
  }
});

document.getElementById('modal-close')?.addEventListener('click', () => printModal?.close());
printModal?.addEventListener('click', (e) => {
  if (e.target === printModal) printModal.close();
});

// ---------- Fullscreen Lightbox ----------
const lbModal = document.getElementById('lightbox-modal');
const lbImg = document.getElementById('lb-img');
const lbMeta = document.getElementById('lb-meta');
const lbCaption = document.getElementById('lb-caption');
let lbIndex = 0;

function renderLightbox(index) {
  lbIndex = (index + PLATES.length) % PLATES.length;
  const p = PLATES[lbIndex];
  if (lbImg) { lbImg.src = p.src; lbImg.alt = p.alt; }
  if (lbMeta) lbMeta.textContent = `PLATE ${p.num} / ${PLATES.length} — ${p.title.toUpperCase()}`;
  if (lbCaption) lbCaption.textContent = `${p.alt}.`;
}

function openLightbox(index) {
  renderLightbox(index);
  lbModal?.showModal();
}

document.getElementById('btn-lightbox')?.addEventListener('click', () => openLightbox(currentIndex));
document.getElementById('btn-collect-current')?.addEventListener('click', () => openPrintStudio(currentIndex));
document.getElementById('lb-prev')?.addEventListener('click', () => renderLightbox(lbIndex - 1));
document.getElementById('lb-next')?.addEventListener('click', () => renderLightbox(lbIndex + 1));
document.getElementById('lb-close')?.addEventListener('click', () => lbModal?.close());
lbModal?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); renderLightbox(lbIndex + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); renderLightbox(lbIndex - 1); }
});

// Delegated clicks from Print Shop cards
document.addEventListener('click', (e) => {
  const studioTrigger = e.target.closest('[data-open-studio]');
  if (studioTrigger) {
    openPrintStudio(Number(studioTrigger.getAttribute('data-open-studio')));
    return;
  }
  const lbTrigger = e.target.closest('[data-open-lb]');
  if (lbTrigger) {
    openLightbox(Number(lbTrigger.getAttribute('data-open-lb')));
  }
});

// Initialize monograph on Plate 01
goToPlate(0);
