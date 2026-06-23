/* ============================================================
   AI Chatbot — script.js  (Advanced Edition)
   Features: keyword bot · typewriter · reactions · chips
             char counter · sound (Web Audio) · export
             particle bg · LocalStorage · dark mode · toast
   ============================================================ */
'use strict';

/* ============================================================
   Constants
   ============================================================ */
const STORAGE_KEY_HISTORY = 'chatbot_history_v2';
const STORAGE_KEY_THEME   = 'chatbot_theme';
const STORAGE_KEY_SOUND   = 'chatbot_sound';
const TYPEWRITER_SPEED_MS = 18;   // ms per character
const BOT_THINK_MS        = 950;  // "typing" delay before response starts
const MAX_CHARS           = 300;

/* ============================================================
   DOM references
   ============================================================ */
const chatWindow    = document.getElementById('chat-window');
const userInput     = document.getElementById('user-input');
const sendBtn       = document.getElementById('send-btn');
const clearBtn      = document.getElementById('clear-btn');
const exportBtn     = document.getElementById('export-btn');
const themeToggle   = document.getElementById('theme-toggle');
const themeIcon     = document.getElementById('theme-icon');
const soundToggle   = document.getElementById('sound-toggle');
const typingWrapper = document.getElementById('typing-wrapper');
const chipsBar      = document.getElementById('chips-bar');
const charCounter   = document.getElementById('char-counter');
const htmlEl        = document.documentElement;

/* ============================================================
   State
   ============================================================ */
let soundEnabled = true;
let isBotTyping  = false;  // prevent spam

/* ============================================================
   Web Audio — synthesised soft sounds (no audio files needed)
   ============================================================ */
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

/**
 * Play a short beep tone.
 * @param {number} freq  - Hz
 * @param {number} dur   - seconds
 * @param {number} vol   - 0‑1
 * @param {'sine'|'triangle'} type
 */
function playTone(freq = 520, dur = 0.09, vol = 0.12, type = 'sine') {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  } catch (_) { /* silently fail if audio not available */ }
}

const playSendSound    = () => playTone(660, 0.08, 0.10, 'sine');
const playReceiveSound = () => playTone(440, 0.10, 0.09, 'triangle');

/* ============================================================
   Particle background (canvas)
   ============================================================ */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles(n = 55) {
    return Array.from({ length: n }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.55 + 0.15,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const isDark = htmlEl.getAttribute('data-theme') === 'dark';
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? `rgba(167,139,250,${p.alpha})`
        : `rgba(255,255,255,${p.alpha})`;
      ctx.fill();
    });

    // Draw faint connecting lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          const alpha = (1 - dist / 100) * (isDark ? 0.12 : 0.14);
          ctx.strokeStyle = isDark
            ? `rgba(167,139,250,${alpha})`
            : `rgba(255,255,255,${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  particles = createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); particles = createParticles(); });
})();

/* ============================================================
   Bot knowledge base
   ============================================================ */

// Joke pool — picked randomly
const JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
  "Why was the JavaScript developer sad? Because he didn't Node how to Express himself. 😄",
  "How many programmers does it take to change a light bulb? None — it's a hardware problem! 💡",
  "Why do Java developers wear glasses? Because they don't C#! 👓",
  "What's a computer's favourite snack? Microchips! 🍟",
  "Why did the developer go broke? Because he used up all his cache. 💸",
  "What do you call a programmer from Finland? Nerd! (Norse + Nerd) 🙃",
];

// Motivation pool — picked randomly
const MOTIVATIONS = [
  "Believe in yourself — every expert was once a beginner. 🚀",
  "Your only limit is your mind. Keep pushing! 💪",
  "Small daily improvements lead to stunning results. ⭐",
  "Code. Learn. Grow. Repeat. You've got this! 🌱",
  "The best time to start was yesterday. The next best time is now. ⏰",
  "Every bug you fix makes you a better developer. 🐛→✅",
];

// AI facts pool
const AI_FACTS = [
  "The term 'Artificial Intelligence' was coined by John McCarthy in 1956. 🧠",
  "GPT-4 was trained on approximately 1 trillion parameters. 📊",
  "The first AI chatbot, ELIZA, was created at MIT in 1966. 💬",
  "AlphaGo defeated world champion Go player Lee Sedol in 2016. ♟️",
  "Neural networks are loosely inspired by the structure of the human brain. 🫀",
  "Over 77% of devices we use today feature some form of AI. 📱",
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* Structured rules — evaluated top-to-bottom, first match wins */
const BOT_RULES = [
  /* Greetings */
  { kw: ['hello', 'hi ', 'hey', 'howdy', "what's up", 'sup'],
    res: "Hey there! 👋 Great to see you. Ask me anything — I'm all yours!" },

  /* How are you */
  { kw: ['how are you', 'how r u', 'how are u', "you doing", 'feeling'],
    res: "I'm running at 100% 😄 Thanks for checking! How are *you* doing today?" },

  /* Bot identity */
  { kw: ['your name', 'who are you', 'what are you', 'who made you', 'your creator'],
    res: "I'm an AI Chatbot built with pure JavaScript — no frameworks, just clean code! 🤖 Created to demo what Vanilla JS can do." },

  /* Help */
  { kw: ['help', 'what can you do', 'capabilities', 'features'],
    res: "I can help with:\n• 😂 Jokes\n• 💪 Motivation\n• 🧠 AI Facts\n• ⏰ Time & Date\n• 💬 Friendly chat\n\nJust type naturally!" },

  /* Time */
  { kw: ['time', 'clock', 'what time'],
    res: () => `The current local time is ⏰ **${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}**` },

  /* Date */
  { kw: ['date', 'today', 'what day', 'day is it'],
    res: () => `Today is 📅 **${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}**` },

  /* Joke */
  { kw: ['joke', 'funny', 'laugh', 'humor', 'lol'],
    res: () => pickRandom(JOKES) },

  /* Motivation */
  { kw: ['motivat', 'inspire', 'encourage', 'uplift', 'cheer'],
    res: () => pickRandom(MOTIVATIONS) },

  /* AI facts */
  { kw: ['ai fact', 'artificial intelligence', 'machine learning', 'neural', 'chatgpt', 'gpt', 'fact about'],
    res: () => pickRandom(AI_FACTS) },

  /* Weather (can't fetch but acknowledge it) */
  { kw: ['weather', 'temperature', 'forecast', 'rain', 'sunny'],
    res: "I can't fetch live weather yet, but I'd love to know where you are! 🌤️ For now, try weather.com." },

  /* Math */
  { kw: ['calculate', 'math', 'add', 'subtract', 'multiply', 'divide', 'plus', 'minus', 'times'],
    res: () => {
      // Attempt to evaluate a simple math expression from the message
      return "I'm not a calculator just yet 🧮, but here's a fun fact: 111,111,111 × 111,111,111 = 12,345,678,987,654,321! 🤯";
    }
  },

  /* Age */
  { kw: ['how old', 'your age', 'age'],
    res: "I was born when someone wrote my first line of code 😄 So I'm as old as this project!" },

  /* Favourite */
  { kw: ['favourite', 'favorite', 'fav'],
    res: "My favourite thing? Conversations with curious humans like you! 🌟" },

  /* Thank you */
  { kw: ['thank you', 'thanks', 'thank u', 'thx', 'appreciate', 'grateful'],
    res: "You're very welcome! 🙏 Always happy to help." },

  /* Bye */
  { kw: ['bye', 'goodbye', 'see you', 'cya', 'later', 'farewell'],
    res: "Goodbye! 👋 Come back anytime — I'll be right here!" },

  /* Love / compliment */
  { kw: ['love you', 'love this', 'amazing', 'awesome', 'great bot', 'cool'],
    res: "Aww, that means a lot! 😊❤️ You're pretty awesome yourself!" },

  /* Who created */
  { kw: ['javascript', 'html', 'css', 'code', 'built with', 'made with'],
    res: "I'm built with 100% Vanilla JavaScript, HTML5, and CSS3 — no libraries! 💻✨" },
];

const FALLBACK_RESPONSES = [
  "Hmm, I'm not sure about that yet 🤔 Try asking me for a joke, motivation, or the time!",
  "I didn't quite catch that 😅 Type 'help' to see what I can do!",
  "That's beyond my current knowledge, but I'm learning! 🚀 Ask me something else.",
  "Interesting question! I don't have an answer yet — try asking for an AI fact or a joke 😄",
];

/**
 * Get bot response for given user text.
 * @param {string} text
 * @returns {string}
 */
function getBotResponse(text) {
  const lower = text.toLowerCase();
  for (const rule of BOT_RULES) {
    if (rule.kw.some(k => lower.includes(k))) {
      return typeof rule.res === 'function' ? rule.res() : rule.res;
    }
  }
  return pickRandom(FALLBACK_RESPONSES);
}

/* ============================================================
   LocalStorage helpers
   ============================================================ */
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY)) || []; }
  catch { return []; }
}

function saveMessage(msg) {
  const h = loadHistory();
  h.push(msg);
  localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(h));
}

function clearHistory() { localStorage.removeItem(STORAGE_KEY_HISTORY); }

/* ============================================================
   Utility helpers
   ============================================================ */
function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString())     return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Show a brief toast message */
function showToast(msg) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ============================================================
   Typewriter effect
   ============================================================ */
/**
 * Animate text into a bubble character by character.
 * @param {HTMLElement} bubble
 * @param {string} text
 * @param {function} onDone - callback when finished
 */
function typewriterEffect(bubble, text, onDone) {
  bubble.textContent = '';
  // Add blinking cursor
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  bubble.appendChild(cursor);

  let i = 0;
  function tick() {
    if (i < text.length) {
      // Insert character before cursor
      bubble.insertBefore(document.createTextNode(text[i]), cursor);
      i++;
      setTimeout(tick, TYPEWRITER_SPEED_MS);
    } else {
      cursor.remove();
      if (onDone) onDone();
    }
  }
  tick();
}

/* ============================================================
   DOM rendering
   ============================================================ */

let lastRenderedDate = null; // track date dividers

/**
 * Render a message bubble row.
 * @param {'user'|'bot'} sender
 * @param {string} text
 * @param {string} [time]
 * @param {boolean} [animate] - use typewriter for bot
 * @param {function} [onDone]
 */
function renderMessage(sender, text, time, animate = false, onDone) {
  const displayTime = time || formatTime();
  const isUser = sender === 'user';

  /* --- Date divider --- */
  const todayStr = new Date().toDateString();
  if (lastRenderedDate !== todayStr) {
    lastRenderedDate = todayStr;
    const divider = document.createElement('div');
    divider.className = 'date-divider';
    divider.textContent = formatDateLabel(new Date().toISOString());
    chatWindow.appendChild(divider);
  }

  /* --- Row --- */
  const row = document.createElement('div');
  row.classList.add('message-row', sender);

  /* --- Avatar --- */
  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar');
  avatar.textContent = isUser ? '🧑' : '🤖';
  avatar.setAttribute('aria-hidden', 'true');

  /* --- Bubble group --- */
  const group = document.createElement('div');
  group.classList.add('bubble-group');

  const bubble = document.createElement('div');
  bubble.classList.add('bubble');

  const stamp = document.createElement('span');
  stamp.classList.add('timestamp');
  stamp.textContent = displayTime;

  group.appendChild(bubble);
  group.appendChild(stamp);

  /* Reactions (bot only) */
  if (!isUser) {
    const reactionBar = document.createElement('div');
    reactionBar.className = 'reaction-bar';
    reactionBar.innerHTML = `
      <button class="reaction-btn" data-type="like"   aria-label="Like">👍 <span class="count">0</span></button>
      <button class="reaction-btn" data-type="dislike" aria-label="Dislike">👎 <span class="count">0</span></button>
    `;
    reactionBar.querySelectorAll('.reaction-btn').forEach(btn => {
      btn.addEventListener('click', () => handleReaction(btn, reactionBar));
    });
    group.appendChild(reactionBar);
  }

  row.appendChild(avatar);
  row.appendChild(group);

  /* Remove empty state */
  const empty = chatWindow.querySelector('.empty-state');
  if (empty) chatWindow.removeChild(empty);

  chatWindow.appendChild(row);

  /* Content — typewriter for new bot messages, direct for history */
  if (!isUser && animate) {
    typewriterEffect(bubble, text, onDone);
  } else {
    bubble.textContent = text;
    if (onDone) onDone();
  }

  scrollToBottom();
}

function handleReaction(btn, bar) {
  const wasReacted = btn.classList.contains('reacted');
  // reset all in bar
  bar.querySelectorAll('.reaction-btn').forEach(b => {
    b.classList.remove('reacted');
  });
  if (!wasReacted) {
    btn.classList.add('reacted');
    const count = btn.querySelector('.count');
    count.textContent = parseInt(count.textContent) + 1;
    bar.classList.add('visible');
  }
}

function scrollToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function showTyping() {
  typingWrapper.style.display = 'flex';
  scrollToBottom();
}

function hideTyping() {
  typingWrapper.style.display = 'none';
}

function renderEmptyState() {
  const div = document.createElement('div');
  div.classList.add('empty-state');
  div.innerHTML = `
    <span class="big-icon">💬</span>
    <p>No messages yet.</p>
    <p>Use the chips below or type anything!</p>
  `;
  chatWindow.appendChild(div);
}

/* ============================================================
   Message flow
   ============================================================ */
function handleUserMessage(text) {
  const msg = (text || userInput.value).trim();
  if (!msg || isBotTyping) return;

  const time = formatTime();
  renderMessage('user', msg, time, false);
  saveMessage({ sender: 'user', text: msg, time });
  userInput.value = '';
  updateCharCounter();
  playSendSound();

  isBotTyping = true;
  userInput.disabled = true;
  sendBtn.disabled   = true;
  showTyping();

  setTimeout(() => {
    hideTyping();
    const botText = getBotResponse(msg);
    const botTime = formatTime();

    renderMessage('bot', botText, botTime, true, () => {
      // typewriter finished
      saveMessage({ sender: 'bot', text: botText, time: botTime });
      playReceiveSound();
      isBotTyping        = false;
      userInput.disabled = false;
      sendBtn.disabled   = false;
      userInput.focus();
    });
  }, BOT_THINK_MS);
}

/* ============================================================
   Character counter
   ============================================================ */
function updateCharCounter() {
  const remaining = MAX_CHARS - userInput.value.length;
  charCounter.textContent = remaining;
  charCounter.classList.remove('warn', 'limit');
  if (remaining <= 20)      charCounter.classList.add('limit');
  else if (remaining <= 60) charCounter.classList.add('warn');
}

/* ============================================================
   Theme
   ============================================================ */
function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(STORAGE_KEY_THEME, theme);
}

function toggleTheme() {
  applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
}

/* ============================================================
   Sound
   ============================================================ */
function applySoundState(enabled) {
  soundEnabled = enabled;
  soundToggle.textContent = enabled ? '🔊' : '🔇';
  localStorage.setItem(STORAGE_KEY_SOUND, enabled ? '1' : '0');
}

/* ============================================================
   Export chat
   ============================================================ */
function exportChat() {
  const history = loadHistory();
  if (!history.length) { showToast('Nothing to export yet!'); return; }
  const lines = history.map(m =>
    `[${m.time}] ${m.sender === 'user' ? 'You' : 'Bot'}: ${m.text}`
  );
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `chat-export-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Chat exported! 📥');
}

/* ============================================================
   Clear chat
   ============================================================ */
function clearChat() {
  chatWindow.innerHTML = '';
  clearHistory();
  lastRenderedDate = null;
  renderEmptyState();
  // Bot welcome (no typewriter on clear — show instantly)
  const time = formatTime();
  renderMessage('bot', "Hello! I'm your AI Chatbot. Ask me anything. 👋", time, false);
  saveMessage({ sender: 'bot', text: "Hello! I'm your AI Chatbot. Ask me anything. 👋", time });
  showToast('Chat cleared 🗑️');
}

/* ============================================================
   Initialisation
   ============================================================ */
function init() {
  /* Theme */
  const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) || 'light';
  applyTheme(savedTheme);

  /* Sound */
  const savedSound = localStorage.getItem(STORAGE_KEY_SOUND);
  applySoundState(savedSound === null ? true : savedSound === '1');

  /* Chat history */
  const history = loadHistory();
  if (history.length === 0) {
    renderEmptyState();
    setTimeout(() => {
      const empty = chatWindow.querySelector('.empty-state');
      if (empty) chatWindow.removeChild(empty);
      const time = formatTime();
      renderMessage('bot', "Hello! I'm your AI Chatbot. Ask me anything. 👋", time, true, () => {
        saveMessage({ sender: 'bot', text: "Hello! I'm your AI Chatbot. Ask me anything. 👋", time });
      });
    }, 500);
  } else {
    // Restore without typewriter (it's history)
    history.forEach(msg => renderMessage(msg.sender, msg.text, msg.time, false));
  }
}

/* ============================================================
   Event listeners
   ============================================================ */

/* Send button */
sendBtn.addEventListener('click', () => handleUserMessage());

/* Enter key */
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleUserMessage(); }
});

/* Character counter update */
userInput.addEventListener('input', updateCharCounter);

/* Theme */
themeToggle.addEventListener('click', toggleTheme);

/* Sound toggle */
soundToggle.addEventListener('click', () => applySoundState(!soundEnabled));

/* Export */
exportBtn.addEventListener('click', exportChat);

/* Clear */
clearBtn.addEventListener('click', () => {
  if (confirm('Clear all messages and start fresh?')) clearChat();
});

/* Quick-reply chips */
chipsBar.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  const msg = chip.dataset.msg;
  if (msg) handleUserMessage(msg);
});

/* ============================================================
   Run
   ============================================================ */
init();
