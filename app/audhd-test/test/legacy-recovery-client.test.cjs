/* eslint-disable @typescript-eslint/no-require-imports -- source-level regression for browser-only state handling. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "page.tsx"), "utf8");
assert.doesNotMatch(source, /shouldStartRecoveredTest/);
assert.match(source, /setRecoveryRestoreFailure\(retryable \? "temporary" : "unavailable"\)/);
assert.match(source, /if \(!purchased && !isNorway && recoveryUnlocked && saved && hasCompleteSavedState\(saved\)\)/);
assert.match(source, /fetchJson\("\/api\/audhd-recovery\/restore", \{\n\s*method: "POST"/);
assert.match(source, /if \(paidStateExists && !recoveryUnlocked\) setPaymentRecoveryRequired\(true\)/);
assert.match(source, /purchased = previous.ok \? restoredPremium\(previous.body, market\) : null/);
assert.doesNotMatch(source, /setPremium\(.*saved/);
console.log("PASS: a verified recovery unlock restores complete local answers, while unavailable server answers stop at recovery instead of starting a blank paid test.");
