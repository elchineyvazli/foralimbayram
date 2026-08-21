const root = document.documentElement;
const body = document.body;
const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const themeButtons = document.querySelectorAll("[data-theme-toggle]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("alim-theme");
} catch {
  savedTheme = null;
}
const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
root.dataset.theme = savedTheme || preferredTheme;

function updateThemeControls() {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = root.dataset.theme === "dark" ? "#080907" : "#e9e9e2";
  themeButtons.forEach((button) => {
    button.textContent = nextTheme === "light" ? "Light" : "Dark";
    button.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
  });
}

updateThemeControls();

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("alim-theme", root.dataset.theme);
    } catch {
      // Theme selection still works for this page when storage is unavailable.
    }
    updateThemeControls();
  });
});

function closeMenu() {
  if (!menuButton || !mobileMenu) return;
  menuButton.setAttribute("aria-expanded", "false");
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  body.classList.remove("menu-open");
}

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.classList.toggle("is-open", !isOpen);
    mobileMenu.setAttribute("aria-hidden", String(isOpen));
    body.classList.toggle("menu-open", !isOpen);
  });

  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const progress = document.querySelector("[data-scroll-progress]");
let ticking = false;

function updateScrollUi() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  if (progress) progress.style.transform = `scaleX(${ratio})`;
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUi);
      ticking = true;
    }
  },
  { passive: true },
);
updateScrollUi();

const revealItems = document.querySelectorAll("[data-reveal]");
if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8%" },
  );
  revealItems.forEach((item) => observer.observe(item));
}

if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const media = card.querySelector(".project-media");
    if (!media) return;

    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      media.style.setProperty("--tilt-x", `${y * -3.2}deg`);
      media.style.setProperty("--tilt-y", `${x * 3.2}deg`);
    });

    card.addEventListener("pointerleave", () => {
      media.style.setProperty("--tilt-x", "0deg");
      media.style.setProperty("--tilt-y", "0deg");
    });
  });
}

const lightboxItems = document.querySelectorAll("[data-lightbox]");
if (lightboxItems.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Project image viewer");
  dialog.innerHTML = `
    <img alt="" data-lightbox-image>
    <div class="lightbox-bar">
      <span data-lightbox-caption>Project image</span>
      <button class="lightbox-close" type="button" aria-label="Close image viewer">×</button>
    </div>
  `;
  body.appendChild(dialog);

  const dialogImage = dialog.querySelector("[data-lightbox-image]");
  const dialogCaption = dialog.querySelector("[data-lightbox-caption]");
  const closeButton = dialog.querySelector(".lightbox-close");

  lightboxItems.forEach((item) => {
    item.addEventListener("click", () => {
      const image = item.querySelector("img");
      if (!image) return;
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      dialogCaption.textContent = image.alt || "Project image";
      dialog.showModal();
    });
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const bounds = dialog.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
}

document.querySelectorAll("video[autoplay]").forEach((video) => {
  video.muted = true;
  const playAttempt = video.play();
  if (playAttempt) playAttempt.catch(() => video.setAttribute("controls", ""));
});

const contactForm = document.querySelector("[data-contact-form]");
if (contactForm) {
  const status = contactForm.querySelector("[data-form-status]");
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const subject = String(data.get("subject") || "Portfolio enquiry").trim();
    const message = String(data.get("message") || "").trim();
    const bodyText = `Hello Alim,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`;
    const href = `mailto:bayrama@wit.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    if (status) status.textContent = "Opening your email application…";
    window.location.href = href;
  });
}

document.querySelectorAll("[data-year]").forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});
