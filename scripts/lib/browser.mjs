// Shared helpers for scripts that drive a local Chrome/Edge (a11y, shots, budget).
// No browser is downloaded: set CHROME_PATH if yours is not in a standard place.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

export function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  const path = candidates.find((p) => p && existsSync(p));
  if (!path) {
    console.error("No Chrome/Edge found. Set CHROME_PATH.");
    process.exit(2);
  }
  return path;
}

/** Starts `astro dev` or `astro preview` on `port` and resolves once it answers. */
export async function startServer({ dev, port }) {
  const server = spawn(
    process.execPath,
    ["node_modules/astro/bin/astro.mjs", dev ? "dev" : "preview", "--port", String(port)],
    { stdio: "ignore" },
  );
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 150; i++) {
    const ok = await fetch(`${url}/`).then(
      (r) => r.ok,
      () => false,
    );
    if (ok) return { url, stop: () => server.kill() };
    await new Promise((r) => setTimeout(r, 200));
  }
  server.kill();
  throw new Error(
    `Server on port ${port} did not start.${dev ? " If astro dev is already running, pass --url=<its address>." : ""}`,
  );
}

/** Sets Starlight's stored theme before any page script runs. */
export async function useTheme(page, theme) {
  await page.evaluateOnNewDocument((t) => {
    try {
      localStorage.setItem("starlight-theme", t);
    } catch {
      /* storage blocked: Starlight falls back to the OS setting */
    }
  }, theme);
}
