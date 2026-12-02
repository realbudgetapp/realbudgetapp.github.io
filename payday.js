// The opening screen's payday card: the salary lands, Ready to budget fills, then each category takes its share
// until every dollar has a job. The pay buttons replay it for that month.
(() => {
  const card = document.getElementById("payday");
  if (!card) return;
  const rowsEl = document.getElementById("pd-rows");
  const readyEl = document.getElementById("pd-ready");
  const monthEl = document.getElementById("pd-month");
  const dateEl = document.getElementById("pd-date");
  const deposit = document.getElementById("pd-deposit");
  const done = document.getElementById("pd-done");
  const again = document.getElementById("pd-again");
  const buttons = [...document.querySelectorAll(".paydays button")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SALARY = 12450;
  const base = [
    ["Mortgage or rent", 3800], ["Debt and loan payments", 1800], ["Utilities", 1120], ["Food", 2000],
    ["Transportation", 800], ["Health care", 250], ["Personal", 300],
  ];
  // what's left goes to saving, plus a little for Christmas as the year goes on
  const extras = { July: 0, August: 150, September: 250, October: 300, November: 400 };
  const plan = (month) => {
    const rows = base.map(([n, v]) => [n, v]);
    rows.push(["Christmas", extras[month] ?? 0]);
    rows.push(["Savings and investments", SALARY - rows.reduce((s, [, v]) => s + v, 0)]);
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
        const e = 1 - Math.pow(1 - k, 3);
        draw(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  async function play(month) {
    const me = ++run;
    const rows = plan(month);
    monthEl.textContent = month;
    dateEl.textContent = `From 25 ${month}`;
    buttons.forEach((b) => {
      const on = b.dataset.month === month;
      b.classList.toggle("now", on);
      b.setAttribute("aria-pressed", String(on));
    });
    card.classList.remove("finished");
    deposit.classList.remove("in");
    readyEl.textContent = money(0);
    rowsEl.innerHTML = rows
      .map(([n, v]) => `<li><span class="pd-cat">${n}</span><span class="pd-bar"><i></i></span><span class="pd-val">0.00</span></li>`)
      .join("");
    const lis = [...rowsEl.children];

    await wait(350);
    if (me !== run) return;
    deposit.classList.add("in");
    await tween(0, SALARY, 900, (v) => (readyEl.textContent = money(v)));
    let left = SALARY;
    for (const [i, [, v]] of rows.entries()) {
      await wait(110);
      if (me !== run) return;
      const li = lis[i];
      li.classList.add("on");
      li.querySelector("i").style.width = `${Math.max(6, (v / 3800) * 100)}%`;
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

  buttons.forEach((b) => b.addEventListener("click", () => play(b.dataset.month)));
  again.addEventListener("click", () => play(monthEl.textContent));

  // play once the card is on screen (it's hidden on narrow screens)
  new IntersectionObserver((entries, o) => {
    if (entries.some((e) => e.isIntersecting)) {
      o.disconnect();
      play("November");
    }
  }).observe(card);
})();
