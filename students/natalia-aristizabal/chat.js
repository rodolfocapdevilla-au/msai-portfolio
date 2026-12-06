/* Chat box — Natalia Aristizabal
   A small chat in the bottom-right corner of my page. Each message goes to my
   Worker at /api/chat, the same way my contact form goes to /api/contact: in the
   background, so the visitor never leaves the page.
   Not connected to any AI model yet. Until /api/chat answers with {"reply": "..."},
   the visitor sees "Something went wrong. Please try again". */
(function () {
  "use strict";
  var box = document.getElementById("chat-box");
  if (!box || !window.fetch || !window.FormData) return;
  var toggle = box.querySelector(".chat-toggle");
  var panel = document.getElementById("chat-panel");
  var closeBtn = box.querySelector(".chat-close");
  var log = box.querySelector(".chat-log");
  var form = box.querySelector(".chat-form");
  var input = form.querySelector('input[name="message"]');
  var send = form.querySelector('button[type="submit"]');
  var ERROR = "Something went wrong. Please try again";

  box.hidden = false; // the chat needs JavaScript, so it only appears when JavaScript runs

  function setOpen(open) {
    panel.hidden = !open;
    box.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) input.focus(); else toggle.focus();
  }
  toggle.addEventListener("click", function () { setOpen(true); });
  closeBtn.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) setOpen(false);
  });

  function add(text, who) {
    var p = document.createElement("p");
    p.className = "chat-msg " + who;
    p.textContent = text; // always plain text, never HTML
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    add(text, "me");
    input.value = "";
    input.disabled = send.disabled = true;
    var answer = add("…", "bot waiting");
    var body = new FormData();
    body.append("message", text);

    var options = { method: "POST", body: body, headers: { Accept: "application/json" } };
    // My Worker answers within 25 seconds; if nothing comes back in 35, show the error.
    if (window.AbortSignal && AbortSignal.timeout) options.signal = AbortSignal.timeout(35000);
    fetch(form.action, options)
      .then(function (r) { if (!r.ok) throw new Error("not ok"); return r.json(); })
      .then(function (j) {
        if (!j || typeof j.reply !== "string" || !j.reply.trim()) throw new Error("no reply");
        answer.textContent = j.reply;
        answer.className = "chat-msg bot";
      })
      .catch(function () {
        answer.textContent = ERROR;
        answer.className = "chat-msg bot error";
      })
      .then(function () {
        input.disabled = send.disabled = false;
        input.focus();
        log.scrollTop = log.scrollHeight;
      });
  });
})();
