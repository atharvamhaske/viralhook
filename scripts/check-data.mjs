import { existsSync, readFileSync } from "node:fs";

const videos = JSON.parse(readFileSync("src/data/videos.json", "utf8"));
const required = ["id", "product", "productUrl", "creatorName", "xHandle", "videoUrl", "posterUrl", "duration", "date", "prompt"];
const problems = [];
const ids = new Set();

for (const [i, v] of videos.entries()) {
  const name = v.id ?? `entry ${i + 1}`;
  for (const key of required) if (!v[key]) problems.push(`${name}: "${key}" is missing`);
  if (ids.has(v.id)) problems.push(`${name}: this id is used twice`);
  ids.add(v.id);
  if (!Array.isArray(v.categories) || !v.categories.length) problems.push(`${name}: categories needs at least one entry`);
  if (Number.isNaN(Date.parse(v.date))) problems.push(`${name}: date must look like 2026-12-22`);
  if (!/^https:\/\/(x|twitter)\.com\/\w+\/status\/\d+/.test(v.xPostUrl ?? ""))
    problems.push(`${name}: xPostUrl must link to the exact X post`);
  for (const key of ["videoUrl", "previewUrl", "posterUrl"])
    if (v[key]?.startsWith("/") && !existsSync(`public${v[key]}`)) problems.push(`${name}: public${v[key]} does not exist`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${videos.length} videos checked`);
