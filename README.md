# 🤖 AI Chatbot

A modern, responsive AI Chatbot web application built with **pure HTML, CSS, and Vanilla JavaScript** — no frameworks, no libraries, no build tools required.

---

## 📋 Project Overview

This project simulates an AI-powered chat experience using keyword-based response matching. It features a glassmorphism UI, dark mode, persistent chat history via LocalStorage, and a smooth typing animation — making it ideal for internship portfolios and LinkedIn showcases.

---

## ✨ Features

| Feature | Details |
|---|---|
| 💬 Chat Interface | User messages on the right, bot messages on the left |
| ⏰ Timestamps | Every message shows a local time stamp |
| 🤖 Bot Logic | Keyword-matching with 8+ predefined response rules |
| ⌨️ Typing Effect | Animated "Bot is typing…" indicator with 1-second delay |
| 🌙 Dark Mode | Toggle with smooth CSS transitions |
| 💾 LocalStorage | Chat history and theme preference are persisted across page refreshes |
| 🗑️ Clear Chat | One click wipes history and restarts the conversation |
| 👋 Welcome Message | Bot greets the user automatically on first load |
| 📱 Responsive | Works on desktop, tablet, and mobile |
| ♿ Accessible | ARIA labels, roles, and live regions included |

---

## 🛠 Technologies Used

- **HTML5** — Semantic markup, ARIA accessibility attributes
- **CSS3** — Custom properties, glassmorphism, flexbox, animations, media queries
- **Vanilla JavaScript (ES2015+)** — DOM manipulation, LocalStorage API, event handling

> No external libraries, frameworks, or build tools are used.

---

## 📁 Folder Structure

```
AI-Chatbot/
│
├── index.html      # App shell and markup
├── style.css       # All styling (light + dark theme)
├── script.js       # Bot logic, rendering, storage, theme
├── assets/
│   └── README.md   # Place screenshots here
└── README.md       # This file
```

---

## 🚀 How to Run Locally

1. **Clone or download** this repository:
   ```bash
   git clone https://github.com/your-username/AI-Chatbot.git
   ```

2. **Open the project folder:**
   ```bash
   cd AI-Chatbot
   ```

3. **Open `index.html` in your browser:**
   - Double-click `index.html`, **or**
   - Use VS Code with the **Live Server** extension (`Right-click → Open with Live Server`), **or**
   - Run a quick local server:
     ```bash
     # Python 3
     python -m http.server 8080
     # Then visit http://localhost:8080
     ```

No installation, no `npm install`, no build step needed.

---

## 🗣 Supported Bot Commands

| What you type | Bot responds |
|---|---|
| hello / hi / hey | Greeting message |
| how are you | Status reply |
| your name / who are you | Identity reply |
| help | Lists capabilities |
| time | Shows current local time |
| date | Shows today's full date |
| thank you / thanks | Acknowledgement |
| bye / goodbye | Farewell message |
| *(anything else)* | Fallback "I don't understand" reply |

---

## 📸 Screenshots

> Add screenshots to the `assets/` folder and link them here.

```md
![Light Mode](assets/screenshot-light.png)
![Dark Mode](assets/screenshot-dark.png)
```

---

## 🔮 Future Improvements

- [ ] **NLP integration** — Connect to an API (OpenAI, Gemini, etc.) for real AI responses
- [ ] **Multi-turn context** — Track conversation state for follow-up answers
- [ ] **Message reactions** — Thumbs up/down feedback on bot replies
- [ ] **Voice input** — Web Speech API for speaking messages
- [ ] **Export chat** — Download conversation as a `.txt` or `.pdf` file
- [ ] **Markdown rendering** — Let the bot format responses with lists and bold text
- [ ] **User profiles** — Named sessions with custom avatars

---

## 👨‍💻 Author

Built with ❤️ using pure HTML, CSS & JavaScript.  
Feel free to fork, improve, and showcase it!

---

## 📄 License

This project is open-source and available under the [MIT License](https://opensource.org/licenses/MIT).
