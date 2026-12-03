// The opening screen's "your timeline" card. Pick how often you budget: the strip shows that month's
// budgets (each as long as you choose), then the money lands and every dollar gets a job.
(() => {
  const card = document.getElementById("tl");
  if (!card) return;
  const $ = (id) => document.getElementById(id);
  const rowsEl = $("pd-rows"), readyEl = $("pd-ready"), nameEl = $("tl-name"), dateEl = $("tl-date");
  const deposit = $("pd-deposit"), srcEl = $("pd-src"), amtEl = $("pd-amt"), done = $("pd-done"), track = $("tl-track");
  const buttons = [...document.querySelectorAll(".rhythms button")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // each way of being paid: November's budgets (day ranges), the one shown, what came in and where it went
  const KINDS = {
    weekly: {
      name: "Week of 14 November", date: "14 to 20 November", source: "Wages", amount: 2900,
      budgets: [[1, 6], [7, 13], [14, 20], [21, 27], [28, 30]], now: 2,
      rows: [["Rent", 725], ["Food", 560], ["Debt payments", 450], ["Utilities", 280], ["Transportation", 260], ["Personal", 150]],
    },
    fortnightly: {
      name: "Second half of November", date: "14 to 27 November", source: "Pay", amount: 5800,
      budgets: [[1, 13], [14, 27], [28, 30]], now: 1,
      rows: [["Rent", 1450], ["Food", 1100], ["Debt payments", 900], ["Utilities", 560], ["Transportation", 500], ["Personal", 250], ["Health care", 120]],
    },
    monthly: {
      name: "November pay", date: "From 25 November", source: "Salary", amount: 12450,
      budgets: [[1, 24], [25, 30]], now: 1,
      rows: [["Mortgage or rent", 3800], ["Food", 2000], ["Debt payments", 1800], ["Utilities", 1120], ["Transportation", 800], ["Christmas", 400], ["Personal", 300], ["Health care", 250]],
    },
    whenever: {
      name: "Logo design job", date: "6 to 18 November", source: "Client payment", amount: 4300,
      budgets: [[1, 5], [6, 18], [19, 23], [24, 30]], now: 1,
      rows: [["Rent", 1500], ["Food", 900], ["Tax set aside", 600], ["Utilities", 560], ["Transportation", 350]],
    },
  };
  const plan = (k) => {
    const rows = KINDS[k].rows.map(([n, v]) => [n, v]);
    rows.push(["Savings", KINDS[k].amount - rows.reduce((s, [, v]) => s + v, 0)]);
    return rows;
  };
  const money = (v) => v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let run = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  function tween(from, to, ms, draw) {
    if (still) return draw(to), Promise.resolve();
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / ms);
        draw(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  function strip(k) {
    const { budgets, now } = KINDS[k];
    track.innerHTML = budgets.map(([a, b], i) =>
      `<span class="tl-seg${i === now ? " now" : ""}${i === budgets.length - 1 && i !== now ? " open" : ""}" style="left:${((a - 1) / 30) * 100}%;width:calc(${((b - a + 1) / 30) * 100}% - 3px)"></span>`).join("");
  }

  async function play(k) {
    const me = ++run;
    const d = KINDS[k], rows = plan(k), top = Math.max(...rows.map(([, v]) => v));
    nameEl.textContent = d.name;
    dateEl.textContent = d.date;
    srcEl.textContent = d.source;
    amtEl.textContent = `+${money(d.amount)}`;
    strip(k);
    buttons.forEach((b) => {
      const on = b.dataset.kind === k;
      b.classList.toggle("now", on);
      b.setAttribute("aria-pressed", String(on));
    });
    card.classList.remove("finished");
    deposit.classList.remove("in");
    readyEl.textContent = money(0);
    rowsEl.innerHTML = rows
      .map(([n]) => `<li><span class="pd-cat">${n}</span><span class="pd-bar"><i></i></span><span class="pd-val">0.00</span></li>`)
      .join("");
    const lis = [...rowsEl.children];

    await wait(350);
    if (me !== run) return;
    deposit.classList.add("in");
    await tween(0, d.amount, 900, (v) => (readyEl.textContent = money(v)));
    let left = d.amount;
    for (const [i, [, v]] of rows.entries()) {
      await wait(110);
      if (me !== run) return;
      const li = lis[i];
      li.classList.add("on");
      li.querySelector("i").style.width = `${Math.max(6, (v / top) * 100)}%`;
      const from = left;
      left -= v;
      await Promise.all([
        tween(0, v, 420, (x) => (li.querySelector(".pd-val").textContent = money(x))),
        tween(from, left, 420, (x) => me === run && (readyEl.textContent = money(Math.max(0, x)))),
      ]);
      if (me !== run) return;
    }
    card.classList.add("finished");
  }

  buttons.forEach((b) => b.addEventListener("click", () => play(b.dataset.kind)));
  $("pd-again").addEventListener("click", () => play(buttons.find((b) => b.classList.contains("now")).dataset.kind));
  new IntersectionObserver((entries, o) => {
    if (entries.some((e) => e.isIntersecting)) {
      o.disconnect();
      play("fortnightly");
    }
  }).observe(card);
})();
