# Security

- Zero dependencies, no network calls (`connect-src 'none'` CSP), no
  accounts, no tracking, no analytics.
- Reminders live only in the device's localStorage.
- User text is rendered with textContent only (no innerHTML injection).
- Voice recognition is provided by the browser; Awaaz itself sends
  nothing anywhere.
