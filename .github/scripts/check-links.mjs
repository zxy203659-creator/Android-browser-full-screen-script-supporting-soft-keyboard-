import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const files = ["README.md", "docs/code-guide.md"];
const missing = [];

for (const file of files) {
  const markdown = readFileSync(resolve(root, file), "utf8");
  for (const [, destination] of markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = destination.split(/[?#]/, 1)[0];
    if (!target || /^[a-z][a-z\d+.-]*:/i.test(target)) continue;
    if (!existsSync(resolve(root, dirname(file), decodeURIComponent(target)))) {
      missing.push(`${file}: ${destination}`);
    }
  }
}

if (missing.length) {
  console.error(`Broken local Markdown links:\n${missing.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("All local Markdown links resolve.");
}
