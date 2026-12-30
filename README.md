# Lyvo Portfolio

Next.js portfolio + admin dashboard (Arabic/English, RTL/LTR).

## Run on any operating system

The launcher installs dependencies (if missing), applies database migrations, generates Prisma client, builds the project, starts the server on port 3000 and opens the portfolio and admin panel in the browser.

### Windows
Double-click `start.bat`, or run it from CMD as `start.bat`, or from PowerShell as `.\start.bat`.

### Linux & macOS
```bash
chmod +x start.sh
./start.sh
# or simply:
sh start.sh
```

### Any OS (Node.js 20+)
```bash
node start.mjs
# or
npm run launch
```

### Android (Termux)
```bash
pkg update && pkg install nodejs-lts git openssl
sh start.sh
```

### Options
- Custom port: `node start.mjs 4000` or `PORT=4000 node start.mjs` (Windows CMD: `set PORT=4000` before running).
- Skip opening the browser: set `LYVO_NO_BROWSER=1`.
- Skip rebuilding (quick restart using the existing build): set `LYVO_SKIP_BUILD=1`.

URLs:
- Portfolio: http://localhost:3000/ar
- Admin panel: http://localhost:3000/ar/admin (default login `super` / `super`)
