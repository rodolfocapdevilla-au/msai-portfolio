/* Contact form — Natalia Aristizabal
   Sends the form to /api/contact without leaving the page.
   On success the form is replaced by a short thank-you; on any problem the
   visitor sees "Something went wrong. Please try again". */
(function () {
  "use strict";
  var form = document.querySelector("form.contact-form");
  if (!form || !window.fetch || !window.FormData) return;
  var thanks = document.getElementById("contact-thanks");
  var error = document.getElementById("contact-error");
  var button = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (error) error.hidden = true;
    button.disabled = true;
    button.textContent = "Sending…";

    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error("not sent");
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = "Send";
        if (error) error.hidden = false;
      });
  });
})();
