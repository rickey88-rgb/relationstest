/* eslint-disable @typescript-eslint/no-require-imports -- local review of the existing Next build */
const { spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");
const cwd = path.resolve(__dirname, "..");
if (!existsSync(path.join(cwd, ".next/BUILD_ID"))) {
  console.error("Produktionsbygget saknas. Kör ett lokalt Next-bygge innan du startar förhandsvisningen.");
  process.exit(1);
}
console.log("Lokal förhandsvisning http://127.0.0.1:3147/adhd-playbook");
const result = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "3147"], {
  cwd, windowsHide: true, stdio: "ignore",
  env: { ...process.env, VERCEL_ENV: "preview", ADHD_PLAYBOOK_CHECKOUT_ENABLED: "false",
    NEXT_TELEMETRY_DISABLED: "1", LEGAL_RESPONSIBLE_NAME: "Förhandsvisning",
    LEGAL_BUSINESS_ADDRESS: "Ej angiven i lokal förhandsvisning" },
});
if (result.status !== 0 && !result.signal) {
  console.error("Förhandsvisningen kunde inte starta. Kontrollera om den redan körs på port 3147.");
  process.exitCode = 1;
}
