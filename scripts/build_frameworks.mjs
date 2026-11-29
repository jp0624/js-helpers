import { readFile, writeFile, mkdir } from "node:fs/promises";
import { format } from "prettier";
import ts from "typescript";

const reactNames = [
  "Children",
  "useId",
  "useState",
  "useRef",
  "useEffect",
  "useReducer",
  "useDeferredValue",
  "useTransition",
];
const navigation = [
  "useRouter",
  "useSearchParams",
  "usePathname",
  "useSelectedLayoutSegment",
  "useSelectedLayoutSegments",
  "useParams",
  "notFound",
  "redirect",
];
const includes = (code, name) => new RegExp("\\b" + name + "\\b").test(code);
const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
function usedProps(signature, body) {
  if (!signature.startsWith("{") || signature === "{}") return "";
  const source = ts.createSourceFile(
    "component.ts",
    "function C(" + signature + "){}",
    ts.ScriptTarget.Latest,
    true,
  );
  const param = source.statements[0].parameters[0];
  const elements = param.name.elements.filter((e) =>
    includes(body, e.name.text),
  );
  if (!elements.length) return "";
  const names = elements.map((e) => e.name.text);
  const types = param.type.members.filter((m) => names.includes(m.name.text));
  return (
    "{" +
    elements.map((e) => e.getText(source)).join(",") +
    "}:{" +
    types.map((t) => t.getText(source).replace(/;$/, "")).join(";") +
    "}" +
    (param.initializer ? "={}" : "")
  );
}
for (const [file, language] of [
  ["react", "React"],
  ["next", "Next.js"],
]) {
  const lines = (
    await readFile("scripts/examples/" + file + "-components.txt", "utf8")
  )
    .trim()
    .split("\n");
  const entries = [];
  let category, path, signature, shared;
  for (const line of lines) {
    if (line.startsWith("[") && line.endsWith("]")) {
      [category, path] = line.slice(1, -1).split(" @");
      signature = undefined;
      shared = "";
      continue;
    }
    if (signature === undefined) {
      signature = line;
      continue;
    }
    if (line.startsWith("@setup ")) { shared=line.slice(7); continue; }
    const [title, ...parts] = line.split(" | ");
    const jsx = parts.pop();
    if (!jsx) throw Error(line);
    let setup = [shared, parts.join(" | ")].filter(Boolean).join("\n");
    const metadata = setup.startsWith("export const metadata") ? setup : "";
    if (metadata) setup = "";
    const body = setup + "\nreturn (" + jsx + ");";
    const props = usedProps(signature, body);
    const name = title
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, "");
    const hooks = reactNames.filter((n) => includes(body, n));
    const nav = navigation.filter((n) => includes(body, n));
    const search = nav.includes("useSearchParams");
    if (search) hooks.push("Suspense");
    const client =
      hooks.some((n) => n.startsWith("use")) ||
      nav.some((n) => n.startsWith("use")) ||
      /\bon[A-Z][a-z]+=/.test(jsx) ||
      path?.endsWith("/error.tsx");
    const imports = [
      hooks.length ? "import { " + hooks.join(", ") + ' } from "react";' : "",
      props.includes("ReactNode")
        ? 'import type { ReactNode } from "react";'
        : "",
      includes(jsx, "Link") ? 'import Link from "next/link";' : "",
      /<Form\b/.test(jsx) ? 'import Form from "next/form";' : "",
      /<Image\b/.test(jsx) ? 'import Image from "next/image";' : "",
      nav.length
        ? "import { " + nav.join(", ") + ' } from "next/navigation";'
        : "",
      includes(setup, "cookies") ? 'import {cookies} from "next/headers";' : "",
      metadata ? 'import type {Metadata} from "next";' : "",
    ].filter(Boolean);
    const filename = path ?? "components/" + name + ".tsx";
    let note =
      file === "react"
        ? "Import and render <" + name + " /> in a React project."
        : "Place this file at " + filename + " in an App Router project.";
    if (category === "Parallel route slots")
      note +=
        " Supply app/dashboard/@activity/page.tsx and a default.tsx fallback for hard reloads.";
    if (category === "Optimized media" || category === "Media")
      note += " Provide public/studio.jpg or pass your own image source.";
    if (category === "Client route parameters")
      note +=
        " Mount inside a route with the named dynamic segments shown in useParams.";
    if (category === "Metadata pages")
      note += " Replace example metadata with your production details.";
    const id = file + "-" + slug(title);
    const stable = props.includes("load=async()")
      ? 'const defaultLoad=async()=>"Up to date";'
      : "";
    const cleanProps = props.replace(
      'load=async()=>"Up to date"',
      "load=defaultLoad",
    );
    const code = await format(
      [
        client && file === "next" ? '"use client";' : "",
        "// " + filename,
        ...imports,
        metadata,
        stable,
        (search ? "" : "export default ") +
          (includes(setup, "await") ? "async " : "") +
          "function " +
          name +
          (search ? "Content" : "") +
          "(" +
          cleanProps +
          "){" +
          body +
          "}",
        search
          ? "export default function " +
            name +
            "(){return <Suspense fallback={<span>Loading view…</span>}><" +
            name +
            "Content/></Suspense>}"
          : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
      { parser: "typescript", printWidth: 88 },
    );
    entries.push({
      id,
      language,
      category,
      title,
      description: note,
      code,
      filename: filename.split("/").at(-1),
      source: "Dev Helpers",
      output: "",
    });
    if (file === "react") {
      await mkdir("src/generated-react", { recursive: true });
      await writeFile("src/generated-react/" + id + ".tsx", code);
    }
  }
  if (new Set(entries.map((e) => e.id)).size !== entries.length)
    throw Error(file + " count or duplicate IDs");
  await writeFile(
    "src/catalog-" + file + ".json",
    JSON.stringify(entries) + "\n",
  );
  console.log(
    language + ": " + entries.length + " component modules generated",
  );
}

const { build } = await import("esbuild");
const previewEntries = JSON.parse(
  await readFile("src/catalog-react.json", "utf8"),
);
const imports = previewEntries.map(
  (e, i) => "import C" + i + ' from "./src/generated-react/' + e.id + '.tsx";',
);
const lookup = previewEntries
  .map(
    (e, i) =>
      JSON.stringify(e.id) +
      ": [C" +
      i +
      ", " +
      (e.category === "Media"
        ? '{"src":"/images/developer-console-small.webp"}'
        : "{}") +
      "]",
  )
  .join(",");
const preview = await build({
  stdin: {
    contents: [
      'import {createElement} from "react";import {createRoot} from "react-dom/client";',
      ...imports,
      "const samples={" +
        lookup +
        '};const root=createRoot(document.getElementById("demo"));',
      'function render(){const entry=samples[location.hash.slice(1)];root.render(entry?createElement(entry[0],entry[1]):"Select an example.");}render();addEventListener("hashchange",render);',
    ].join("\n"),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
await mkdir("public/react-preview", { recursive: true });
await writeFile(
  "public/react-preview/index.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>React component preview</title><style>*{box-sizing:border-box}body{margin:0;padding:clamp(1rem,4vw,2.5rem);background:#f5f1e9;color:#252423;font:16px/1.55 system-ui}input,select,textarea,button{font:inherit;max-width:100%}button,select,input,textarea{margin:.25rem;padding:.3rem}label{display:block}a{color:#804629}img{max-width:100%}button,summary{cursor:pointer}:focus-visible{outline:3px solid #a04c26}td,th{padding:.35rem}article,section,fieldset{min-width:0}</style><div id="demo"></div><script>' +
    preview.outputFiles[0].text.replaceAll(/<\/script/gi, "<\\/script") +
    "</script></html>",
);
