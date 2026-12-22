// Portfolio interactions: nav, scroll progress, reveals, count-ups, portrait tilt, copy email.
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  // Mobile menu
  const toggle = $("#navToggle"), nav = $("#nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // Header background, progress bar, timeline fill
  const header = $("#header"), bar = $("#progressBar"), timeline = $("#timeline");
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 10);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      timeline.style.setProperty("--tl", p.toFixed(3));
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Active section in the nav
  const links = new Map($$(".nav a[href^='#']").map(a => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.remove("active"));
      const id = e.target.id === "projects" ? "work" : e.target.id;
      links.get(id)?.classList.add("active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));

  // Scroll reveal, staggered within each group
  const groups = new Map();
  $$(".reveal").forEach(el => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    el.style.setProperty("--stagger", `${Math.min(i, 5) * 90}ms`);
    groups.set(parent, i + 1);
  });
  if (reduced || !("IntersectionObserver" in window)) {
    $$(".reveal").forEach(el => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(el => io.observe(el));
  }

  // Count-up metrics
  const fmt = (v, dec) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US");
  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10);
    if (reduced || to === 0) { el.textContent = fmt(to, dec); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e, dec);
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(0, dec);
    requestAnimationFrame(step);
  };
  setTimeout(() => $$(".count").forEach(countUp), 550);

  // Portrait tilt on pointer move
  const portrait = $("#portrait");
  if (portrait && !reduced && matchMedia("(hover: hover)").matches) {
    const frame = $(".portrait-frame", portrait);
    portrait.addEventListener("pointermove", e => {
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty("--ry", `${x * 8}deg`);
      frame.style.setProperty("--rx", `${-y * 8}deg`);
    });
    portrait.addEventListener("pointerleave", () => {
      frame.style.setProperty("--ry", "0deg");
      frame.style.setProperty("--rx", "0deg");
    });
  }

  // Copy email
  const toast = $("#toast");
  const show = msg => { toast.textContent = msg; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); };
  $("#copyEmail")?.addEventListener("click", async e => {
    const email = e.currentTarget.dataset.copy;
    try { await navigator.clipboard.writeText(email); show("Email copied"); }
    catch { location.href = `mailto:${email}`; }
  });
})();
