import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { format } from "prettier";

const source = "scripts/examples/javascript-applied.txt";
const examples = [];
let category;
for (const line of (await readFile(source, "utf8")).trim().split("\n")) {
  if (line.startsWith("[")) {
    category = line.slice(1, -1);
    continue;
  }
  const [title, body] = line.split(" :: ");
  const code = await format(body, { parser: "babel" });
  const output = execFileSync(
    process.execPath,
    ["--input-type=module", "-e", code],
    { encoding: "utf8", timeout: 5000 },
  ).trimEnd();
  examples.push({
    id:
      "javascript-" +
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, ""),
    language: "JavaScript",
    category,
    title,
    code,
    output,
    description: title + " using JavaScript.",
    source,
  });
}
const previews = JSON.parse(await readFile("src/style-previews.json", "utf8"));
const styles = JSON.parse(
  execFileSync(
    process.execPath,
    ["scripts/build_styles.mjs", "styles-applied.txt"],
    { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
  ),
);
for (const { preview, ...example } of styles) {
  if (
    example.category === "Tailwind state variants" &&
    example.language === "CSS"
  )
    continue;
  previews[example.id] = preview;
  examples.push(example);
}
await writeFile("src/catalog-web.json", JSON.stringify(examples) + "\n");
await writeFile("src/catalog-previews.json", JSON.stringify(previews) + "\n");
console.log("Added " + examples.length + " JavaScript and styling examples.");
