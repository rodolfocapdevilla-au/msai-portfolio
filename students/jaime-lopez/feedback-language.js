// Shows the class Feedback button and its panel in English or Spanish. It starts in the
// visitor's browser language, and the visitor can switch with the ES / EN buttons.
// The class file (assets/feedback.js) is not changed: this only translates what it shows.
// If the class changes a sentence, that sentence simply stays in English.
(function () {
  'use strict';

  var ES = {
    'Feedback': 'Comentarios',
    'Open peer feedback': 'Abrir los comentarios',
    'Peer feedback': 'Comentarios de compañeros',
    'Close': 'Cerrar',
    'Received': 'Recibidos',
    'Leave feedback': 'Dejar comentario',
    'Feedback left by your classmates.': 'Comentarios que dejó la clase.',
    'Leave one comment on this page.': 'Deja un comentario sobre esta página.',
    'Loading…': 'Cargando…',
    'No feedback yet. It appears here as classmates leave it.': 'Todavía no hay comentarios. Aparecerán aquí cuando la clase los deje.',
    'Feedback is not switched on yet. Your instructor turns it on in class.': 'Los comentarios aún no están activados. Se activan en clase.',
    'Could not load feedback just now. Try again in a moment.': 'No se pudieron cargar los comentarios. Prueba de nuevo en un momento.',
    'This list is private — only the person whose page this is can read it. Your code is in the link your instructor sent you.': 'Esta lista es privada: solo puede leerla la persona dueña de la página. Tu código está en el enlace que te enviaron en la clase.',
    'That code did not match. Check it and try again.': 'Ese código no coincide. Revísalo y prueba otra vez.',
    'Your code': 'Tu código',
    'six characters': 'seis caracteres',
    'Entered once, remembered on this browser.': 'Se escribe una vez y este navegador lo recuerda.',
    'Unlock': 'Abrir',
    'Your name': 'Tu nombre',
    'Your first and last name': 'Tu nombre y apellido',
    'Your classmate does': 'La persona que recibe el comentario',
    'not': 'no',
    'see this — their page shows the comment with no name on it. Your instructor sees it, so everyone gets credit for reviewing.': 've tu nombre: en su página el comentario aparece sin firma. Quien da la clase sí lo ve, para reconocer tu revisión.',
    'Your feedback': 'Tu comentario',
    'Name the thing and suggest the fix. For example: Your CV button downloads nothing for me — I think the PDF never made it into your folder.': 'Di qué viste y cómo arreglarlo. Por ejemplo: el botón de tu CV no me descarga nada; creo que el PDF no llegó a tu carpeta.',
    'Describe the problem, not the person. You will be on the other side of this in ten minutes.': 'Describe el problema, no a la persona. En diez minutos te tocará a ti.',
    'Send feedback': 'Enviar comentario',
    'Sending…': 'Enviando…',
    'Please put your name in.': 'Escribe tu nombre.',
    'Please write a little more — one useful sentence.': 'Escribe un poco más: una frase que sirva.',
    'Feedback is not switched on yet.': 'Los comentarios aún no están activados.',
    'That did not send. Check your connection and try again — your text is still here.': 'No se envió. Revisa tu conexión y prueba otra vez; tu texto sigue aquí.',
    'Sent. Thank you — that is Step 12 done.': 'Enviado. ¡Gracias!',
    'You can close this panel, or leave feedback for someone else from the front page.': 'Puedes cerrar este panel, o dejar comentarios a otras personas desde la página principal.'
  };

  var button = document.querySelector('.fb-btn');
  var panel = document.querySelector('.fb-side');
  if (!button || !panel) return;

  var lang = /^es/i.test(navigator.language || '') ? 'es' : 'en';
  try { lang = localStorage.getItem('feedback-language') || lang; } catch (e) {}

  var originals = new WeakMap();   // the English text of every piece already seen

  function translate(english) {
    var key = english.trim();
    if (lang !== 'es' || !Object.prototype.hasOwnProperty.call(ES, key)) return english;
    return english.replace(key, ES[key]);
  }

  function paintText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      // Never translate what people wrote in their comments.
      if (node.parentElement.closest('.fb-item p, textarea')) continue;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var wanted = translate(originals.get(node));
      if (node.nodeValue !== wanted) node.nodeValue = wanted;
    }
  }

  function paintAttribute(element, name) {
    if (!element.hasAttribute(name)) return;
    var saved = 'data-en-' + name;
    if (!element.hasAttribute(saved)) element.setAttribute(saved, element.getAttribute(name));
    element.setAttribute(name, translate(element.getAttribute(saved)));
  }

  function paint() {
    paintText(button);
    paintText(panel);
    paintAttribute(button, 'aria-label');
    paintAttribute(panel, 'aria-label');
    [].forEach.call(panel.querySelectorAll('[placeholder], .fb-x'), function (element) {
      paintAttribute(element, 'placeholder');
      paintAttribute(element, 'aria-label');
    });
    [].forEach.call(choices.children, function (choice) {
      var active = choice.getAttribute('data-lang') === lang;
      choice.setAttribute('aria-pressed', active);
      choice.style.background = active ? '#1E6FE0' : '#F7F9FC';
      choice.style.color = active ? '#fff' : '#4A4A4A';
    });
  }

  // The ES / EN buttons, next to the close button of the panel.
  var choices = document.createElement('div');
  choices.style.cssText = 'display:flex;gap:4px;margin-top:2px';
  ['es', 'en'].forEach(function (code) {
    var choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = code.toUpperCase();
    choice.setAttribute('data-lang', code);
    choice.setAttribute('aria-label', code === 'es' ? 'Español' : 'English');
    choice.style.cssText = 'border:1px solid #E4E8EF;border-radius:6px;padding:4px 8px;cursor:pointer;font:600 12px Inter,system-ui,sans-serif';
    choice.onclick = function () {
      lang = code;
      try { localStorage.setItem('feedback-language', code); } catch (e) {}
      paint();
    };
    choices.appendChild(choice);
  });
  var close = panel.querySelector('.fb-x');
  if (close) close.parentNode.insertBefore(choices, close);

  // The class script rewrites the panel as you use it, so translate again after each change.
  var watcher = new MutationObserver(paint);
  watcher.observe(button, { childList: true, subtree: true });
  watcher.observe(panel, { childList: true, subtree: true });
  paint();
})();
