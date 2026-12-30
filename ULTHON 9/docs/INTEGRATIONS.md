# Integration status and roadmap

ULTHON V4 currently implements a Gemini-backed planner and local Chrome tab/search actions.

## Browser actions implemented
- Open HTTP/HTTPS websites
- Google, YouTube, Pinterest and Instagram search URLs
- Close active tab or a tab matching a domain
- Multi-step plans (up to eight actions)
- User-confirmation handoff via wait_for_user

## Not connected yet
WhatsApp, Instagram DMs, Gmail, Google Drive, Google Docs, Calendar, Slack, Discord, GitHub, Notion, Spotify, Grok, Kimi, DeepSeek and other services are not authenticated integrations in this build. Each requires its own supported API/OAuth flow, scopes, account eligibility, secrets handling, and end-to-end testing. A service must never be labelled connected until that process succeeds.

## Safety and verification
- Do not put API keys in extension source or commit `.env`.
- User must review and send private messages.
- Private-message IF/THEN workflows require the user to report the real reply; this extension cannot read private replies.
- Destructive or external actions need explicit approval before implementation.
