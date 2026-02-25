/**
 * Sova BTC — Main JS
 * Navigation, roles, scroll reveal, hero particles
 */

// ── CONFIG ──
const CONFIG = {
  bridgeFeePercent: 0.5,
  defaultAPY: 8.5,
  defaultDeposit: 1.0,
  defaultMonths: 12,
  btcPrice: 95000, // illustrative BTC price in USD
  solverNames: ["Alpha", "Beta", "Gamma", "Delta"],
  auctionDurationMs: 3000,
  swapStepDelayMs: 800,
};

// ── Translations (structure for future EN version) ──
const translations = {
  uk: {
    heroTitle: "Як Sova рухає ваш Bitcoin",
    heroSubtitle: "Swap, yield та кросчейн BTC без мостів та wrapped-токенів.",
    roleLp: "Я LP (хочу дохід на BTC)",
    roleTrader: "Я трейдер (хочу кросчейн-свопи)",
    roleCurious: "Я просто цікавлюсь",
  },
  en: {
    heroTitle: "How Sova Moves Your Bitcoin",
    heroSubtitle:
      "Swap, yield, and cross-chain BTC without bridges or wrapped tokens.",
    roleLp: "I'm an LP (I want BTC yield)",
    roleTrader: "I'm a trader (fast cross-chain swaps)",
    roleCurious: "I'm just curious",
  },
};

// ── DOM Ready ──
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initRoles();
  initScrollReveal();
  initHeroParticles();
  initProblemSlider();
  initCompareToggle();
  initIntentSteps();
});

// ── Navigation ──
function initNavigation() {
  const hamburger = document.getElementById("hamburgerBtn");
  const mobileNav = document.getElementById("navMobile");
  const desktopLinks = document.querySelectorAll(".nav-desktop a");
  const mobileLinks = document.querySelectorAll(".nav-mobile a");

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    mobileNav.classList.toggle("open");
    document.body.style.overflow = mobileNav.classList.contains("open")
      ? "hidden"
      : "";
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      mobileNav.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  // Active nav on scroll
  const sections = document.querySelectorAll(".section[id]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          desktopLinks.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("href") === "#" + id),
          );
        }
      });
    },
    { threshold: 0.3, rootMargin: "-80px 0px 0px 0px" },
  );

  sections.forEach((s) => observer.observe(s));
}

// ── Role Selector ──
function initRoles() {
  const roleBtns = document.querySelectorAll(".role-btn");
  const highlightSections = document.querySelectorAll(".highlight-section");

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.role;

      // Toggle active on buttons
      roleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Highlight relevant sections
      highlightSections.forEach((sec) => {
        const relevant = sec.dataset.relevant || "";
        if (relevant.includes(role)) {
          sec.classList.add("highlighted");
        } else {
          sec.classList.remove("highlighted");
        }
      });

      // Scroll to first relevant section
      const firstRelevant = document.querySelector(
        `.highlight-section[data-relevant*="${role}"]`,
      );
      if (firstRelevant) {
        firstRelevant.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

// ── Scroll Reveal ──
function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
  );

  reveals.forEach((el) => observer.observe(el));
}

// ── Hero Particles ──
function initHeroParticles() {
  const container = document.getElementById("heroParticles");
  if (!container) return;

  for (let i = 0; i < 20; i++) {
    const p = document.createElement("div");
    p.classList.add("particle");
    p.style.left = Math.random() * 100 + "%";
    p.style.top = Math.random() * 100 + "%";
    p.style.animationDelay = Math.random() * 6 + "s";
    p.style.animationDuration = 4 + Math.random() * 4 + "s";
    const size = 2 + Math.random() * 4;
    p.style.width = size + "px";
    p.style.height = size + "px";
    if (Math.random() > 0.5) {
      p.style.background = "var(--accent-gold)";
    }
    container.appendChild(p);
  }
}

// ── Problem Slider ──
function initProblemSlider() {
  const slider = document.getElementById("btcSlider");
  const valueDisplay = document.getElementById("sliderValue");
  const classicTime = document.getElementById("classicTime");
  const classicPain = document.getElementById("classicPain");
  const sovaTime = document.getElementById("sovaTime");
  const sovaPain = document.getElementById("sovaPain");

  if (!slider) return;

  slider.addEventListener("input", () => {
    const val = parseFloat(slider.value);
    valueDisplay.textContent = val.toFixed(1) + " BTC";

    // Classic bridge: more BTC = more pain
    const classicHours = Math.round(2 + val * 1.5);
    classicTime.textContent =
      classicHours < 24
        ? `${classicHours}-${classicHours + 4} ${t("unit_hours")}`
        : `${Math.round(classicHours / 24)}-${Math.round((classicHours + 12) / 24)} ${t("unit_days")}`;
    const pain = Math.min(95, 50 + val * 5);
    classicPain.style.width = pain + "%";

    // Sova: stays fast
    const sovaMin = Math.round(3 + val * 0.5);
    sovaTime.textContent = `${sovaMin}-${sovaMin + 5} ${t("unit_mins")}`;
    const sovaPainVal = Math.min(35, 15 + val * 1.5);
    sovaPain.style.width = sovaPainVal + "%";
  });

  // trigger initial update
  slider.dispatchEvent(new Event("input"));
}

// ── Update Dynamic Translations on Language Change ──
window.updateDynamicTranslations = () => {
  const slider = document.getElementById("btcSlider");
  if (slider) slider.dispatchEvent(new Event("input"));
};

// ── Compare Table Toggle ──
function initCompareToggle() {
  const toggleBtns = document.querySelectorAll(".toggle-btn");
  const tableRows = document.querySelectorAll("#compareTable tbody tr");

  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      toggleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      tableRows.forEach((row) => {
        const highlight = row.dataset.highlight || "";
        row.classList.toggle("highlighted", highlight.includes(view));
      });
    });
  });

  // Trigger default
  const defaultBtn = document.querySelector(".toggle-btn.active");
  if (defaultBtn) defaultBtn.click();
}

// ── Intent Steps Interaction ──
function initIntentSteps() {
  const steps = document.querySelectorAll(".intent-step");

  steps.forEach((step) => {
    step.addEventListener("click", () => {
      const wasActive = step.classList.contains("active");
      steps.forEach((s) => s.classList.remove("active"));
      if (!wasActive) {
        step.classList.add("active");
      }
    });
  });
}
