// The contact form: checks it, then sends it to Web3Forms, which emails it to Saturday Software. The page's
// Content-Security-Policy lets it talk to Web3Forms and nothing else. Without JavaScript the form still posts there.
(() => {
  const form = document.getElementById("contact");
  if (!form) return;
  const status = form.querySelector(".status");
  const button = form.querySelector("button[type=submit]");
  const message = form.elements.message;
  const email = form.elements.email;
  const subject = form.elements.subject;
  const problemHint = document.querySelector(".hint.problem");
  const sent = document.getElementById("sent");
  const captcha = document.getElementById("captcha");
  const captchaError = document.getElementById("captcha-error");

  // hCaptcha's spam check, loaded from hCaptcha and drawn here in the page's light or dark look
  let captchaId = null;
  window.rbCaptchaReady = () => {
    captchaId = window.hcaptcha.render(captcha, {
      sitekey: captcha.dataset.sitekey,
      theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
      callback: () => (captchaError.hidden = true),
    });
  };
  const api = document.createElement("script");
  api.src = "https://js.hcaptcha.com/1/api.js?render=explicit&onload=rbCaptchaReady&recaptchacompat=off";
  api.async = true;
  document.head.append(api);

  const showError = (input, id, show) => {
    document.getElementById(id).hidden = !show;
    if (show) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-errormessage", id); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-errormessage"); }
  };

  // the subject line says what it's about, and a problem gets the tip about Report a problem
  form.addEventListener("change", (e) => {
    if (e.target.name !== "topic") return;
    subject.value = `Real Budget: ${e.target.value.toLowerCase()}`;
    problemHint.hidden = e.target.value !== "Something isn't working";
  });
  // contact.html?topic=idea (or problem) opens on that choice, as from the What's coming page
  const asked = { idea: "Feature request", problem: "Something isn't working" }[new URLSearchParams(location.search).get("topic")];
  const pick = asked && form.querySelector(`input[name=topic][value="${asked}"]`);
  if (pick) { pick.checked = true; pick.dispatchEvent(new Event("change", { bubbles: true })); }

  message.addEventListener("input", () => message.value.trim() && showError(message, "message-error", false));
  email.addEventListener("input", () => showError(email, "email-error", false));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const noMessage = !message.value.trim();
    const badEmail = email.value.trim() !== "" && !email.checkValidity();
    showError(message, "message-error", noMessage);
    showError(email, "email-error", badEmail);
    if (noMessage) return message.focus();
    if (badEmail) return email.focus();
    if (form.elements.botcheck.checked) return; // a robot filled the trap: quietly do nothing
    const token = captchaId !== null ? window.hcaptcha.getResponse(captchaId) : "";
    captchaError.hidden = !!token;
    if (!token) return captcha.scrollIntoView({ block: "center" });

    button.disabled = true;
    status.className = "status";
    status.textContent = "Sending…";
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), "h-captcha-response": token }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.success) throw new Error(out.message || `HTTP ${res.status}`);
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch {
      status.className = "status bad";
      status.textContent = "It didn't send. Check your connection and try again, or email saturdaysoftwareco@gmail.com.";
      button.disabled = false;
      window.hcaptcha?.reset(captchaId); // a check can only be used once
    }
  });
})();
