// Cuadro de chat (diapositivas 54, 55 y 65). Envía cada pregunta por POST a /api/chat
// en el Worker, igual que el formulario de contacto. El Worker la contesta con
// Gemini; la clave nunca llega al navegador.
//
// Estados: cerrado (solo el botón redondo), abierto, minimizado (solo la barra azul).
// Cerrar borra la conversación; minimizar la conserva.
//
// Límite de 10 mensajes por conversación: lo decide el WORKER. El navegador solo
// guarda en memoria la ficha firmada que le da el Worker y la devuelve con cada
// pregunta; no puede cambiar el número de mensajes que lleva dentro.

import { CHAT_LIMITS, charCount, validateChatMessage } from './chat-rules.js';

const chat = document.getElementById('chat');
const GENERIC_ERROR = 'Something went wrong. Please try again.';
const WELCOME = "Hi! I'm Jocelyn's portfolio assistant. Ask me anything about her work.";
const LIMIT_NOTICE = `That was the last message for this conversation (limit: ${CHAT_LIMITS.conversationMessages}). Close the chat to start a new one, or use the contact form.`;
const lastRemaining = (result) => (result && result.conversation ? result.conversation.remaining : undefined);

// En el sitio de la clase el chat está escondido: no hay nada que hacer.
if (chat && !chat.closest('[hidden]')) {
  const launcher = chat.querySelector('.chat-launcher');
  const panel = chat.querySelector('.chat-panel');
  const log = chat.querySelector('.chat-log');
  const form = chat.querySelector('.chat-form');
  const input = chat.querySelector('.chat-input');
  const send = chat.querySelector('.chat-send');
  const minimize = chat.querySelector('[data-chat="minimize"]');
  const close = chat.querySelector('[data-chat="close"]');
  const counter = chat.querySelector('.chat-count');
  let conversationToken = ''; // ficha firmada por el Worker (solo en memoria)
  let limitReached = false;

  const setLimitReached = (reached) => {
    limitReached = reached;
    input.disabled = reached;
    send.disabled = reached;
    input.placeholder = reached ? 'Close the chat to start a new conversation' : 'Type your question…';
  };

  // Contador de caracteres: se pone en rojo al llegar al límite.
  const updateCounter = () => {
    const used = charCount(input.value);
    counter.textContent = `${used}/${CHAT_LIMITS.inputChars}`;
    counter.classList.toggle('is-full', used >= CHAT_LIMITS.inputChars);
  };
  input.addEventListener('input', updateCounter);

  const addMessage = (text, from, extraClass = '') => {
    const bubble = document.createElement('p');
    bubble.className = `chat-msg from-${from}${extraClass ? ` ${extraClass}` : ''}`;
    bubble.textContent = text; // textContent: nunca se interpreta como HTML
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  };

  const setState = (state, moveFocus = true) => {
    chat.classList.toggle('is-closed', state === 'closed');
    chat.classList.toggle('is-minimized', state === 'minimized');
    launcher.hidden = state !== 'closed';
    panel.hidden = state === 'closed';
    launcher.setAttribute('aria-expanded', String(state !== 'closed'));
    minimize.setAttribute('aria-expanded', String(state === 'open'));
    minimize.setAttribute('aria-label', state === 'minimized' ? 'Restore chat' : 'Minimize chat');
    minimize.textContent = state === 'minimized' ? '▴' : '–';
    if (!moveFocus) return;
    if (state === 'open') input.focus();
    if (state === 'closed') launcher.focus();
  };

  launcher.addEventListener('click', () => {
    if (!log.children.length) addMessage(WELCOME, 'bot');
    setState('open');
  });
  minimize.addEventListener('click', () =>
    setState(chat.classList.contains('is-minimized') ? 'open' : 'minimized'));
  close.addEventListener('click', () => {
    log.replaceChildren(); // cerrar = empezar de cero la próxima vez
    conversationToken = '';
    setLimitReached(false);
    input.value = '';
    updateCounter();
    setState('closed');
  });
  // Escape minimiza la ventana sin perder la conversación.
  chat.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden && !chat.classList.contains('is-minimized')) {
      setState('minimized');
      minimize.focus();
    }
  });

  // Enter envía; Shift+Enter hace un salto de línea.
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.disabled || limitReached || !input.value.trim()) return;
    const check = validateChatMessage(input.value);
    if (!check.ok) {
      addMessage(check.error, 'bot', 'is-error');
      return;
    }
    const message = check.message;

    addMessage(message, 'user');
    input.value = '';
    updateCounter();
    send.disabled = true;
    const typing = addMessage('Typing…', 'bot', 'is-typing');
    let result = {};

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ message, conversation: conversationToken }),
      });
      result = await response.json().catch(() => ({}));
      typing.remove();
      if (result.conversation && typeof result.conversation.token === 'string') {
        conversationToken = result.conversation.token;
      }
      if (response.ok && result.ok && typeof result.reply === 'string') {
        addMessage(result.reply, 'bot');
      } else {
        addMessage(result.error || GENERIC_ERROR, 'bot', 'is-error');
      }
    } catch {
      typing.remove();
      addMessage(GENERIC_ERROR, 'bot', 'is-error');
    }
    // El Worker avisa cuántos mensajes quedan; con 0 se bloquea el campo de texto.
    const remaining = Number(lastRemaining(result));
    if (remaining === 0) {
      if (!(result && result.code === 'conversation_limit')) {
        addMessage(LIMIT_NOTICE, 'bot', 'is-typing');
      }
      setLimitReached(true);
      return;
    }
    send.disabled = false;
    input.focus();
  });

  setState('closed', false); // al cargar la página no se mueve el foco
}
