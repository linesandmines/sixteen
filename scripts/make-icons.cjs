// Draws the app icons with Playwright: node scripts/make-icons.cjs
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage();
  for (const n of [180, 192, 512]) { await p.setViewportSize({ width: n, height: n });
    await p.setContent(`<body style="margin:0;background:#ffd21f;display:grid;place-items:center;height:100vh"><svg viewBox="0 0 256 290" style="height:66%"><path fill="#171613" fill-rule="evenodd" d="M70 118C44 70 48 14 92 12h72c44 2 48 58 22 106 34 18 54 50 54 86 0 36-20 62-46 74H62c-26-12-46-38-46-74 0-36 20-68 54-86zM98 104c9-4 19-6 30-6s21 2 30 6c16-30 18-58 0-60H98c-18 2-16 30 0 60z"/><path d="M98 172q3 26-2 56M128 172q3 26-2 56M158 172q3 26-2 56" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none"/></svg>`);
    await p.screenshot({ path: `${__dirname}/../icons/icon-${n}.png` }); }
  await b.close(); })();
