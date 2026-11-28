// Builds the two static sites of the ProPoojaPaath design mock.
//   node build.mjs            -> both sites
//   node build.mjs pandit     -> only the pandit site (or: admin)
// Output (each): index.html (an HTML fragment, see README), app.js (React bundled), app.css, assets/
import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync, writeFileSync, readdirSync, readFileSync, statSync, renameSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MOCKUPS = path.resolve(HERE, "..", "mockups");

// One Google Fonts link: Marcellus (headings), Mukta (body, Devanagari), Noto Serif / Noto Sans for the other scripts.
// Google serves these with unicode-range, so a phone only downloads the scripts it actually shows.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Marcellus&family=Mukta:wght@400;500;600;700" +
  "&family=Noto+Sans+Bengali:wght@400;600&family=Noto+Sans+Gujarati:wght@400;600&family=Noto+Sans+Gurmukhi:wght@400;600" +
  "&family=Noto+Sans+Kannada:wght@400;600&family=Anek+Malayalam:wdth,wght@75..100,400..700&family=Noto+Sans+Oriya:wght@400;600" +
  "&family=Noto+Sans+Tamil:wght@400;600&family=Noto+Sans+Telugu:wght@400;600" +
  "&family=Noto+Serif+Bengali&family=Noto+Serif+Gujarati&family=Noto+Serif+Gurmukhi&family=Noto+Serif+Kannada" +
  "&family=Noto+Serif+Malayalam&family=Noto+Serif+Oriya&family=Noto+Serif+Tamil&family=Noto+Serif+Telugu&display=swap";

const SITES = {
  pandit: { entry: "src/pandit/main.tsx", out: "pandit-mock", title: "ProPoojaPaath Pandit Mock" },
  admin: { entry: "src/admin/main.tsx", out: "admin-mock", title: "ProPoojaPaath Admin Mock" },
};

function fragment(title) {
  // An HTML fragment: the host (and apps/mockups/serve.mjs) wraps it in the document skeleton.
  return [
    `<title>${title}</title>`,
    `<meta name="claude:viewport-fit-sides" content="cover">`,
    `<link rel="stylesheet" href="${FONTS.replace(/&/g, "&amp;")}">`,
    `<link rel="stylesheet" href="app.css">`,
    `<div id="root"></div>`,
    `<script src="app.js"></script>`,
    "",
  ].join("\n");
}

/** Replace outDir with the finished tmpDir: two renames (the gap is a moment, not the whole build). If Windows
 *  refuses to rename a folder in use, copy the finished files over the old ones instead (never an empty site). */
function swapIn(tmpDir, outDir, oldDir) {
  try {
    if (existsSync(outDir)) renameSync(outDir, oldDir);
    renameSync(tmpDir, outDir);
    rmSync(oldDir, { recursive: true, force: true });
  } catch {
    if (existsSync(oldDir) && !existsSync(outDir)) renameSync(oldDir, outDir);
    cpSync(tmpDir, outDir, { recursive: true, force: true });
    rmSync(tmpDir, { recursive: true, force: true });
    rmSync(oldDir, { recursive: true, force: true });
  }
}

// The turning mandala's two rings and the lotus shine are CSS masks. A mask image is fetched in CORS mode, so on a page with an
// opaque origin (a sandboxed iframe without allow-same-origin) a file URL is blocked; a data: URI never is.
const dataUri = (file) => `data:image/png;base64,${readFileSync(path.join(HERE, "assets", file)).toString("base64")}`;
const MASKS = {
  __MANDALA_OUTER__: JSON.stringify(dataUri("mandala-outer.png")),
  __MANDALA_INNER__: JSON.stringify(dataUri("mandala-inner.png")),
  // the lotus shine's mask (LotusMark, src/kit/motion.tsx)
  __LOGO_MASK__: JSON.stringify(dataUri("logo.png")),
};

const only = process.argv[2];
const names = only ? [only] : Object.keys(SITES);
for (const name of names) {
  const site = SITES[name];
  if (!site) { console.error(`unknown site ${name} (pandit | admin)`); process.exit(2); }
  const outDir = path.join(MOCKUPS, site.out);
  // Build into a fresh folder next to the site, then swap it in: a reader (a screenshot run, the preview
  // server) never sees a half-written site or an empty assets/ folder.
  const tmpDir = `${outDir}.building-${process.pid}`;
  const oldDir = `${outDir}.old-${process.pid}`;
  rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });
  const t0 = Date.now();
  await build({
    entryPoints: { app: path.join(HERE, site.entry) },
    outdir: tmpDir,
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["chrome90", "safari14", "firefox90"],
    minify: true,
    sourcemap: false,
    legalComments: "none",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"', ...MASKS },
    loader: { ".css": "css" },
    logLevel: "warning",
  });
  cpSync(path.join(HERE, "assets"), path.join(tmpDir, "assets"), { recursive: true });
  writeFileSync(path.join(tmpDir, "index.html"), fragment(site.title));
  swapIn(tmpDir, outDir, oldDir);
  const sizes = readdirSync(outDir).filter((f) => f.startsWith("app.")).map((f) => `${f} ${(statSync(path.join(outDir, f)).size / 1024).toFixed(0)} KB`);
  console.log(`${name}: ${outDir.replace(/\\/g, "/")} (${sizes.join(", ")}) in ${Date.now() - t0} ms`);
}
