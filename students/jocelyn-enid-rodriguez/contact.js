// Formulario de contacto en el navegador: valida antes de enviar, muestra los
// errores junto a cada campo y envía por POST (los datos nunca van en la URL).
// El Worker vuelve a validar todo, porque este código se puede saltar.

import { validateContact } from './contact-rules.js';

const form = document.querySelector('.contact-form');
const GENERIC_ERROR = 'Something went wrong. Please try again.';

// En el sitio de la clase el formulario está escondido: no hay nada que hacer.
if (form && !form.closest('[hidden]')) {
  const status = form.querySelector('.contact-status');
  const button = form.querySelector('.contact-send');
  const fields = ['name', 'email', 'message'];

  // Usamos nuestros propios mensajes en inglés en lugar de las burbujas del navegador.
  // Si este script no carga, required y maxlength del HTML siguen protegiendo el formulario.
  form.noValidate = true;

  const showErrors = (errors) => {
    for (const name of fields) {
      const input = form.elements[name];
      const message = errors[name] || '';
      document.getElementById(`contact-${name}-error`).textContent = message;
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  };

  const showStatus = (text, kind) => {
    status.textContent = text;
    status.className = `contact-status${kind ? ` is-${kind}` : ''}`;
  };

  // Al corregir un campo, su mensaje de error desaparece.
  for (const name of fields) {
    form.elements[name].addEventListener('input', () => {
      document.getElementById(`contact-${name}-error`).textContent = '';
      form.elements[name].removeAttribute('aria-invalid');
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    showStatus('', '');

    const data = Object.fromEntries(new FormData(form));
    const check = validateContact(data);
    showErrors(check.errors);

    if (Object.keys(check.errors).length) {
      showStatus('Please correct the highlighted fields.', 'error');
      form.elements[fields.find((name) => check.errors[name])].focus();
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.ok) {
        showThanks();
        return;
      }
      if (response.status === 422 && result.errors) {
        // El servidor encontró campos que corregir: se muestran junto a cada campo.
        showErrors(result.errors);
        showStatus('Please correct the highlighted fields.', 'error');
      } else {
        showStatus(GENERIC_ERROR, 'error');
      }
    } catch {
      showStatus(GENERIC_ERROR, 'error');
    }
    // Solo se llega aquí si hubo un error: el texto escrito se conserva para reintentar.
    button.disabled = false;
    button.textContent = 'Send message';
  });

  // Después de un envío exitoso, el formulario se reemplaza por un agradecimiento.
  // Se construye con textContent (no innerHTML) y recibe el foco para que los
  // lectores de pantalla lo anuncien.
  function showThanks() {
    const thanks = document.createElement('div');
    thanks.className = 'contact-thanks';
    thanks.setAttribute('role', 'status');
    thanks.tabIndex = -1;
    const title = document.createElement('h3');
    title.textContent = 'Thank you!';
    const text = document.createElement('p');
    text.textContent = 'Your message has been sent. I will get back to you soon.';
    thanks.append(title, text);
    form.replaceWith(thanks);
    thanks.focus();
  }
}
