import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collectArtifacts, artifactMeta } from "./artifacts.ts";

test("image and video paths include the formats the browser shows directly", async () => {
  const { IMAGE_RE, MEDIA_RE, VIDEO_RE, isImagePath, isMediaPath, isVideoPath } = await import("./mediaext.ts");
  for (const p of ["a.png", "a.jpg", "a.JPEG", "a.gif", "a.webp", "a.avif", "a.svg", "a.SVG"]) assert.equal(isImagePath(p), true, p);
  for (const p of ["a.pdf", "a.md", "a.mp4", "a.txt", "Makefile"]) assert.equal(isImagePath(p), false, p);
  for (const p of ["a.mp4", "a.WEBM", "a.mov"]) assert.equal(isVideoPath(p), true, p);
  for (const p of ["a.png", "a.svg", "a.avif", "a.mov"]) assert.equal(isMediaPath(p), true, p);
  for (const p of ["a.pdf", "a.docx", "a.md", "notes"]) assert.equal(isMediaPath(p), false, p);
  assert.match("x.svg", IMAGE_RE);
  assert.match("x.avif", IMAGE_RE);
  assert.match("x.mov", VIDEO_RE);
  assert.match("x.svg", MEDIA_RE);
});

test("media cards keep SVG and AVIF images as image tiles, not drop them", () => {
  const items = collectArtifacts([
    { id: "m", at: 1, kind: "done", summary: "", media: ["/a/chart.svg", "/a/photo.avif", "/a/report.pdf", "/a/walk.mp4"] },
  ]);
  assert.deepEqual(items.map((i) => [i.key, i.kind === "media" ? i.video : null]).sort(), [
    ["m:/a/chart.svg", false],
    ["m:/a/photo.avif", false],
    ["m:/a/walk.mp4", true],
  ]);
  const svg = items.find((i) => i.key.endsWith("chart.svg"));
  assert.ok(svg && svg.kind === "media" && !svg.video);
  assert.equal(artifactMeta(svg), "SVG");
});

test("chat messages and quotes use the shared image rule for SVG and AVIF", () => {
  const chat = readFileSync(new URL("./Chat.tsx", import.meta.url), "utf8");
  assert.match(chat, /import \{ isImagePath, isMediaPath \} from "\.\/mediaext\.ts"/);
  assert.match(chat, /const images = files\.filter\(\(f\) => isImagePath\(f\)\)/);
  assert.match(chat, /const media = files\.filter\(\(f\) => isMediaPath\(f\)\)/);
  assert.doesNotMatch(chat, /const MEDIA_RE = /, "no separate narrow media list");
});
