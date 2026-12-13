import { exportKelosi } from "./kelosi-pdf.mjs";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { generateIcons } from "./generate-icons.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(projectRoot, "timeweb-dist");

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await cp(path.join(projectRoot, "dist", "client"), outputDir, { recursive: true });

await generateIcons(outputDir);
await exportKelosi(outputDir);

const { default: app } = await import("../dist/server/index.js");
const executionContext = {
  waitUntil() {},
  passThroughOnException() {},
};

const staticRoutes = [
  { route: "/objects", dir: "objects" },
  { route: "/", dir: "" },
  { route: "/na-svoem-uchastke", dir: "na-svoem-uchastke" },
  { route: "/semejnaya-ipoteka", dir: "semejnaya-ipoteka" },
  { route: "/zemlya-i-dom", dir: "zemlya-i-dom" },
  { route: "/privacy", dir: "privacy" },
  { route: "/consent", dir: "consent" },
  { route: "/requisites", dir: "requisites" },
  { route: "/contacts", dir: "contacts" },
  { route: "/calculation-terms", dir: "calculation-terms" },
];

for (const { route, dir } of staticRoutes) {
  const response = await app.fetch(
    new Request("https://ikioma.ru" + route),
    {},
    executionContext,
  );

  if (!response.ok) {
    throw new Error("Static render failed for " + route + " with HTTP " + response.status);
  }

  const html = await response.text();
  const targetDir = dir ? path.join(outputDir, dir) : outputDir;
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, "index.html"), html, "utf8");
}

await writeFile(
  path.join(outputDir, ".htaccess"),
  [
    "DirectoryIndex index.html",
    "ErrorDocument 404 /404.html",
    "",
  ].join("\n"),
  "utf8",
);

console.log("Timeweb package created at " + outputDir);
