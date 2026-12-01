const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { test } = require("node:test");

const guard = resolve(__dirname, "../scripts/guard-public-data.cjs");

test("the public data guard prevents staging an export and pushing a subsequently deleted report", (t) => {
  const sandbox = mkdtempSync(join(tmpdir(), "rv-git-guard-"));
  t.after(() => rmSync(sandbox, { recursive: true, force: true }));
  const cwd = join(sandbox, "source");
  const remote = join(sandbox, "remote");
  mkdirSync(cwd);
  const run = (binary, args, expected = 0) => {
    const result = spawnSync(binary, args, { cwd, encoding: "utf8" });
    assert.equal(result.status, expected, result.error?.message ?? result.stderr);
    return result;
  };
  const git = (...args) => run("git", args);
  git("init", "--initial-branch=main");
  git("init", "--bare", remote);
  git("config", "user.name", "Guard fixture");
  git("config", "user.email", "fixture@example.com");
  git("remote", "add", "origin", remote);
  run(process.execPath, [guard, "install"]);

  writeFileSync(join(cwd, "public.md"), "Listpris: 79 SEK.\n");
  git("add", "public.md");
  git("commit", "-m", "Public list price");
  git("push", "origin", "main");

  writeFileSync(join(cwd, "example.csv"), "category,count\n");
  git("add", "example.csv");
  const blockedExport = run("git", ["commit", "-m", "Export"], 1);
  assert.match(blockedExport.stderr, /example\.csv.*export format/);
  git("rm", "--cached", "example.csv");

  writeFileSync(join(cwd, "notes.md"), "Fixture: 321 SEK debiterat och 98 SEK återbetalat.\n");
  git("add", "notes.md");
  const blockedReport = run("git", ["commit", "-m", "Report"], 1);
  assert.match(blockedReport.stderr, /notes\.md.*operational sales/);
  assert.doesNotMatch(blockedReport.stderr, /321|98/);

  git("commit", "--no-verify", "-m", "Report");
  git("rm", "notes.md");
  git("commit", "-m", "Removed from branch tip");
  const blockedPush = run("git", ["push", "origin", "main"], 1);
  assert.match(blockedPush.stderr, /notes\.md.*operational sales/);
  const blockedBranch = run("git", ["push", "origin", "HEAD:refs/heads/topic"], 1);
  assert.match(blockedBranch.stderr, /notes\.md.*operational sales/);
});
