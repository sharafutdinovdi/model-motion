import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { exists, findModels, publish, videoNames } from "../src/files.js";

test("video names", () => {
  assert.deepEqual(videoNames(["a/tower.rvt", "a/house.ifc"]), ["tower.mp4", "house.mp4"]);
  assert.deepEqual(videoNames(["tower.rvt", "Tower.ifc", "house.nwc"]), ["tower.rvt.mp4", "Tower.ifc.mp4", "house.mp4"]);
  assert.deepEqual(videoNames(["stra\u00dfe.rvt", "STRASSE.ifc"]), ["stra\u00dfe.rvt.mp4", "STRASSE.ifc.mp4"]);
  assert.deepEqual(videoNames(["a/tower.rvt", "b/tower.rvt"]), ["tower.rvt.mp4", "tower.rvt-2.mp4"]);
  assert.deepEqual(videoNames(["tower.rvt", "tower.ifc", "tower.rvt.nwc"]), ["tower.rvt.mp4", "tower.ifc.mp4", "tower.rvt-2.mp4"]);
});

test("models of a folder", async (t) => {
  const folder = await realpath(await mkdtemp(path.join(os.tmpdir(), "model-motion-files-")));
  t.after(() => rm(folder, { recursive: true }));
  await mkdir(path.join(folder, "inside"));
  await mkdir(path.join(folder, "folder.rvt"));
  for (const name of ["b10.ifc", "b2.RVT", "a.nwc", "a.0001.rvt", ".hidden.rvt", "a.nwd", "notes.txt", "inside/c.ifc"]) {
    await writeFile(path.join(folder, name), "");
  }
  const names = ({ inputs }) => inputs.map(({ file }) => path.relative(folder, file).replaceAll("\\", "/"));

  const flat = await findModels([folder], false);
  assert.deepEqual(names(flat), ["a.nwc", "b2.RVT", "b10.ifc"]);
  assert.equal(flat.backups, 1);
  assert.deepEqual(names(await findModels([folder], true)), ["a.nwc", "b2.RVT", "b10.ifc", "inside/c.ifc"]);

  const backup = path.join(folder, "a.0001.rvt");
  assert.deepEqual(names(await findModels([backup, folder, path.join(folder, "a.nwc")], false)), ["a.0001.rvt", "a.nwc", "b2.RVT", "b10.ifc"]);

  const wrong = await findModels([path.join(folder, "none.rvt"), path.join(folder, "a.nwd")], false);
  assert.deepEqual(wrong.inputs.map(({ error }) => error.code), ["not-found", "unsupported-format"]);
});

test("a video is replaced only when asked", async (t) => {
  const folder = await mkdtemp(path.join(os.tmpdir(), "model-motion-files-"));
  t.after(() => rm(folder, { recursive: true }));
  const [part, video] = ["part", "video.mp4"].map((name) => path.join(folder, name));
  await writeFile(part, "new");
  assert.equal(await exists(video), false);
  await mkdir(path.join(folder, "taken.mp4"));
  await assert.rejects(exists(path.join(folder, "taken.mp4")), { code: "name-taken" });
  assert.equal(await publish(part, video, false), true);
  await writeFile(video, "old");
  await rm(part);
  await writeFile(part, "new");
  assert.equal(await publish(part, video, false), false);
  assert.equal(await readFile(video, "utf8"), "old");
  assert.equal(await publish(part, video, true), true);
  assert.equal(await readFile(video, "utf8"), "new");
  await assert.rejects(exists(path.join(folder, "a\0b")), { code: "ERR_INVALID_ARG_VALUE" }, "an answer other than ENOENT is not a free name");
});
