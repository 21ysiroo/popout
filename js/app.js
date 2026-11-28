let activeProject = PROJECTS[0];
let deferredPrompt = null;

const el = {
  projectRole: document.getElementById("projectRole"),
  projectTitle: document.getElementById("projectTitle"),
  projectTagline: document.getElementById("projectTagline"),
  projectQuote: document.getElementById("projectQuote"),
  popoutImg: document.getElementById("popoutImg"),
  popoutCard: document.getElementById("popoutCard"),
  repoLink: document.getElementById("repoLink"),
  skillStrip: document.getElementById("skillStrip"),
  statsBox: document.getElementById("statsBox"),
  rosterGrid: document.getElementById("rosterGrid"),
  openDemoBtn: document.getElementById("openDemoBtn"),
  demoModal: document.getElementById("demoModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalBody: document.getElementById("modalBody"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  installBtn: document.getElementById("installBtn")
};

function renderHero(project) {
  activeProject = project;
  el.projectRole.textContent = project.role;
  el.projectTitle.textContent = project.title;
  el.projectTagline.textContent = project.tagline;
  el.projectQuote.textContent = `“${project.quote}”`;
  el.popoutImg.src = project.image;
  el.popoutImg.alt = project.title;
  el.repoLink.href = project.repoUrl;

  el.skillStrip.innerHTML = project.skills
    .map(
      (s) => `
      <div class="skill-chip">
        <i data-lucide="${s.icon}"></i>
        <span>${s.label}</span>
      </div>`
    )
    .join("");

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
  el.rosterGrid.innerHTML = PROJECTS.map(
    (p, idx) => `
    <button class="roster-card ${idx === 0 ? "active" : ""}" data-id="${p.id}" type="button">
      <img src="${p.image}" alt="${p.title}" loading="lazy" />
      <span class="roster-card-title">${p.title}</span>
      <span class="roster-card-sub">${p.role}</span>
    </button>`
  ).join("");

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

/* EFEK POP-OUT 3D PARALLAX */
el.popoutCard.addEventListener("mousemove", (e) => {
  const rect = el.popoutCard.getBoundingClientRect();
  const xNorm = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
  const yNorm = (e.clientY - rect.top) / rect.height - 0.5;
  el.popoutImg.style.setProperty("--rx", `${(xNorm * 22).toFixed(1)}px`);
  el.popoutImg.style.setProperty("--ry", `${(yNorm * 16).toFixed(1)}px`);
});

el.popoutCard.addEventListener("mouseleave", () => {
  el.popoutImg.style.setProperty("--rx", "0px");
  el.popoutImg.style.setProperty("--ry", "0px");
});

/* MODAL INTERAKTIF */
function openInteractiveModal(project) {
  el.modalTitle.textContent = `${project.title} — ${project.sandboxTitle || "Interactive Mode"}`;
  if (project.demoUrl) {
    el.modalBody.innerHTML = `
      <iframe id="demoIframe" class="demo-frame" src="${project.demoUrl}" title="${project.title}"></iframe>
    `;
  } else {
    // Mini interactive playground bawaan jika belum ada URL demo eksternal
    el.modalBody.innerHTML = `
      <div id="demoIframe" class="demo-frame" style="background:#0f172a;color:#f8fafc;padding:1.25rem;overflow:auto;">
        <p style="color:#38bdf8;font-weight:700;margin-bottom:0.75rem;">Interactive Sandbox (${project.title})</p>
        <p style="color:#94a3b8;font-size:0.9rem;margin-bottom:1rem;">
          Tambahkan <code>demoUrl</code> di <code>js/projects.js</code> untuk memuat URL web asli secara langsung di sini.
        </p>
        <button id="testClickBtn" class="btn btn-primary" type="button">Klik Uji Interaksi</button>
        <p id="testCounter" style="margin-top:0.85rem;font-weight:600;">Interaksi tercatat: 0x</p>
      </div>
    `;
    let count = 0;
    document.getElementById("testClickBtn")?.addEventListener("click", () => {
      count += 1;
      document.getElementById("testCounter").textContent = `Interaksi tercatat: ${count}x`;
    });
  }
  el.demoModal.classList.remove("hidden");
  if (window.lucide) window.lucide.createIcons();
}

el.openDemoBtn.addEventListener("click", () => openInteractiveModal(activeProject));
el.closeModalBtn.addEventListener("click", () => el.demoModal.classList.add("hidden"));
el.modalBackdrop.addEventListener("click", () => el.demoModal.classList.add("hidden"));

document.querySelectorAll("[data-viewport]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const frame = document.getElementById("demoIframe");
    if (!frame) return;
    frame.classList.toggle("mobile-view", btn.dataset.viewport === "mobile");
  });
});

/* PWA INSTALL & SERVICE WORKER */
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
