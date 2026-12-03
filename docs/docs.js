// The guides' search box, the menu on narrow screens, and "On this page" following the reading.
(() => {
  // ---------------------------------------------------------------- search
  const q = document.getElementById("q");
  const list = document.getElementById("results");
  const guides = window.RB_GUIDES || [];
  let hits = [], sel = 0;

  function find(text) {
    const terms = text.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    if (!terms.length) return [];
    return guides
      .map((g) => {
        const title = g.t.toLowerCase(), sum = g.s.toLowerCase(), heads = g.h.map((h) => h[1].toLowerCase()), body = g.x.toLowerCase();
        let score = 0, anchor = "";
        for (const t of terms) {
          if (title.includes(t)) score += 6;
          else if (sum.includes(t)) score += 4;
          else if (heads.some((h) => h.includes(t))) {
            score += 3;
            anchor ||= g.h[heads.findIndex((h) => h.includes(t))][0];
          } else if (body.includes(t)) score += 1;
          else return null;
        }
        return { g, score, anchor };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }
  function show() {
    hits = find(q.value);
    sel = 0;
    if (!q.value.trim()) return void (list.hidden = true);
    list.hidden = false;
    list.innerHTML = hits.length
      ? hits.map((h, i) => `<li><a role="option" href="${h.g.id}.html${h.anchor ? `#${h.anchor}` : ""}" aria-selected="${i === sel}">${h.g.t}<span>${h.g.g}: ${h.g.s}</span></a></li>`).join("")
      : `<li class="none">Nothing found for “${q.value.replace(/[<>&]/g, "")}”. Try other words, like “payday” or “import”.</li>`;
  }
  function move(by) {
    const links = [...list.querySelectorAll("a")];
    if (!links.length) return;
    sel = (sel + by + links.length) % links.length;
    links.forEach((a, i) => a.setAttribute("aria-selected", String(i === sel)));
    links[sel].scrollIntoView({ block: "nearest" });
  }
  if (q) {
    q.addEventListener("input", show);
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { const a = list.querySelectorAll("a")[sel]; if (a) location.href = a.href; }
      else if (e.key === "Escape") { q.value = ""; list.hidden = true; q.blur(); }
    });
    q.addEventListener("blur", () => setTimeout(() => (list.hidden = true), 150));
    q.addEventListener("focus", () => q.value && show());
    document.addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "");
      if (e.key === "/" && !typing) { e.preventDefault(); q.focus(); }
    });
  }

  // ---------------------------------------------------------------- the menu on narrow screens
  const menu = document.querySelector(".menu");
  menu?.addEventListener("click", () => {
    const open = document.body.classList.toggle("side-open");
    menu.setAttribute("aria-expanded", String(open));
  });
  document.querySelector("main")?.addEventListener("click", () => {
    document.body.classList.remove("side-open");
    menu?.setAttribute("aria-expanded", "false");
  });

  // ---------------------------------------------------------------- On this page follows the reading
  const tocLinks = [...document.querySelectorAll(".toc a")];
  if (tocLinks.length) {
    const heads = tocLinks.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const mark = () => {
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 140) cur = h;
      tocLinks.forEach((a) => a.classList.toggle("on", a.hash === `#${cur.id}`));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }
})();
