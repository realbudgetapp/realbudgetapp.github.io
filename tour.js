// The tour: as each step scrolls to the middle of the screen, the pinned app window shows that step's screen, zooms
// towards the part it describes and spotlights it. Screens are 1920 x 1080; each step's data-focus is x,y,w,h there.
(() => {
  const W = 1920, H = 1080, MAX_ZOOM = 1.7;
  const stage = document.getElementById("stage");
  const spot = document.getElementById("spot");
  const name = document.getElementById("screen-name");
  const bar = document.getElementById("progress");
  const steps = [...document.querySelectorAll(".step")];
  const shots = [...stage.querySelectorAll("img")];
  if (!stage || !steps.length) return;

  let current = -1;
  function show(i) {
    if (i === current) return;
    current = i;
    const step = steps[i];
    steps.forEach((s, k) => s.classList.toggle("on", k === i));
    shots.forEach((img) => img.classList.toggle("on", img.dataset.shot === step.dataset.shot));
    name.textContent = step.dataset.screen;
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;

    const [x, y, w, h] = step.dataset.focus.split(",").map(Number);
    const whole = w >= W && h >= H;
    // zoom so the focus fills most of the window, centred, without showing past the screen's edges
    const z = whole ? 1 : Math.min(MAX_ZOOM, Math.max(1, 0.92 * Math.min(W / w, H / h)));
    let tx = W / 2 - (x + w / 2) * z;
    let ty = H / 2 - (y + h / 2) * z;
    tx = Math.min(0, Math.max(W - W * z, tx));
    ty = Math.min(0, Math.max(H - H * z, ty));
    stage.style.transform = `translate(${(tx / W) * 100}%, ${(ty / H) * 100}%) scale(${z})`;

    const pad = 14;
    spot.classList.toggle("off", whole);
    Object.assign(spot.style, {
      left: `${((x - pad) / W) * 100}%`,
      top: `${((y - pad) / H) * 100}%`,
      width: `${((w + pad * 2) / W) * 100}%`,
      height: `${((h + pad * 2) / H) * 100}%`,
    });
  }

  // the step crossing the middle of the screen is the current one
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) show(steps.indexOf(e.target));
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((s) => io.observe(s));

  // the window settles into place the first time the tour comes into view
  const win = document.getElementById("window");
  new IntersectionObserver((entries, o) => {
    if (entries.some((e) => e.isIntersecting)) {
      win.classList.add("in");
      o.disconnect();
    }
  }, { threshold: 0.25 }).observe(win);
  show(0);
})();
