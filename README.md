# LOOP — Official Website

[![Live Site](https://img.shields.io/badge/Live%20Site-loop.agentic.ai-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://loop-agentic-ai.vercel.app)

The official website and download page for **LOOP**, an autonomous AI agent platform that runs on your own machine: an agent runtime, a layered malware/vulnerability scanner, safe remediation, connectors/MCP, and a local web GUI.

**Live site:** https://loop-agentic-ai.vercel.app
**GitHub (installer):** https://github.com/sarveshsinghthakur/loop-sarvesh
**PyPI:** https://pypi.org/project/loop-sarvesh/
**Live GUI preview:** https://loop-gui-henna.vercel.app and https://loop-gui.netlify.app (the screen only; run `loop --gui` for a working app)

## What is new in 1.0.3

- The chat now shows AI messages on the left and your messages on the right.
- Each chat message has copy, regenerate, edit, delete and branch actions.
- A model picker in the chat top bar changes the model without leaving the chat.
- New API routes to branch a chat into a new chat and to trim a chat.
- A fresh install has no AI provider, no connector and no API key. You add your
  own keys on this computer. They stay in your local encrypted vault.

```bash
pip install loop-sarvesh==1.0.3
```

The GUI source is in the
[loop-sarvesh repository](https://github.com/sarveshsinghthakur/loop-sarvesh/tree/main/frontend).
Run `loop --gui` to start it on your own machine at http://127.0.0.1:8765.

---

## Download and install the LOOP agent

Requirements: Python 3.12 or newer.

### 1. One-line install (recommended)

**Linux / macOS (curl):**

```bash
curl -fsSL https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.sh | bash
```

**Windows (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.ps1 | iex
```

**Windows (Command Prompt):**

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/sarveshsinghthakur/loop-sarvesh/main/install.ps1 | iex"
```

### 2. Or install from PyPI

```bash
pip install loop-sarvesh
```

This installs LOOP and the `loop` command.

### 3. Open the local web GUI

```bash
loop --gui
```

The GUI/API starts at **http://127.0.0.1:8765**.

### 4. Or use the terminal agent

```bash
loop
```

### 5. Add your API key

LOOP works with OpenAI-compatible providers (bring your own key). Add your provider API key in the GUI under **Settings → Providers**, or via the CLI provider/model commands. Never paste a real key into a website.

---

## Useful CLI commands

| Command | What it does |
| --- | --- |
| `loop` | Open the interactive terminal UI (TUI) |
| `loop --gui` | Start the local server (API + web GUI) on `127.0.0.1:8765` |
| `loop serve` | Start the LOOP local server (API + GUI) |
| `loop tui` | Launch the interactive terminal agent |
| `loop scan <path>` | Scan a file or directory for threats/vulnerabilities |
| `loop remediate <path>` | Generate sanitized copies of files with findings |
| `loop status` | Show LOOP status |
| `loop models` | AI provider and model commands |
| `loop connectors` | Connector and account commands |
| `loop files` | Authorized directory commands |

Examples:

```bash
loop scan "C:\Users\You\Downloads\project" --recursive --report report.json
loop remediate "C:\Users\You\Downloads\project" --output .\cleaned --apply
```

---

## About this website

This repo contains the source for the LOOP landing page. It is a fast, single-page React site built with Vite, TypeScript, Tailwind CSS, Framer Motion, and a Three.js hero scene.

Highlights:

- Hero with an interactive 3D scene
- Features — agents, malware scanner, safe remediation, connectors & MCP, TUI + CLI, local web GUI, bring-your-own-key, automation
- Quick Start — download and run LOOP in minutes
- CLI showcase and provider section
- Fully static output in `dist/` — deployed on Vercel as project **loop**

### Run the site locally

```bash
npm install
npm run dev       # start Vite dev server
npm run build     # type-check and build production bundle to dist/
npm run preview   # preview the production build
npm run lint      # run oxlint
```

### Project structure

```
.
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig*.json
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── ...
└── src/
    ├── main.tsx
    ├── App.tsx (App.jsx)
    ├── App.css
    ├── index.css
    └── assets/
        ├── components/
        │   ├── Logo.tsx
        │   └── Scene3D.tsx
```

### Deployment

- **Vercel:** project `loop` — live at https://loop-agentic-ai.vercel.app/
- Pushing to `main` triggers a production deployment (framework preset: Vite, build command `npm run build`, output directory `dist`).

---

## License

MIT © Sarvesh Singh
