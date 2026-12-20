// Reglas del formulario de contacto. Un solo archivo para dos lugares:
//   - el navegador (contact.js) las usa para avisar al visitante antes de enviar;
//   - el Worker (worker.js) las vuelve a aplicar, porque el navegador se puede saltar.
// Si cambias una regla aquí, cambia en los dos lugares a la vez.

export const LIMITS = { name: 100, email: 200, message: 5000 };

// Campo trampa (honeypot): invisible para personas, tentador para robots.
export const HONEYPOT = 'website';

// Formato práctico de correo: algo@algo.algo, sin espacios y con una sola @.
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINE_BREAK = /[\r\n]/;

// Cuenta caracteres reales (un emoji cuenta como 1, no como 2).
const length = (text) => [...text].length;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function validateContact(input) {
  const values = {
    name: text(input?.name),
    email: text(input?.email),
    message: text(input?.message),
  };
  const errors = {};

  if (!values.name) errors.name = 'Please enter your name.';
  else if (length(values.name) > LIMITS.name) errors.name = `Your name must be ${LIMITS.name} characters or fewer.`;
  else if (LINE_BREAK.test(values.name)) errors.name = 'Your name must be on a single line.';

  if (!values.email) errors.email = 'Please enter your email address.';
  else if (length(values.email) > LIMITS.email) errors.email = `Your email address must be ${LIMITS.email} characters or fewer.`;
  else if (!EMAIL_FORMAT.test(values.email)) errors.email = 'Please enter a valid email address, like name@example.com.';

  if (!values.message) errors.message = 'Please write a message.';
  else if (length(values.message) > LIMITS.message) errors.message = 'Your message must be 5,000 characters or fewer.';

  const isSpam = text(input?.[HONEYPOT]) !== '';

  return { ok: !isSpam && Object.keys(errors).length === 0, isSpam, errors, values };
}
