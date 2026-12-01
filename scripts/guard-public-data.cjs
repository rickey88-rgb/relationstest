const { spawnSync } = require("node:child_process");
const { copyFileSync, existsSync, readFileSync, writeFileSync } = require("node:fs");
const { basename, extname, join } = require("node:path");

const zeros = /^0+$/;
const privateDirectories = /(?:^|\/)(?:\.private|internal-reports|business-data|exports|\.artifacts)(?:\/|$)/i;
const exportExtensions = /\.(?:csv|tsv|xlsx?|ods|parquet|sqlite3?|dump|bak|zip)$/i;
const extractName = /(?:^|[-_. ])(?:production[-_. ]verify|stripe[-_. ]export|reconciliation[-_. ]results|ads[-_. ]import|kampanjrapport)(?:[-_. ]|$)/i;
const scannedExtensions = new Set([".md", ".mdx", ".txt", ".json", ".jsonl", ".sql"]);
const financialWords = /debiterat|återbetalning|ordervärde|orderantal|försäljningssumm|intäkter|annonskostnad|ad spend|gross sales|net sales|average order value/i;
const currencyAmounts = /(?:\b\d[\d.,\u00a0\u202f ]*\s*(?:SEK|NOK|USD|EUR|GBP|kr)\b|\b(?:SEK|NOK|USD|EUR|GBP)\s+\d[\d.,]*)/gi;

function git(args, allowed = [0]) {
  const result = spawnSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  if (result.error || !allowed.includes(result.status)) throw new Error(`Git command failed (${args[0]}).`);
  return result.stdout;
}

function contentReason(contents) {
  if (/^\s*(?:<!--\s*)?(?:classification:\s*)?(?:internal only|confidential|endast internt|konfidentiellt)\b/im.test(contents)) {
    return "internal classification";
  }
  if (/\binsert\s+into\s+(?:rv_first_party\.norway_ads_daily|public\.stripe_verified_payment(?:s|_adjustments))\b[\s\S]*?\bvalues\s*\(\s*['\d]/i.test(contents)) {
    return "business data import";
  }
  if (/^\s*[\[{]/.test(contents)
      && /"(?:stripe_payment_intent_id|customer_email|gross_minor|charged_minor|spend_minor)"\s*:/.test(contents)
      && /"(?:currency|amount|product_key|orders|order_count|campaign_id)"\s*:/.test(contents)) {
    return "structured business records";
  }
  for (const line of contents.split(/\r?\n/)) {
    const amounts = line.match(currencyAmounts) ?? [];
    if ((financialWords.test(line) && amounts.length >= 2)
        || (amounts.length && /\b(?:Google Ads|kampanj\w*)\b/i.test(line) && /\b(?:\d+\s+(?:exponering\w*|klick|impressions?|clicks?)|annonskostnad)\b/i.test(line))
        || /\b\d+\s+(?:journalbetalningar|äldre betalda poster)\b/i.test(line)) {
      return "operational sales or advertising figures";
    }
  }
  return null;
}

const findings = new Map();
const scanned = new Set();

function checkPaths(tree, paths) {
  for (const path of paths.split("\0").filter(Boolean)) {
    const restriction = privateDirectories.test(path) || exportExtensions.test(path) || extractName.test(basename(path));
    if (restriction) {
      findings.set(path, "private report path or export format");
      continue;
    }
    if (!scannedExtensions.has(extname(path).toLowerCase())) continue;
    const object = git(["rev-parse", `${tree}:${path}`]).trim();
    if (scanned.has(object)) continue;
    scanned.add(object);
    const reason = contentReason(git(["cat-file", "blob", object]));
    if (reason) findings.set(path, reason);
  }
}

function checkRange(base, head) {
  const refs = ["rev-list", head, ...base.map(ref => `^${ref}`)];
  for (const commit of git(refs).trim().split(/\s+/).filter(Boolean)) {
    const paths = git(["diff-tree", "--root", "-m", "--no-commit-id", "--name-only", "-r", "-z", "--diff-filter=ACMRT", commit]);
    checkPaths(commit, paths);
  }
}

function checkPush(remote) {
  let published;
  for (const line of readFileSync(0, "utf8").trim().split(/\r?\n/).filter(Boolean)) {
    const [, head, , prior] = line.split(" ");
    if (zeros.test(head)) continue;
    if (!zeros.test(prior)) {
      checkRange([prior], head);
      continue;
    }
    published ??= git(["ls-remote", "--refs", remote]).trim().split(/\r?\n/).filter(Boolean)
      .map(ref => git(["rev-parse", "--verify", "--quiet", ref.split("\t")[0] + "^{commit}"], [0, 1, 128]).trim())
      .filter(Boolean);
    checkRange(published, head);
  }
}

function install() {
  if (git(["config", "--get", "core.hooksPath"], [0, 1]).trim()) {
    throw new Error("Custom Git hooks are configured. Add the staged and push checks to those hooks.");
  }
  const folder = join(git(["rev-parse", "--path-format=absolute", "--git-common-dir"]).trim(), "hooks");
  const hooks = { "pre-commit": "staged", "pre-push": 'push "$1"' };
  const marker = "# Relationsvarning public data guard";
  for (const hook of Object.keys(hooks)) {
    const target = join(folder, hook);
    if (existsSync(target) && !readFileSync(target, "utf8").includes(marker)) {
      throw new Error(`The existing ${hook} hook needs to be preserved. Add this guard to it.`);
    }
  }
  copyFileSync(__filename, join(folder, "rv-guard-public-data.cjs"));
  for (const [hook, command] of Object.entries(hooks)) {
    writeFileSync(join(folder, hook), `#!/bin/sh\n${marker}\nexec node "$(dirname "$0")/rv-guard-public-data.cjs" ${command}\n`, { mode: 0o755 });
  }
  console.log("Public data guard installed for commits and pushes in this checkout.");
}

try {
  const [mode, first, second] = process.argv.slice(2);
  if (mode === "staged") checkPaths("", git(["diff", "--cached", "--name-only", "-z", "--diff-filter=ACMRT"]));
  else if (mode === "push" && first) checkPush(first);
  else if (mode === "range" && first && second) checkRange(zeros.test(first) ? [] : [first], second);
  else if (mode === "tree" && first) checkPaths(first, git(["ls-tree", "-r", "--name-only", "-z", first]));
  else if (mode === "install") install();
  else throw new Error("Use staged, push <remote>, range <base> <head>, tree <ref>, or install.");
  if (findings.size) {
    for (const [path, reason] of findings) console.error(`${JSON.stringify(path)}: ${reason}`);
    console.error("Keep internal files outside the public repository. This check omits file contents.");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
