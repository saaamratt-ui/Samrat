# ULTHON V4
**Your AI. Your Commands.**

ULTHON V4 is a Gemini-powered Chrome browser agent. It turns natural-language requests into a limited, structured plan and can execute supported browser actions.

## Current capabilities
- Create browser-action plans using Google Gemini.
- Open HTTP/HTTPS websites.
- Search Google, YouTube, Pinterest, and Instagram.
- Close the active tab or a tab matching a domain.
- Run multi-step plans (up to eight actions).
- Hand tasks back to the user when an action requires human confirmation.

## Architecture
- `backend/` — Node.js + Express API and Gemini planner.
- `extension/` — Chrome Manifest V3 extension.
- `docs/` — integration status and limitations.

## Requirements
- Node.js (LTS recommended)
- Google Gemini API key
- Chromium-based browser with Manifest V3 support

## Setup

### 1. Start the backend
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your Gemini API key:
```env
PORT=4317
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Keep `.env` private. Never commit API keys.

Then start the server:
```bash
npm start
```

The health endpoint is available at `http://localhost:4317/health`.

### 2. Load the Chrome extension
1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this repository's `extension/` directory.
5. Open ULTHON from the browser toolbar.

## Example prompts
- `Open YouTube and search for Minecraft redstone tutorials.`
- `Search Google for beginner Java resources.`
- `Open GitHub, then search Google for beginner Python projects.`
- `Close the tab for youtube.com.`

## Limitations
This build is a browser automation foundation, not a universal integration to every app. WhatsApp/Instagram private messages are not automatically read or sent. Gmail, Drive, Calendar, Slack, Discord, GitHub, and other services are not authenticated integrations in this build; see [`docs/INTEGRATIONS.md`](docs/INTEGRATIONS.md).

Review any proposed actions before relying on them. Do not use ULTHON for sensitive or high-impact actions without independent verification.

## Contributing
Issues and pull requests are welcome. Do not include secrets, tokens, or private user data in reports.

## License
No license file was included in the supplied project. Add a license only after choosing the terms under which you want others to use and modify ULTHON.
