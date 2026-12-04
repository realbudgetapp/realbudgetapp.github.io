// The shared header: Menu opens and closes the links on phones (Escape closes them), and on the home page the header
// turns solid once you scroll off the teal top.
(() => {
  const bar = document.querySelector(".site-bar");
  if (!bar) return;
  const menu = bar.querySelector(".site-menu");
  const nav = bar.querySelector(".site-nav");
  const set = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu?.addEventListener("click", () => set(!nav.classList.contains("open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      set(false);
      menu.focus();
    }
  });
  nav.addEventListener("click", (e) => e.target.closest("a") && set(false));

  if (bar.classList.contains("on-hero")) {
    const onScroll = () => bar.classList.toggle("scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
})();
