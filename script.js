// Fills the page from content.js and runs the animations.
(function () {
  const $ = (s) => document.querySelector(s);

  // ---- text fields ----
  document.querySelectorAll("[data-field]").forEach((el) => {
    el.textContent = SITE[el.dataset.field] || "";
  });
  document.querySelectorAll("[data-line]").forEach((el) => {
    el.textContent = SITE.name[+el.dataset.line] || "";
  });
  $("#year").textContent = new Date().getFullYear();

  $("#bio").innerHTML = SITE.bio.map((p) => `<p>${escape(p)}</p>`).join("");

  // ---- accomplishments ----
  $("#timeline").innerHTML = SITE.accomplishments
    .map((a) => {
      const title = a.link
        ? `<a href="${escape(a.link)}" target="_blank" rel="noopener">${escape(a.title)} ↗</a>`
        : escape(a.title);
      return `<li><time>${escape(a.date)}</time>
        <div><h3>${title}</h3><p>${escape(a.detail || "")}</p></div></li>`;
    })
    .join("");

  // ---- burst links: spread evenly on an ellipse around the name ----
  const burst = $("#burst");
  const n = SITE.links.length;
  SITE.links.forEach((link, i) => {
    const a = document.createElement("a");
    a.className = "chip";
    a.href = link.url;
    if (/^https?:/.test(link.url)) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = `${escape(link.label)} ↗`;
    a.style.setProperty("--i", i);
    a.dataset.angle = (-90 + (360 / n) * i + 360 / n / 2) * (Math.PI / 180);
    a.style.setProperty("--r", `${(i % 2 ? 1 : -1) * (3 + (i * 7) % 6)}deg`);
    burst.appendChild(a);
  });

  function placeChips() {
    const mobile = innerWidth < 700;
    const rx = mobile ? Math.min(innerWidth * 0.3, 130) : Math.min(innerWidth * 0.3, 380);
    const ry = mobile ? 250 : 230;
    burst.querySelectorAll(".chip").forEach((c) => {
      const t = +c.dataset.angle;
      c.style.setProperty("--x", `${Math.round(Math.cos(t) * rx)}px`);
      c.style.setProperty("--y", `${Math.round(Math.sin(t) * ry)}px`);
    });
  }
  placeChips();
  addEventListener("resize", placeChips);

  const btn = $(".name"), hero = $(".hero"), hint = $(".hint");
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    hero.classList.toggle("opened", open);
    burst.inert = !open;
    hint.textContent = open ? "find me here" : SITE.tagline;
  });

  // ---- fade sections in on scroll ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible"));
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  function escape(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
})();
