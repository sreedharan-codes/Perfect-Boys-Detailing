// Initialize Lenis smooth scroll (respects prefers-reduced-motion)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lenis =
  typeof window.Lenis === "function" && !prefersReducedMotion
    ? new window.Lenis({
        autoRaf: true,
        lerp: 0.085,
        smoothWheel: true,
        anchors: true
      })
    : null;

if (lenis) {
  window.lenis = lenis;
}

// =========================================
// BRAND PRELOADER (Spylt-inspired 0% → 100% dual-tone SVG reveal)
// =========================================
(function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  if (prefersReducedMotion) {
    document.body.classList.remove("is-loading");
    preloader.remove();
    return;
  }

  const wordmarkTrail = document.getElementById("wordmarkTrail");
  const wordmarkStroke = document.getElementById("wordmarkStroke");
  const wordmarkFill = document.getElementById("wordmarkFill");
  const preloaderSub = document.getElementById("preloaderSub");
  const preloaderPercent = document.getElementById("preloaderPercent");
  const preloaderBar = document.getElementById("preloaderBar");

  if (lenis) lenis.stop();

  const duration = 2300; // smooth ~2.3s cinematic sweep
  const startTime = performance.now();
  let pageLoaded = document.readyState === "complete";
  window.addEventListener("load", () => {
    pageLoaded = true;
  }, { once: true });

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function renderFrame(now) {
    const raw = (now - startTime) / duration;
    // Wait gently near 96% only if network assets haven't finished loading yet
    const capped = pageLoaded ? Math.min(1, raw) : Math.min(0.96, raw);
    const p = easeInOutCubic(capped);
    const pct = Math.round(p * 100);

    if (preloaderPercent) preloaderPercent.textContent = `${pct} %`;
    if (preloaderBar) preloaderBar.style.transform = `scaleX(${p.toFixed(4)})`;

    // Wordmark dual-tone stroke chaser → full white outline → solid white lock
    const drawP = clamp01((p - 0.04) / 0.74);
    const fillP = clamp01((p - 0.56) / 0.32);

    if (wordmarkTrail) {
      wordmarkTrail.style.strokeDashoffset = (480 - drawP * 630).toFixed(2);
      wordmarkTrail.style.opacity = (1 - fillP).toFixed(3);
    }
    if (wordmarkStroke) {
      wordmarkStroke.style.strokeDashoffset = (520 - drawP * 520).toFixed(2);
      wordmarkStroke.style.opacity = (1 - fillP * 0.75).toFixed(3);
    }
    if (wordmarkFill) {
      wordmarkFill.style.fillOpacity = fillP.toFixed(3);
    }

    if (preloaderSub && p >= 0.74) {
      preloaderSub.classList.add("visible");
    }

    if (capped < 1) {
      requestAnimationFrame(renderFrame);
    } else {
      // Brief iconic beat at 100 % before lifting away to unveil the Hero
      setTimeout(() => {
        preloader.classList.add("is-exiting");
        document.body.classList.remove("is-loading");
        if (lenis) {
          lenis.start();
          lenis.resize();
        }
        setTimeout(() => preloader.remove(), 750);
      }, 280);
    }
  }

  requestAnimationFrame(renderFrame);
})();

function updateScrollLock() {
  if (!lenis) return;
  const overlayOpen =
    navDrawer.classList.contains("open") || modalBackdrop.classList.contains("open");
  if (overlayOpen) {
    lenis.stop();
  } else {
    lenis.start();
  }
}

// Exact barcode generation matching clean high-contrast vertical stripes
(function renderBarcodes() {
  const pattern = [
    2, 2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 2, 2, 1, 4, 1,
    1, 2, 3, 1, 2, 1, 1, 2, 2, 3, 1, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 2,
    3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 4, 1, 2, 1, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2,
    1, 2, 1, 1, 2
  ];

  const totalUnits = pattern.reduce((sum, w) => sum + w, 0);
  const viewW = 236;
  const viewH = 38;
  const unit = viewW / totalUnits;
  let x = 0;
  let markup = "";

  pattern.forEach((w, idx) => {
    if (idx % 2 === 0) {
      const rectW = Math.max(w * unit, 0.9);
      markup += `<rect x="${x.toFixed(2)}" y="0" width="${rectW.toFixed(2)}" height="${viewH}" fill="#FFFFFF" />`;
    }
    x += w * unit;
  });

  const targets = document.querySelectorAll("#barcodeSvg, [data-barcode]");
  targets.forEach((svg) => {
    svg.setAttribute("viewBox", `0 0 ${viewW} ${viewH}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.innerHTML = markup;
  });
})();

// Right stacked feature deck slides
const slides = [
  {
    barTitle: "Graphene Coating",
    heading: "₹13,999 &middot; 5 Years<br />Warranty Shield",
    desc: "Carbon-matrix gloss built for heat, dust &amp; water spots—paired with Ceramic (₹11,999) &amp; Borophene (₹14,999).",
    img: "assets/wheel-a.jpg",
    alt: "Mirror-gloss forged wheel and freshly detailed metallic finish"
  },
  {
    barTitle: "Water Wash & Wax",
    heading: "Doorstep Wash ₹499<br />Wax Polish ₹299",
    desc: "Quick doorstep wash, glossy wax polish, Headlight Polish (₹699) &amp; Windshield Rain Repellent (₹1,499).",
    img: "assets/card-car-detail.jpg",
    alt: "Moody dark studio automotive headlight glow after detailing"
  },
  {
    barTitle: "Interior Detailing",
    heading: "₹1,999 Standard &middot;<br />₹3,499 Premium",
    desc: "Deep cabin cleaning, leather conditioning, extraction, and custom-fit Floor Mats starting from ₹3,999.",
    img: "assets/hero-car.jpg",
    alt: "Freshly polished dark luxury coupe with mirror reflections"
  },
  {
    barTitle: "50+ Services",
    heading: "Teflon From ₹2,999<br />Nano Crystal ₹8,999",
    desc: "Explore up to 50+ doorstep detailing &amp; coating services with warranties up to 7 full years.",
    img: "assets/detail-wheel.jpg",
    alt: "Water beading off ceramic-coated black alloy wheel"
  }
];

let currentSlide = 0;

function setSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  const data = slides[currentSlide];

  const barTitle = document.getElementById("deckBarTitle");
  const heading = document.getElementById("deckHeading");
  const desc = document.getElementById("deckDesc");
  const img = document.getElementById("deckCardImg");

  img.style.opacity = "0.25";
  setTimeout(() => {
    barTitle.textContent = data.barTitle;
    heading.innerHTML = data.heading;
    desc.innerHTML = data.desc;
    img.src = data.img;
    img.alt = data.alt;
    img.style.opacity = "1";
  }, 140);

  document.querySelectorAll(".deck-dot").forEach((dot, idx) => {
    const isActive = idx === currentSlide;
    dot.classList.toggle("active", isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}

document.querySelectorAll(".deck-dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    setSlide(Number(dot.dataset.slide));
  });
});

document.getElementById("deckNextBtn").addEventListener("click", () => {
  setSlide(currentSlide + 1);
});

// Search bar quick Q&A dropdown
const quickAnswers = [
  { title: "Water Wash (₹499) & Wax Polish (₹299)", sub: "Fast doorstep shine right in your driveway.", href: "#services" },
  { title: "Interior Detailing (₹1,999 / ₹3,499)", sub: "Standard & Premium deep cabin restoration.", href: "#services" },
  { title: "Headlight (₹699) & Windshield (₹1,499)", sub: "Rain repellent includes 2 months warranty.", href: "#services" },
  { title: "Teflon, Nano Crystal & Ceramic Coatings", sub: "From ₹2,999 · 1–3 year warranty options.", href: "#services", openCat: "coating" },
  { title: "Graphene (₹13,999) & Borophene (₹14,999)", sub: "5-year & 7-year maximum warranty shields.", href: "#services", openCat: "coating" },
  { title: "Explore all 50+ doorstep services", sub: "Floor mats from ₹3,999 & custom combos.", modal: "book" }
];

const searchInput = document.getElementById("searchInput");
const searchDropdown = document.getElementById("searchDropdown");
const searchBtn = document.getElementById("searchBtn");
const searchShell = document.getElementById("searchShell");

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? quickAnswers.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q)
      )
    : quickAnswers;

  const list = filtered.length ? filtered : [quickAnswers[5]];
  searchDropdown.innerHTML = list
    .map(
      (item, idx) => `
      <button type="button" class="search-item" data-qidx="${idx}">
        <strong>${item.title}</strong>
        <span>${item.sub}</span>
      </button>
    `
    )
    .join("");

  searchDropdown.classList.add("open");
  searchDropdown.querySelectorAll("[data-qidx]").forEach((el) => {
    el.addEventListener("click", () => {
      const picked = list[Number(el.dataset.qidx)];
      searchDropdown.classList.remove("open");
      if (!picked) return;
      if (picked.modal) {
        openModal(picked.modal);
      } else if (picked.href) {
        if (picked.openCat) setCategory(picked.openCat);
        const target = document.querySelector(picked.href);
        if (lenis && target) {
          lenis.scrollTo(target);
        } else if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });
}

searchInput.addEventListener("focus", () => renderSearchResults(searchInput.value));
searchInput.addEventListener("input", () => renderSearchResults(searchInput.value));
searchBtn.addEventListener("click", () => renderSearchResults(searchInput.value));

document.addEventListener("click", (e) => {
  if (!searchShell.contains(e.target)) {
    searchDropdown.classList.remove("open");
  }
});

// Slide-over drawer controls
const menuBtn = document.getElementById("menuBtn");
const navDrawer = document.getElementById("navDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const drawerClose = document.getElementById("drawerClose");

function setDrawer(open) {
  if (!open && navDrawer.contains(document.activeElement)) {
    menuBtn.focus();
  }
  navDrawer.classList.toggle("open", open);
  drawerBackdrop.classList.toggle("open", open);
  navDrawer.setAttribute("aria-hidden", String(!open));
  menuBtn.setAttribute("aria-expanded", String(open));
  updateScrollLock();
}

menuBtn.addEventListener("click", () => setDrawer(true));
drawerClose.addEventListener("click", () => setDrawer(false));
drawerBackdrop.addEventListener("click", () => setDrawer(false));

// Modal content templates
const modalBackdrop = document.getElementById("modalBackdrop");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

const serviceCatalog = {
  "Water Wash": "₹499",
  "Wax Polish": "₹299",
  "Teflon Coating": "Starting from ₹2,999",
  "Interior Detailing": "₹1,999",
  "Premium Interior Detailing": "₹3,499",
  "Headlight Polish": "₹699",
  "Windshield Polish + Rain Repellent": "₹1,499 (2 mo warranty)",
  "Nano Crystal Coating": "₹8,999 (1 yr warranty)",
  "Ceramic Coating": "Starting from ₹11,999 (2–3 yr warranty)",
  "Graphene Coating": "₹13,999 (5 yr warranty)",
  "Borophene Coating": "₹14,999 (7 yr warranty)",
  "Floor Mats": "Starting from ₹3,999",
  "Other (50+ Services)": "Custom Request"
};

function buildBookModal(preselectedService = "Water Wash") {
  const options = Object.keys(serviceCatalog)
    .map((name) => {
      const price = serviceCatalog[name];
      const sel = name === preselectedService ? "selected" : "";
      return `<option value="${name}" ${sel}>${name} — ${price}</option>`;
    })
    .join("");

  return `
    <span class="modal-tag">Doorstep Booking &middot; 50+ Services</span>
    <h2 class="modal-title" id="modalTitle">Book Your Service</h2>
    <p class="modal-lead">Pick from our doorstep wash, interior, add-on, or warranty coating packages. We&rsquo;ll confirm your arrival window quickly.</p>
    <form class="book-form" id="bookForm">
      <label>
        Your Name
        <input type="text" name="name" placeholder="Full name" autocomplete="name" required />
      </label>
      <label>
        Phone Number
        <input type="tel" name="phone" placeholder="+91 98765 43210" autocomplete="tel" required />
      </label>
      <label>
        Email (Optional)
        <input type="email" name="email" placeholder="you@example.com" autocomplete="email" />
      </label>
      <label>
        Select Service
        <select name="package" id="modalServiceSelect">${options}</select>
      </label>
      <label>
        Car Model / Location / Notes (Optional)
        <input type="text" name="address" placeholder="Car model, area &amp; preferred time" autocomplete="street-address" />
      </label>
      <button type="submit" class="primary-cta">Confirm Booking Request &nearr;</button>
    </form>
  `;
}

const modalTemplates = {
  services: `
    <span class="modal-tag">50+ Doorstep Services</span>
    <h2 class="modal-title" id="modalTitle">Complete Care at Your Doorstep</h2>
    <p class="modal-lead">Transparent Indian pricing from quick ₹299 wax polishes up to 7-year Borophene warranty armor.</p>
    <div class="service-list">
      <div class="service-item">
        <div>
          <h3>Water Wash &amp; Wax Polish</h3>
          <p>Quick doorstep water wash and rich carnauba gloss polish.</p>
        </div>
        <span class="service-price">₹499 / ₹299</span>
      </div>
      <div class="service-item">
        <div>
          <h3>Interior &amp; Premium Interior</h3>
          <p>Standard cabin detail or full extraction &amp; leather care.</p>
        </div>
        <span class="service-price">₹1,999 / ₹3,499</span>
      </div>
      <div class="service-item">
        <div>
          <h3>Warranty Coatings</h3>
          <p>Teflon, Nano Crystal (1 yr), Ceramic (2–3 yr), Graphene (5 yr), Borophene (7 yr).</p>
        </div>
        <span class="service-price">From ₹2,999</span>
      </div>
    </div>
    <button type="button" class="primary-cta" id="modalBookJump">Book Doorstep Visit &nearr;</button>
  `,
  process: `
    <span class="modal-tag">Our Process</span>
    <h2 class="modal-title" id="modalTitle">Eco-Friendly. Racing Speed.</h2>
    <p class="modal-lead">We cut up to 90% water waste while delivering championship-level detailing right at your doorstep.</p>
    <div class="service-list">
      <div class="service-item">
        <div>
          <h3>01. Quick Booking</h3>
          <p>Pick HB &amp; Sedan or SUV, wash or coating, and confirm via call or WhatsApp.</p>
        </div>
        <span class="service-price">Easy</span>
      </div>
      <div class="service-item">
        <div>
          <h3>02. Doorstep Arrival</h3>
          <p>Our trained crew brings eco-safe formulas, 3M polishes &amp; fresh microfibers.</p>
        </div>
        <span class="service-price">On-site</span>
      </div>
      <div class="service-item">
        <div>
          <h3>03. Mirror Finish Check</h3>
          <p>Detailed walk-around inspection ensuring glossy, dust-free results.</p>
        </div>
        <span class="service-price">98%</span>
      </div>
    </div>
  `,
  story: `
    <span class="modal-tag">News Article &middot; PB Daily</span>
    <h2 class="modal-title" id="modalTitle">Reinventing Doorstep Car Care</h2>
    <p class="modal-lead">Perfect Boys Detailing pairs waterless eco-friendly care with 3M machine polishing and carbon-matrix Graphene coatings—straight to your home parking spot.</p>
    <div class="service-list">
      <div class="service-item">
        <div>
          <h3>90% Less Water Used</h3>
          <p>Eco-conscious detailing methods built to protect paint and driveways.</p>
        </div>
        <span class="service-price">Eco</span>
      </div>
      <div class="service-item">
        <div>
          <h3>94% On-Time Delivery</h3>
          <p>Disciplined doorstep scheduling with transparent rates and repeat trust.</p>
        </div>
        <span class="service-price">92% Repeat</span>
      </div>
    </div>
  `
};

const OWNER_WA = "919944178327";
const OWNER_EMAIL = "perfectboysdetailing@gmail.com";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildBookingLinks({ refId, name, phone, email, service, price, notes, source }) {
  const lines = [
    `*New ${source} — Perfect Boys Detailing*`,
    `Booking ID: ${refId}`,
    `Name: ${name}`,
    `Phone: ${phone}`
  ];
  if (email) lines.push(`Email: ${email}`);
  lines.push(`Service: ${service} (${price})`);
  if (notes) lines.push(`Details: ${notes}`);
  lines.push("", "Please confirm my doorstep slot. Thank you!");

  const plainText = lines.join("\n").replace(/\*/g, "");
  const waUrl = `https://wa.me/${OWNER_WA}?text=${encodeURIComponent(lines.join("\n"))}`;
  const mailSubject = `${source} ${refId} — ${service}`;
  const mailUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(plainText)}`;

  return { plainText, waUrl, mailUrl };
}

function renderBookingReceipt({ refId, name, phone, email, service, price, notes, waUrl, mailUrl, apiResult }) {
  const sentBoth = apiResult && apiResult.ownerSent && apiResult.customerSent;
  const sentPartial = apiResult && (apiResult.ownerSent || apiResult.customerSent) && !sentBoth;

  let statusLabel = "WhatsApp Ready";
  let titleText = `Booking details ready, ${escapeHtml(name)}!`;
  let subText = `Silent WhatsApp API isn&rsquo;t connected yet &mdash; tap <strong>Send on WhatsApp</strong> below to notify <strong>9944178327</strong> immediately and keep your receipt.`;

  if (sentBoth) {
    statusLabel = "Sent Silently";
    titleText = `Booking confirmed, ${escapeHtml(name)}!`;
    subText = `WhatsApp alert sent to our team (<strong>9944178327</strong>) and confirmation sent to <strong>${escapeHtml(phone)}</strong>.`;
  } else if (sentPartial) {
    statusLabel = "Partially Sent";
    titleText = `Booking received, ${escapeHtml(name)}!`;
    subText = apiResult.ownerSent
      ? `Alert sent to our team (<strong>9944178327</strong>). We&rsquo;ll reach out to <strong>${escapeHtml(phone)}</strong> shortly to confirm your slot.`
      : `Confirmation sent to <strong>${escapeHtml(phone)}</strong>. Tap below if you&rsquo;d also like to message our team directly.`;
  }

  return `
    <div class="book-receipt">
      <div class="receipt-head">
        <span class="micro-pill micro-pill-red">${escapeHtml(refId)}</span>
        <span class="receipt-status"><span class="badge-dot"></span>${statusLabel}</span>
      </div>
      <h3 class="receipt-title">${titleText}</h3>
      <p class="receipt-sub">${subText}</p>
      <div class="receipt-rows">
        <div><span>Service</span><strong>${escapeHtml(service)}</strong></div>
        <div><span>Rate</span><strong>${escapeHtml(price)}</strong></div>
        <div><span>Phone</span><strong>${escapeHtml(phone)}</strong></div>
        ${email ? `<div><span>Email</span><strong>${escapeHtml(email)}</strong></div>` : ""}
        ${notes ? `<div><span>Details</span><strong>${escapeHtml(notes)}</strong></div>` : ""}
      </div>
      <div class="receipt-actions">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="glass-action-tab glass-action-wa">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.5 11.9c0 4.7-3.8 8.5-8.5 8.5-1.5 0-2.9-.4-4.1-1.1L3.5 20.5l1.2-4.2A8.46 8.46 0 0 1 3.5 12C3.5 7.2 7.3 3.4 12 3.4s8.5 3.8 8.5 8.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
            <path d="M9.4 8.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.8-.9 2s.9 2.4 1 2.5c.1.2 1.7 2.7 4.2 3.7 2.1.8 2.5.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.5-.3l-1.5-.7c-.2-.1-.4-.1-.5.1l-.7.8c-.1.1-.2.2-.5.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.2 0-.4.1-.5l.4-.5c.1-.1.2-.3.2-.4 0-.1 0-.3-.1-.4l-.7-1.6Z" fill="currentColor" />
          </svg>
          <span>${sentBoth ? "Open Chat" : "Send on WhatsApp"}</span>
        </a>
        <a href="${mailUrl}" class="glass-action-tab glass-action-call">
          <span>Email Backup</span>
        </a>
        <button type="button" class="receipt-copy-btn" data-copy-receipt>Copy Receipt</button>
      </div>
      <p class="receipt-foot">Daily 9:00 AM &ndash; 6:00 PM &middot; Call: 9944178327 / 6374047436</p>
    </div>
  `;
}

async function submitBookingSilently(payload) {
  try {
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await res.json().catch(() => ({ ok: false }));
  } catch {
    return { ok: false, configured: false };
  }
}

function wireCopyReceipt(container, plainText) {
  const btn = container.querySelector("[data-copy-receipt]");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      btn.textContent = "Copied!";
      setTimeout(() => {
        btn.textContent = "Copy Receipt";
      }, 1800);
    } catch {
      btn.textContent = "Copy manually";
    }
  });
}

function openModal(type, preselectedService = "Water Wash") {
  const html =
    type === "book" ? buildBookModal(preselectedService) : modalTemplates[type];
  if (!html) return;

  setDrawer(false);
  modalContent.innerHTML = html;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  updateScrollLock();

  const jumpBtn = document.getElementById("modalBookJump");
  if (jumpBtn) {
    jumpBtn.addEventListener("click", () => openModal("book"));
  }

  const form = document.getElementById("bookForm");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending booking...";
      }

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const service = String(data.get("package") || "Water Wash");
      const notes = String(data.get("address") || "").trim();
      const price = serviceCatalog[service] || "Custom Quote";
      const refId = `PB-${Math.floor(1000 + Math.random() * 9000)}`;

      const { plainText, waUrl, mailUrl } = buildBookingLinks({
        refId,
        name,
        phone,
        email,
        service,
        price,
        notes,
        source: "Booking Request"
      });

      const apiResult = await submitBookingSilently({
        refId,
        name,
        phone,
        email,
        service,
        price,
        notes,
        source: "Booking Request"
      });

      form.outerHTML = renderBookingReceipt({
        refId,
        name,
        phone,
        email,
        service,
        price,
        notes,
        waUrl,
        mailUrl,
        apiResult
      });
      wireCopyReceipt(modalContent, plainText);
    });
  }
}

function openLightbox(src, caption) {
  setDrawer(false);
  modalContent.innerHTML = `
    <span class="modal-tag">Our Work</span>
    <img src="${src}" alt="${caption}" class="lightbox-img" />
    <p class="modal-lead" style="margin-bottom:0">${caption}</p>
  `;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  updateScrollLock();
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
  updateScrollLock();
}

// =========================================
// CATEGORY SWITCHER
// =========================================
function setCategory(cat) {
  const isCoating = cat === "coating";
  document.querySelectorAll(".cat-tab").forEach((tab) => {
    const active = tab.dataset.cat === (isCoating ? "coating" : "wash");
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  const panelWash = document.getElementById("panelWash");
  const panelCoating = document.getElementById("panelCoating");
  if (panelWash && panelCoating) {
    panelWash.classList.toggle("active", !isCoating);
    panelCoating.classList.toggle("active", isCoating);
  }
  if (lenis) {
    requestAnimationFrame(() => lenis.resize());
  }
}

document.querySelectorAll(".cat-tab").forEach((tab) => {
  tab.addEventListener("click", () => setCategory(tab.dataset.cat));
});

document.querySelectorAll("[data-book-service]").forEach((btn) => {
  btn.addEventListener("click", () => openModal("book", btn.dataset.bookService));
});

document.querySelectorAll("[data-lightbox]").forEach((btn) => {
  btn.addEventListener("click", () => openLightbox(btn.dataset.lightbox, btn.dataset.caption));
});

// Close drawer cleanly when clicking an anchor link inside it
document.querySelectorAll("[data-drawer-nav]").forEach((link) => {
  link.addEventListener("click", () => setDrawer(false));
});

// Contact inquiry form submission → silent /api/book WhatsApp Cloud API + receipt fallback
const contactForm = document.getElementById("contactForm");
const contactFeedback = document.getElementById("contactFeedback");
if (contactForm && contactFeedback) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const origLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "Water Wash");
    const notes = String(data.get("message") || "").trim();
    const price = serviceCatalog[service] || "Custom Quote";
    const refId = `PB-${Math.floor(1000 + Math.random() * 9000)}`;

    const { plainText, waUrl, mailUrl } = buildBookingLinks({
      refId,
      name,
      phone,
      email,
      service,
      price,
      notes,
      source: "Inquiry"
    });

    const apiResult = await submitBookingSilently({
      refId,
      name,
      phone,
      email,
      service,
      price,
      notes,
      source: "Inquiry"
    });

    contactFeedback.innerHTML = renderBookingReceipt({
      refId,
      name,
      phone,
      email,
      service,
      price,
      notes,
      waUrl,
      mailUrl,
      apiResult
    });
    wireCopyReceipt(contactFeedback, plainText);
    contactForm.reset();

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = origLabel;
    }
  });
}

// IntersectionObserver scroll-reveal animation
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

document.querySelectorAll("[data-modal]").forEach((el) => {
  el.addEventListener("click", () => openModal(el.dataset.modal));
});

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    setDrawer(false);
    searchDropdown.classList.remove("open");
  }
});
