/* Chat box — Natalia Aristizabal
   A small chat in the bottom-right corner of my page. Each message goes to my
   Worker at /api/chat, the same way my contact form goes to /api/contact: in the
   background, so the visitor never leaves the page.
   The page sends the conversation so far with each message, so the assistant can
   follow it. A conversation is at most 10 messages from the visitor: after that the
   Worker answers with a note, and the box stops taking messages.
   If anything goes wrong, the visitor sees "Something went wrong. Please try again". */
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
  var CONVERSATION_MAX = 10; // the Worker checks this too
  var history = []; // [{role: "visitor"|"assistant", text}], only questions that got a reply
  var full = false;

  box.hidden = false; // the chat needs JavaScript, so it only appears when JavaScript runs

  function setOpen(open) {
    panel.hidden = !open;
    box.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && !full) input.focus(); else if (!open) toggle.focus();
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

  function endConversation() {
    full = true;
    input.disabled = send.disabled = true;
    input.placeholder = "Conversation limit reached";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (full) return;
    var text = input.value.trim();
    if (!text) return;
    add(text, "me");
    input.value = "";
    input.disabled = send.disabled = true;
    var answer = add("…", "bot waiting");
    var body = new FormData();
    body.append("message", text);
    body.append("history", JSON.stringify(history));

    var options = { method: "POST", body: body, headers: { Accept: "application/json" } };
    // My Worker answers within 25 seconds; if nothing comes back in 35, show the error.
    if (window.AbortSignal && AbortSignal.timeout) options.signal = AbortSignal.timeout(35000);
    fetch(form.action, options)
      .then(function (r) { if (!r.ok) throw new Error("not ok"); return r.json(); })
      .then(function (j) {
        if (!j || typeof j.reply !== "string" || !j.reply.trim()) throw new Error("no reply");
        answer.textContent = j.reply;
        answer.className = "chat-msg bot";
        if (j.conversationFull) { endConversation(); return; }
        history.push({ role: "visitor", text: text }, { role: "assistant", text: j.reply });
        if (history.length / 2 >= CONVERSATION_MAX) {
          add("That was message 10 of 10. To keep talking, please write to Natalia with the contact form on this page.", "bot");
          endConversation();
        }
      })
      .catch(function () {
        answer.textContent = ERROR;
        answer.className = "chat-msg bot error";
      })
      .then(function () {
        if (full) return;
        input.disabled = send.disabled = false;
        input.focus();
        log.scrollTop = log.scrollHeight;
      });
  });
})();
