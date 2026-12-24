import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, open, readFile, readdir, realpath, rm, symlink, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const here = (/** @type {string} */ name) => fileURLToPath(new URL(name, import.meta.url));

let site, other, siteUrl, otherUrl, root, models, out, temp;
/** Requests to both servers as "host method path". */
let requests = [];

const listen = (server) => new Promise((resolve) => {
  server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${server.address().port}`));
});

before(async () => {
  const page = await readFile(here("fake-page.html"));
  const log = (host) => (request) => requests.push(`${host} ${request.method} ${request.url.split("?")[0]}`);
  site = http.createServer(async (request, response) => {
    log("site")(request);
    const isSecond = request.url.includes("mode=once") && requests.filter((line) => line === "site GET /page").length > 1;
    // Somebody else saves a video of the same name.
    if (request.url === "/race") await writeFile(path.join(out, "race.mp4"), "theirs");
    if (request.url === "/engine.js") response.writeHead(200, { "cache-control": "public, max-age=31536000, immutable" }).end("engine");
    else if (request.url.startsWith("/page") && !isSecond) response.writeHead(200, { "content-type": "text/html" }).end(page);
    else response.writeHead(isSecond ? 503 : 404).end();
  });
  other = http.createServer((request, response) => { log("other")(request); response.end(); });
  for (const server of [site, other]) server.on("upgrade", (request, socket) => { log("socket")(request); socket.destroy(); });
  [siteUrl, otherUrl] = await Promise.all([listen(site), listen(other)]);
});
after(() => { site.close(); other.close(); });

beforeEach(async (t) => {
  requests = [];
  root = await realpath(await mkdtemp(path.join(os.tmpdir(), "model-motion-test-")));
  [models, out, temp] = ["models", "videos", "temp"].map((name) => path.join(root, name));
  await Promise.all([models, temp].map((folder) => mkdir(folder)));
  const folder = root;
  t.after(() => rm(folder, { recursive: true, maxRetries: 5 }));
});

const add = (...names) => Promise.all(names.map((name) => writeFile(path.join(models, name), `model ${name} END.`)));
const video = async (name) => JSON.parse(await readFile(path.join(out, name), "utf8"));

/** Starts the real command. `mode` is for the fake page. */
function start(args, { mode = "", env = {}, sandbox = false, url = `${siteUrl}/page?mode=${mode}&other=${encodeURIComponent(otherUrl)}` } = {}) {
  const command = [process.execPath, "--import", new URL("./crash-pages.js", import.meta.url).href, here("../src/cli.js"), ...args];
  if (sandbox) command.unshift("/usr/bin/sandbox-exec", "-p", "(version 1)(deny default)(allow file* process* sysctl* mach* network* signal ipc*)");
  const child = spawn(command[0], command.slice(1), {
    cwd: root,
    env: { ...process.env, MODEL_MOTION_URL: url, TMPDIR: temp, TEMP: temp, TMP: temp, ...env },
  });
  const result = { child, stdout: "", stderr: "", code: undefined };
  child.stdout.on("data", (data) => { result.stdout += data; });
  child.stderr.on("data", (data) => { result.stderr += data; });
  result.done = new Promise((resolve) => child.on("close", (code) => { result.code = code; resolve(result); }));
  return result;
}
const run = (args, options) => start(args, options).done;
const lines = ({ stdout }) => stdout.trim().split("\n").map((line) => JSON.parse(line));

/** No half video and no browser profile is left. */
async function assertClean(expected) {
  assert.deepEqual((await readdir(out)).sort(), expected);
  assert.deepEqual((await readdir(temp)).filter((name) => name !== "node-compile-cache"), []);
}

test("bad and hung models do not stop the others", async () => {
  await add("a.rvt", "a.ifc", "bad.nwc", "d.rvt", "hang.ifc", "full.ifc", "z.nwc");
  const result = await run([models, path.join(models, "none.rvt"), "--out", out, "--json", "--timeout", "25"]);
  assert.equal(result.code, 1, result.stderr);
  const all = lines(result);
  const summary = all.pop();
  assert.deepEqual(all.map(({ file, status, error }) => `${path.basename(file)} ${status} ${error?.code ?? ""}`.trim()), [
    "a.ifc saved", "a.rvt saved", "bad.nwc failed corrupt", "d.rvt saved",
    "full.ifc failed export", "hang.ifc failed timeout", "z.nwc saved", "none.rvt failed not-found",
  ]);
  for (const { error } of all) if (error) assert.ok(error.message && error.hint);
  assert.equal(all[2].error.message, "The file could not be read.");
  const { elapsedSeconds, ...first } = all[0];
  const bytes = (await readFile(path.join(out, "a.ifc.mp4"))).length;
  assert.deepEqual(first, {
    file: path.join(models, "a.ifc"), status: "saved", video: path.join(out, "a.ifc.mp4"), view: "{3D}", seconds: 20, bytes, views: ["Roof", "{3D}"],
  });
  assert.equal(typeof elapsedSeconds, "number");
  assert.equal(summary.summary.saved, 4);
  assert.equal(summary.summary.failed, 4);
  assert.equal(summary.summary.exitCode, 1);
  assert.equal((await video("a.rvt.mp4")).name, "a.rvt");
  await assertClean(["a.ifc.mp4", "a.rvt.mp4", "d.mp4", "z.mp4"]);
  assert.equal(requests.filter((request) => request.endsWith("/engine.js")).length, 1, "a fresh page loads the engine again");
});

// Linux can write a core dump first, which takes seconds. The browser reports the crash after that.
test("a crashed page does not stop the others", async () => {
  await add("crash.rvt", "d.rvt");
  const result = await run([models, "--out", out, "--json", "--timeout", "90"]);
  assert.equal(result.code, 1, result.stderr);
  const [crashed, next] = lines(result);
  assert.equal(crashed.error?.code, "page-crashed", `after ${crashed.elapsedSeconds} s`);
  assert.equal(next.status, "saved");
  await assertClean(["d.mp4"]);
});

test("settings reach the page and only paths go to stdout", async () => {
  await add("a.rvt");
  const result = await run([path.join(models, "a.rvt"), "--out", out, "--motion", "floors", "--view", "roof", "--speed", "2", "--scale", "120", "--angle", "-45"]);
  assert.equal(result.code, 0, result.stderr);
  assert.equal(result.stdout, `${path.join(out, "a.mp4")}\n`);
  assert.match(result.stderr, /^\[1\/1\] a\.rvt: saved, [\d.]+ s$/m);
  assert.deepEqual((await video("a.mp4")).settings, { motion: "floors", speed: 2, view: "Roof", scale: 120, angle: -45 });
});

test("an existing video is skipped without --overwrite", async () => {
  await add("a.rvt");
  await mkdir(out);
  await writeFile(path.join(out, "a.mp4"), "old");
  const skipped = await run([models, "--out", out, "--json"]);
  assert.equal(skipped.code, 0);
  assert.equal(lines(skipped)[0].status, "skipped");
  assert.equal(await readFile(path.join(out, "a.mp4"), "utf8"), "old");
  assert.deepEqual(requests, [], "nothing to do needs no site");
  assert.equal((await run([models, "--out", out, "--overwrite"])).code, 0);
  assert.equal((await video("a.mp4")).name, "a.rvt");
});

test("a video that appears during the run is not replaced", async () => {
  await add("race.rvt");
  const result = await run([models, "--out", out, "--json"]);
  assert.equal(result.code, 0, result.stderr);
  assert.equal(lines(result)[0].status, "skipped");
  assert.equal(await readFile(path.join(out, "race.mp4"), "utf8"), "theirs");
  await assertClean(["race.mp4"]);
});

test("links to folders are followed once", async () => {
  await add("a.rvt");
  await mkdir(out);
  await symlink(models, path.join(root, "models-link"), "junction");
  await symlink(out, path.join(root, "out-link"), "junction");
  const result = await run([models, path.join(root, "models-link"), path.join(root, "models-link", "a.rvt"), "--out", path.join(root, "out-link")]);
  assert.equal(result.stdout, `${path.join(out, "a.mp4")}\n`, result.stderr);
});

test("a site that fails later stops the run", async () => {
  await add("a.rvt", "b.rvt", "c.rvt");
  const result = await run([models, "--out", out, "--json"], { mode: "once" });
  assert.equal(result.code, 3, result.stderr);
  const [first, last, ...more] = lines(result);
  assert.deepEqual([first.status, last.error.code, more.length], ["saved", "site-unreachable", 0]);
  await assertClean(["a.mp4"]);
});

test("a page that hangs at the start ends with 3", async () => {
  await add("a.rvt");
  const result = await run([models, "--out", out, "--json", "--timeout", "5"], { mode: "hang" });
  assert.equal(result.code, 3, result.stderr);
  assert.equal(lines(result)[0].error.code, "start-timeout");
  await assertClean([]);
});

test("a reader that goes away stops the run cleanly", async () => {
  await add("a.rvt", "b.rvt", "c.rvt", "d.rvt");
  const running = start([models, "--out", out]);
  running.child.stdout.once("data", () => running.child.stdout.destroy());
  const result = await running.done;
  assert.equal(result.code, 141, result.stderr);
  const videos = await readdir(out);
  assert.ok(videos.length < 4 && videos.every((name) => /^[abc]\.mp4$/.test(name)), String(videos));
  await assertClean(videos.sort());
});

test("long output is complete", async () => {
  await add("many.rvt");
  const result = await run([models, "--list-views", "--json"]);
  assert.equal(lines(result)[0].views.length, 50000);
  assert.equal(lines(result).length, 2);
});

test("a sandbox is found before the browser crashes in it", { skip: process.platform !== "darwin" }, async () => {
  await add("a.rvt");
  const result = await run([models, "--out", out, "--json"], { sandbox: true });
  assert.equal(result.code, 3, result.stderr);
  assert.equal(lines(result)[0].error.code, "sandboxed");
  assert.match(lines(result)[0].error.hint, /outside/);
  assert.deepEqual(requests, []);
  await assertClean([]);
});

test("the views are listed without a video", async () => {
  await add("a.rvt");
  const plain = await run([models, "--list-views"]);
  assert.equal(plain.stdout, ["Roof", "{3D}"].map((view) => `${path.join(models, "a.rvt")}\t${view}\n`).join(""));
  const [json] = lines(await run([models, "--list-views", "--json"]));
  assert.equal(json.status, "listed");
  assert.deepEqual(json.views, ["Roof", "{3D}"]);
  assert.deepEqual((await readdir(root)).sort(), ["models", "temp"]);
});

test("an unknown view names the views of the file", async () => {
  await add("a.rvt");
  const result = await run([models, "--out", out, "--view", "Cellar", "--json"]);
  assert.equal(result.code, 1);
  assert.equal(lines(result)[0].error.code, "view-not-found");
  assert.match(lines(result)[0].error.hint, /"Roof", "{3D}"/);
});

test("a value that the page refuses stops the run as wrong usage", async () => {
  await add("a.rvt", "b.rvt");
  const result = await run([models, "--out", out, "--scale", "500", "--json"]);
  assert.equal(result.code, 2);
  assert.deepEqual(lines(result).map(({ error }) => error.message), ["The scale is a number of percent from 40 to 286. 100 fits the model."]);
  await assertClean([]);
});

test("nothing of the model leaves the computer", async () => {
  await add("leak.rvt");
  const result = await run([models, "--out", out]);
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(requests.filter((request) => !request.endsWith("/favicon.ico")), ["site GET /page", "site GET /engine.js"]);
});

test("a model of 450 MB", async () => {
  const size = 450 * 1024 * 1024;
  const file = await open(path.join(models, "large.rvt"), "w");
  await file.write("END.", size - 4);
  await file.close();
  const result = await run([models, "--out", out]);
  assert.equal(result.code, 0, result.stderr);
  const { size: seen, tail } = await video("large.mp4");
  assert.deepEqual({ seen, tail }, { seen: size, tail: "END." });
});

// Windows has no signals between processes. Ctrl+C in its console does the same.
test("Ctrl+C leaves no half video and no browser", { skip: process.platform === "win32" }, async () => {
  await add("a.rvt", "slow.rvt", "z.rvt");
  const running = start([models, "--out", out, "--json"]);
  const reached = new Promise((resolve) => running.child.stderr.on("data", () => { if (running.stderr.includes("[1/3]")) setTimeout(resolve, 1500); }));
  await Promise.race([reached, running.done]);
  running.child.kill("SIGINT");
  const result = await running.done;
  assert.equal(result.code, 130, result.stderr);
  const all = lines(result);
  assert.equal(all.length, 2);
  assert.equal(all[1].error.code, "interrupted");
  await assertClean(["a.mp4"]);
});

test("wrong usage ends with 2 before a browser starts", async () => {
  await add("a.rvt");
  await writeFile(path.join(root, "file"), "");
  for (const args of [
    [], ["--json"], [models, "--sped", "2"], [models, "--speed", "3"], [models, "--motion", "spin"], [models, "--scale", "big"],
    [models, "--scale", "-5"], [models, "--angle"], [models, "--timeout", "0"], [temp], [models, "--out", path.join(root, "file")],
  ]) {
    const result = await run(args);
    assert.equal(result.code, 2, `${args}: ${result.stderr}`);
    assert.match(result.stderr, /^Error: .+\n.+/);
    if (args.includes("--json")) assert.equal(lines(result)[0].error.code, "usage");
  }
  assert.deepEqual(requests, []);
});

test("no browser, no site or a page of another version ends with 3", async () => {
  await add("a.rvt");
  const cases = [
    [["--browser", path.join(root, "none")], {}, "no-browser", /Chrome/],
    [[], { env: { NO_BROWSER: "1" } }, "no-browser", /Install/],
    [[], { url: "http://127.0.0.1:9" }, "site-unreachable", /connection/],
    [[], { url: `${siteUrl}/gone` }, "site-unreachable", /again/],
    [[], { mode: "newer" }, "update-required", /npx -y model-motion@latest/],
  ];
  for (const [args, options, code, hint] of cases) {
    const result = await run([models, "--out", out, "--json", ...args], options);
    assert.equal(result.code, 3, result.stderr);
    assert.equal(lines(result)[0].error.code, code);
    assert.match(lines(result)[0].error.hint, hint);
    await assertClean([]);
  }
});

test("no WebGL 2: one try with a window, then 3", async () => {
  await add("a.rvt");
  const result = await run([models, "--out", out], { mode: "no-webgl" });
  assert.equal(result.code, 3, result.stderr);
  assert.match(result.stderr, /no WebGL 2 without a window\. Trying once with a window/);
});

test("help and version", async () => {
  assert.match((await run(["--help"])).stdout, /--list-views/);
  const { version } = JSON.parse(await readFile(here("../package.json"), "utf8"));
  assert.equal((await run(["--version"])).stdout, `${version}\n`);
});
