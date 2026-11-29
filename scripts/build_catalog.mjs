import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { format } from "prettier";

const fixture = `CREATE TABLE queues(name TEXT PRIMARY KEY, owner TEXT);
INSERT INTO queues VALUES
  ('build','platform'), ('assets','design'), ('reports','platform'), ('idle','ops');
CREATE TABLE jobs(id INTEGER PRIMARY KEY, name TEXT, queue TEXT, status TEXT, ms INTEGER, created TEXT);
INSERT INTO jobs VALUES
  (1,'compile-api','build','done',300,'2026-01-01 08:00'),
  (2,'test-api','build','done',500,'2026-01-01 09:00'),
  (3,'compile-css','assets','running',200,'2026-01-02 08:00'),
  (4,'test-css','assets','queued',NULL,'2026-01-02 09:00'),
  (5,'report','reports','done',100,'2026-01-03 10:00'),
  (6,'publish','build','queued',NULL,'2026-01-03 11:00');`;

function sqlExample(input) {
  const db = new DatabaseSync(":memory:");
  try {
    const setup = /\b(jobs|queues)\b/i.test(input) ? fixture + "\n\n" : "";
    const statements = input
      .split(";")
      .map((value) => value.trim())
      .filter(Boolean);
    db.exec(setup);
    for (const statement of statements.slice(0, -1)) db.exec(statement);
    const rows = db.prepare(statements.at(-1)).all();
    return {
      code: setup + statements.join(";\n") + ";\n",
      output: JSON.stringify(rows, null, 2),
    };
  } finally {
    db.close();
  }
}

function run(code) {
  return execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      code,
    ],
    { encoding: "utf8", timeout: 8000 },
  ).trimEnd();
}

const temp = mkdtempSync(join(tmpdir(), "devhelpers-ts-"));
try {
  for (const [file, language] of [
    ["sql", "SQL"],
    ["node", "Node.js"],
    ["typescript", "TypeScript"],
  ]) {
    let category, setup;
    const entries = [];
    for (const line of readFileSync(
      "scripts/examples/" + file + "-recipes.txt",
      "utf8",
    )
      .split(/\r?\n/)
      .filter(Boolean)) {
      if (/^\[.*\]$/.test(line)) {
        category = line.slice(1, -1);
        setup = undefined;
        continue;
      }
      if (file !== "sql" && setup === undefined) {
        setup = line;
        continue;
      }
      const separator = line.indexOf(" | ");
      if (separator < 1) throw Error("Missing title: " + line);
      const title = line.slice(0, separator),
        expression = line.slice(separator + 3);
      const id =
        (file === "node" ? "nodejs" : file) +
        "-" +
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/-$/, "");
      let code, output;
      try {
        if (file === "sql") ({ code, output } = sqlExample(expression));
        else {
          let statement = "console.log(" + expression + ");";
          if (category === "File operations")
            statement =
              "try {" +
              statement +
              "} finally {await fs.rm(dir,{recursive:true,force:true})}";
          code = await format(setup + "\n" + statement, {
            parser: file === "typescript" ? "typescript" : "babel",
            printWidth: 80,
          });
          if (file === "typescript")
            writeFileSync(join(temp, id + ".ts"), code);
          else output = run(code);
        }
      } catch (error) {
        throw new Error(id + ": " + error.message);
      }
      entries.push({
        id,
        language,
        category,
        title,
        description:
          title + " using " + (file === "sql" ? "SQLite" : language) + ".",
        code,
        output,
        source: "Dev Helpers",
      });
    }
    if (
      entries.length < 250 || entries.length > 300 ||
      new Set(entries.map((e) => e.id)).size !== entries.length
    )
      throw Error("Count or duplicate IDs: " + file);
    if (file === "typescript") {
      writeFileSync(
        join(temp, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: {
            target: "ESNext",
            module: "ESNext",
            moduleDetection: "force",
            strict: true,
            types: [],
            skipLibCheck: true,
            lib: ["ESNext", "DOM", "DOM.Iterable"],
          },
        }),
      );
      execFileSync(
        process.execPath,
        [resolve("node_modules/typescript/bin/tsc"), "-p", temp],
        { stdio: "inherit" },
      );
      for (const e of entries)
        e.output = run(readFileSync(join(temp, e.id + ".js"), "utf8"));
    }
    writeFileSync(
      "src/catalog-" + file + ".json",
      JSON.stringify(entries) + "\n",
    );
    console.log(language + ": " + entries.length + " examples verified");
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
