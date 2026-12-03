# Arcana — Tarot Website

Files:
- index.html  – page structure
- style.css   – colors, fonts, layout
- script.js   – cards, intake form, reading + chat logic
- server.js   – local server; keeps your API key private and calls the Anthropic API
- .env.example – copy to `.env` and add your key

## Run in VS Code
1. Install Node.js 18 or newer.
2. Copy `.env.example` to `.env` and paste your Anthropic API key (console.anthropic.com).
3. Open this folder in VS Code, open the terminal, and run:  `npm start`
4. Visit http://localhost:3000

Without a key the site still works (cards and meanings), but the AI reader and chat will show an error.
Never put your API key inside script.js — anyone could steal it.
