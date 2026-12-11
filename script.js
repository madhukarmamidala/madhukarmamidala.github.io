// ===== Typing effect =====
const roles = ["Data Analyst", "Data Engineer", "Analytics Engineer", "GenAI Builder", "BI Developer"];
const typedEl = document.getElementById("typed");
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  const word = roles[roleIndex];
  typedEl.textContent = word.slice(0, charIndex);
  if (!deleting && charIndex < word.length) { charIndex++; setTimeout(typeLoop, 90); }
  else if (!deleting) { deleting = true; setTimeout(typeLoop, 1600); }
  else if (charIndex > 0) { charIndex--; setTimeout(typeLoop, 45); }
  else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; setTimeout(typeLoop, 300); }
}
typeLoop();

// ===== Particle network background =====
const canvas = document.getElementById("network");
const ctx = canvas.getContext("2d");
let particles = [];
const mouse = { x: null, y: null };

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  const count = Math.min(110, Math.floor((canvas.width * canvas.height) / 14000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    r: Math.random() * 2 + 1,
  }));
}

function drawNetwork() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(139, 92, 246, 0.8)";
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(110, 231, 183, ${0.18 * (1 - d / 130)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    if (mouse.x !== null) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 170) {
        ctx.strokeStyle = `rgba(110, 231, 183, ${0.5 * (1 - d / 170)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawNetwork);
}

canvas.parentElement.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
});
canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = null; });
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawNetwork();

// ===== Navbar: background on scroll + active link =====
const nav = document.getElementById("nav");
const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("section[id]");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 40);
  let current = "";
  sections.forEach((s) => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
});

// ===== Mobile menu =====
const toggle = document.getElementById("navToggle");
const menu = document.getElementById("navLinks");
toggle.addEventListener("click", () => { toggle.classList.toggle("open"); menu.classList.toggle("open"); });
navLinks.forEach((a) => a.addEventListener("click", () => { toggle.classList.remove("open"); menu.classList.remove("open"); }));

// ===== Scroll reveal + counters =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    entry.target.querySelectorAll(".counter").forEach(animateCounter);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

function animateCounter(el) {
  const target = +el.dataset.target;
  const duration = 1500;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(tick); else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

// ===== Filters (skills + projects) =====
function setupFilter(groupName, itemSelector) {
  const bar = document.querySelector(`[data-filter-group="${groupName}"]`);
  const items = document.querySelectorAll(itemSelector);
  bar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    bar.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    items.forEach((item) => {
      const show = f === "all" || item.dataset.cat.split(" ").includes(f);
      item.classList.toggle("hide", !show);
    });
  });
}
setupFilter("skills", "#skillPills .pill");
setupFilter("projects", "#projectGrid .project-card");

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();
