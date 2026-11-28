let activeProject = PROJECTS[0];
let deferredPrompt = null;

const el = {
  projectRole: document.getElementById("projectRole"),
  projectTitle: document.getElementById("projectTitle"),
  projectTagline: document.getElementById("projectTagline"),
  projectQuote: document.getElementById("projectQuote"),
  popoutImg: document.getElementById("popoutImg"),
  popoutCard: document.getElementById("popoutCard"),
  popoutBadge: document.getElementById("popoutBadge"),
  repoLink: document.getElementById("repoLink"),
  skillStrip: document.getElementById("skillStrip"),
  skillDetail: document.getElementById("skillDetail"),
  statsBox: document.getElementById("statsBox"),
  rosterGrid: document.getElementById("rosterGrid"),
  rosterCount: document.getElementById("rosterCount"),
  openDemoBtn: document.getElementById("openDemoBtn"),
  demoModal: document.getElementById("demoModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalBody: document.getElementById("modalBody"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  viewDesktopBtn: document.getElementById("viewDesktopBtn"),
  viewMobileBtn: document.getElementById("viewMobileBtn"),
  installBtn: document.getElementById("installBtn")
};

function createFallbackSvg(project) {
  const accent = project.accent || "#38bdf8";
  const shortName = project.title.slice(0, 14);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#f97316" stop-opacity="0.85"/>
        </linearGradient>
      </defs>
      <rect x="85" y="105" width="430" height="255" rx="22" fill="#0f172a" stroke="${accent}" stroke-width="3"/>
      <rect x="108" y="132" width="384" height="24" rx="8" fill="#1e293b"/>
      <circle cx="126" cy="144" r="5" fill="#f97316"/>
      <circle cx="142" cy="144" r="5" fill="#facc15"/>
      <circle cx="158" cy="144" r="5" fill="#38bdf8"/>
      <rect x="108" y="172" width="220" height="165" rx="14" fill="#172554"/>
      <rect x="344" y="172" width="148" height="78" rx="14" fill="url(#g1)"/>
      <rect x="344" y="262" width="148" height="75" rx="14" fill="#1e293b"/>
      <polygon points="300,22 365,112 235,112" fill="url(#g1)"/>
      <circle cx="300" cy="68" r="24" fill="#070b14" stroke="#f8fafc" stroke-width="3"/>
      <text x="218" y="262" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="22" font-weight="800">${shortName}</text>
      <text x="218" y="292" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="14">3D POP-OUT PREVIEW</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function attachSmartImage(imgEl, project) {
  const fallback = createFallbackSvg(project);
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = fallback;
  };
  imgEl.src = project.image || fallback;
}

function renderHero(project) {
  activeProject = project;
  document.documentElement.style.setProperty("--accent", project.accent || "#38bdf8");

  el.projectRole.textContent = project.role;
  el.projectTitle.textContent = project.title;
  el.projectTagline.textContent = project.tagline;
  el.projectQuote.textContent = `“${project.quote}”`;
  el.popoutBadge.textContent = `${project.title.toUpperCase()} • 3D STAGE`;
  el.repoLink.href = project.repoUrl || "#";

  attachSmartImage(el.popoutImg, project);

  el.skillStrip.innerHTML = project.skills
    .map(
      (s, idx) => `
      <button class="skill-chip ${idx === 0 ? "active" : ""}" data-skill-idx="${idx}" type="button">
        <i data-lucide="${s.icon}"></i>
        <span>${s.label}</span>
      </button>`
    )
    .join("");

  el.skillDetail.textContent = project.skills[0]?.detail || "";

  el.skillStrip.querySelectorAll(".skill-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      el.skillStrip.querySelectorAll(".skill-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const item = project.skills[Number(chip.dataset.skillIdx)];
      el.skillDetail.textContent = item?.detail || "";
    });
  });

  el.statsBox.innerHTML = project.stats
    .map(
      (st) => `
      <div class="stat-row">
        <span>${st.label}</span>
        <div class="stat-track">
          <div class="stat-fill" style="width: ${st.value}%"></div>
        </div>
        <strong>${st.value}</strong>
      </div>`
    )
    .join("");

  document.querySelectorAll(".roster-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.id === project.id);
  });

  if (window.lucide) window.lucide.createIcons();
}

function renderRoster() {
  el.rosterCount.textContent = `${PROJECTS.length} PROJECTS`;
  el.rosterGrid.innerHTML = PROJECTS.map(
    (p, idx) => `
    <button class="roster-card ${idx === 0 ? "active" : ""}" data-id="${p.id}" type="button">
      <img class="roster-thumb" src="" alt="${p.title}" loading="lazy" />
      <span class="roster-card-title">${p.title}</span>
      <span class="roster-card-sub">${p.role}</span>
    </button>`
  ).join("");

  el.rosterGrid.querySelectorAll(".roster-card").forEach((card, idx) => {
    const thumb = card.querySelector(".roster-thumb");
    attachSmartImage(thumb, PROJECTS[idx]);
  });

  el.rosterGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".roster-card");
    if (!card) return;
    const found = PROJECTS.find((item) => item.id === card.dataset.id);
    if (found) {
      renderHero(found);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

/* EFEK POP-OUT 3D PARALLAX & TILT */
function updatePopoutTilt(clientX, clientY) {
  const rect = el.popoutCard.getBoundingClientRect();
  const xNorm = Math.min(Math.max((clientX - rect.left) / rect.width - 0.5, -0.5), 0.5);
  const yNorm = Math.min(Math.max((clientY - rect.top) / rect.height - 0.5, -0.5), 0.5);
  el.popoutImg.style.setProperty("--rx", `${(xNorm * 26).toFixed(1)}px`);
  el.popoutImg.style.setProperty("--ry", `${(yNorm * 18).toFixed(1)}px`);
  el.popoutImg.style.setProperty("--rotY", `${(xNorm * 12).toFixed(1)}deg`);
  el.popoutImg.style.setProperty("--rotX", `${(-yNorm * 10).toFixed(1)}deg`);
}

function resetPopoutTilt() {
  el.popoutImg.style.setProperty("--rx", "0px");
  el.popoutImg.style.setProperty("--ry", "0px");
  el.popoutImg.style.setProperty("--rotX", "0deg");
  el.popoutImg.style.setProperty("--rotY", "0deg");
}

el.popoutCard.addEventListener("mousemove", (e) => updatePopoutTilt(e.clientX, e.clientY));
el.popoutCard.addEventListener("touchmove", (e) => {
  if (e.touches[0]) updatePopoutTilt(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
el.popoutCard.addEventListener("mouseleave", resetPopoutTilt);
el.popoutCard.addEventListener("touchend", resetPopoutTilt);

/* SANDBOX INTERAKTIF */
function buildSandboxHtml(project) {
  if (project.sandboxType === "kanban") {
    return `
      <div id="demoIframe" class="demo-frame" style="background:#0f172a;color:#f8fafc;padding:1.25rem;overflow:auto;">
        <h4 style="color:#38bdf8;margin-bottom:0.4rem;">Interactive Board — ${project.title}</h4>
        <p style="color:#94a3b8;font-size:0.88rem;margin-bottom:1rem;">Klik tombol status untuk memindahkan tugas secara langsung.</p>
        <div id="kanbanList" style="display:grid;gap:0.75rem;"></div>
      </div>
    `;
  }

  if (project.sandboxType === "budget") {
    return `
      <div id="demoIframe" class="demo-frame" style="background:#0f172a;color:#f8fafc;padding:1.25rem;overflow:auto;">
        <h4 style="color:#22c55e;margin-bottom:0.4rem;">Budget 50/30/20 Simulator — ${project.title}</h4>
        <p style="color:#94a3b8;font-size:0.88rem;margin-bottom:1rem;">Pilih atau ketik pemasukan untuk melihat pembagian pos otomatis.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
          <button class="btn btn-secondary budget-preset" data-income="3000000" type="button">Rp3.000.000</button>
          <button class="btn btn-secondary budget-preset" data-income="5000000" type="button">Rp5.000.000</button>
          <button class="btn btn-secondary budget-preset" data-income="8500000" type="button">Rp8.500.000</button>
        </div>
        <div id="budgetResult" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0.75rem;"></div>
      </div>
    `;
  }

  if (project.sandboxType === "weather") {
    return `
      <div id="demoIframe" class="demo-frame" style="background:#0f172a;color:#f8fafc;padding:1.25rem;overflow:auto;">
        <h4 style="color:#c084fc;margin-bottom:0.4rem;">Interactive City Preview — ${project.title}</h4>
        <p style="color:#94a3b8;font-size:0.88rem;margin-bottom:1rem;">Klik kota untuk menguji tampilan kondisi & saran aktivitas.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
          <button class="btn btn-secondary weather-city" data-city="jakarta" type="button">Jakarta</button>
          <button class="btn btn-secondary weather-city" data-city="bandung" type="button">Bandung</button>
          <button class="btn btn-secondary weather-city" data-city="bali" type="button">Bali</button>
        </div>
        <div id="weatherCard" style="padding:1rem;border-radius:0.75rem;background:#131f36;border:1px solid rgba(148,163,184,0.2);"></div>
      </div>
    `;
  }

  return `
    <div id="demoIframe" class="demo-frame" style="background:#0f172a;color:#f8fafc;padding:1.25rem;overflow:auto;">
      <h4 style="color:#38bdf8;margin-bottom:0.4rem;">Interactive Simulator — ${project.title}</h4>
      <p style="color:#94a3b8;font-size:0.88rem;margin-bottom:1rem;">Klik item untuk menambah ke keranjang dan melihat total otomatis.</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
        <button class="btn btn-secondary pos-item" data-price="15000" type="button">+ Kopi Susu (Rp15.000)</button>
        <button class="btn btn-secondary pos-item" data-price="22000" type="button">+ Roti Bakar (Rp22.000)</button>
        <button class="btn btn-secondary pos-item" data-price="18000" type="button">+ Mie Goreng (Rp18.000)</button>
        <button class="btn btn-ghost" id="posReset" type="button">Reset</button>
      </div>
      <div style="padding:1rem;border-radius:0.75rem;background:#131f36;border:1px solid rgba(148,163,184,0.2);">
        <div>Jumlah Item: <strong id="posQty">0</strong></div>
        <div style="margin-top:0.35rem;font-size:1.1rem;color:#38bdf8;">Total: <strong id="posTotal">Rp0</strong></div>
      </div>
    </div>
  `;
}

function initSandboxEvents(project) {
  if (project.sandboxType === "kanban") {
    const tasks = [
      { id: 1, title: "Setup PWA Manifest & Cache", status: "Done" },
      { id: 2, title: "Desain Efek Pop-Out 3D", status: "In Progress" },
      { id: 3, title: "Uji Tampilan Ultra-Wide & HP", status: "Todo" }
    ];
    const nextStatus = { Todo: "In Progress", "In Progress": "Done", Done: "Todo" };
    const container = document.getElementById("kanbanList");

    const draw = () => {
      container.innerHTML = tasks
        .map(
          (t) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.85rem 1rem;border-radius:0.75rem;background:#131f36;border:1px solid rgba(148,163,184,0.2);">
            <span>${t.title}</span>
            <button class="btn btn-ghost kanban-toggle" data-id="${t.id}" type="button">${t.status}</button>
          </div>`
        )
        .join("");

      container.querySelectorAll(".kanban-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = tasks.find((x) => x.id === Number(btn.dataset.id));
          if (item) {
            item.status = nextStatus[item.status];
            draw();
          }
        });
      });
    };
    draw();
    return;
  }

  if (project.sandboxType === "budget") {
    const fmt = (n) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
    const resultEl = document.getElementById("budgetResult");

    const renderBudget = (income) => {
      const boxes = [
        { label: "Kebutuhan (50%)", val: income * 0.5 },
        { label: "Gaya Hidup (30%)", val: income * 0.3 },
        { label: "Tabungan (20%)", val: income * 0.2 }
      ];
      resultEl.innerHTML = boxes
        .map(
          (b) => `
          <div style="padding:1rem;border-radius:0.75rem;background:#131f36;border:1px solid rgba(148,163,184,0.2);">
            <div style="color:#94a3b8;font-size:0.82rem;">${b.label}</div>
            <div style="color:#22c55e;font-weight:800;font-size:1.1rem;margin-top:0.3rem;">${fmt(b.val)}</div>
          </div>`
        )
        .join("");
    };

    renderBudget(5000000);
    document.querySelectorAll(".budget-preset").forEach((btn) => {
      btn.addEventListener("click", () => renderBudget(Number(btn.dataset.income || 0)));
    });
    return;
  }

  if (project.sandboxType === "weather") {
    const cities = {
      jakarta: { name: "Jakarta", temp: "32°C", cond: "Cerah Berawan", tip: "Gunakan sunblock & bawa botol minum." },
      bandung: { name: "Bandung", temp: "23°C", cond: "Hujan Ringan Sore", tip: "Siapkan jaket tipis dan payung lipat." },
      bali: { name: "Bali", temp: "29°C", cond: "Angin Pantai Segar", tip: "Nyaman untuk aktivitas luar ruang pagi/sore." }
    };
    const cardEl = document.getElementById("weatherCard");

    const renderCity = (key) => {
      const c = cities[key] || cities.jakarta;
      cardEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;">
          <div>
            <div style="font-size:1.15rem;font-weight:800;">${c.name}</div>
            <div style="color:#c084fc;font-size:0.9rem;margin-top:0.2rem;">${c.cond}</div>
          </div>
          <div style="font-size:1.8rem;font-weight:800;">${c.temp}</div>
        </div>
        <p style="color:#94a3b8;font-size:0.88rem;margin-top:0.75rem;">Saran: ${c.tip}</p>
      `;
    };

    renderCity("jakarta");
    document.querySelectorAll(".weather-city").forEach((btn) => {
      btn.addEventListener("click", () => renderCity(btn.dataset.city));
    });
    return;
  }

  let qty = 0;
  let total = 0;
  const fmt = (n) => `Rp${n.toLocaleString("id-ID")}`;
  const qtyEl = document.getElementById("posQty");
  const totalEl = document.getElementById("posTotal");

  document.querySelectorAll(".pos-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      qty += 1;
      total += Number(btn.dataset.price || 0);
      qtyEl.textContent = String(qty);
      totalEl.textContent = fmt(total);
    });
  });

  document.getElementById("posReset")?.addEventListener("click", () => {
    qty = 0;
    total = 0;
    qtyEl.textContent = "0";
    totalEl.textContent = fmt(0);
  });
}

function openInteractiveModal(project) {
  el.modalTitle.textContent = `${project.title} — Interactive Mode`;
  if (project.demoUrl) {
    el.modalBody.innerHTML = `
      <iframe id="demoIframe" class="demo-frame" src="${project.demoUrl}" title="${project.title}"></iframe>
    `;
  } else {
    el.modalBody.innerHTML = buildSandboxHtml(project);
    initSandboxEvents(project);
  }
  el.viewDesktopBtn.classList.add("active");
  el.viewMobileBtn.classList.remove("active");
  el.demoModal.classList.remove("hidden");
  if (window.lucide) window.lucide.createIcons();
}

el.openDemoBtn.addEventListener("click", () => openInteractiveModal(activeProject));
el.closeModalBtn.addEventListener("click", () => el.demoModal.classList.add("hidden"));
el.modalBackdrop.addEventListener("click", () => el.demoModal.classList.add("hidden"));

el.viewDesktopBtn.addEventListener("click", () => {
  document.getElementById("demoIframe")?.classList.remove("mobile-view");
  el.viewDesktopBtn.classList.add("active");
  el.viewMobileBtn.classList.remove("active");
});

el.viewMobileBtn.addEventListener("click", () => {
  document.getElementById("demoIframe")?.classList.add("mobile-view");
  el.viewMobileBtn.classList.add("active");
  el.viewDesktopBtn.classList.remove("active");
});

/* PWA */
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  el.installBtn.classList.remove("hidden");
});

el.installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  el.installBtn.classList.add("hidden");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

renderRoster();
renderHero(PROJECTS[0]);
