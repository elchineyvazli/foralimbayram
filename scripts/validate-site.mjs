import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const htmlFiles = [
  "index.html",
  "pages/boatBuilding.html",
  "pages/plantahof.html",
  "pages/symbiosis.html",
  "pages/community.html",
];
const failures = [];

for (const htmlFile of htmlFiles) {
  const html = readFileSync(htmlFile, "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

  if (!/<html\s[^>]*lang="[^"]+"/i.test(html)) failures.push(`${htmlFile}: missing html lang`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${htmlFile}: missing title`);
  if (duplicateIds.length) failures.push(`${htmlFile}: duplicate id(s): ${[...new Set(duplicateIds)].join(", ")}`);

  for (const imageTag of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="[^"]*"/i.test(imageTag[0])) failures.push(`${htmlFile}: image without alt text`);
  }

  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const reference = match[1];
    if (/^(?:https?:|mailto:|tel:|#|data:)/i.test(reference)) continue;
    const cleanReference = reference.split("#")[0].split("?")[0];
    if (!cleanReference) continue;
    const localPath = resolve(dirname(htmlFile), cleanReference);
    if (!existsSync(localPath)) failures.push(`${htmlFile}: missing local reference ${reference}`);
  }
}

if (failures.length) {
  console.error(`Site validation failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}

console.log(`Validated ${htmlFiles.length} pages: links, assets, IDs, titles, language, and image alt text are intact.`);
