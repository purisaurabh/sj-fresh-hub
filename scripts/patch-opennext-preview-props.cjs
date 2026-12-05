const { existsSync, readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

function patchFile(file, transform) {
  if (!existsSync(file)) {
    console.warn(`OpenNext file not found; skipping patch: ${file}`);
    return false;
  }
  const source = readFileSync(file, "utf8");
  const next = transform(source);
  if (!next || next === source) {
    return false;
  }
  writeFileSync(file, next);
  return true;
}

const manifestFile = join(
  process.cwd(),
  "node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/load-manifest.js",
);
const copyFile = join(process.cwd(), "node_modules/@opennextjs/aws/dist/build/copyTracedFiles.js");

const manifestChanged = patchFile(manifestFile, (source) => {
  let next = source;
  const originalGlob = "**/{*-manifest,required-server-files,prefetch-hints}.json";
  const patchedGlob = "**/{*-manifest,required-server-files,prefetch-hints,preview-props}.json";
  if (next.includes(originalGlob) && !next.includes(patchedGlob)) {
    next = next.replace(originalGlob, patchedGlob);
  }

  const originalFallback = `        p.endsWith("prefetch-hints")) {
      return {};
    }`;
  const patchedFallback = `        p.endsWith("prefetch-hints") ||
        p.endsWith("preview-props")) {
      return {};
    }`;
  if (next.includes(originalFallback) && !next.includes(patchedFallback)) {
    next = next.replace(originalFallback, patchedFallback);
  }
  return next;
});

const symlinkChanged = patchFile(copyFile, (source) => {
  const original = `        if (symlink) {
            try {
                symlinkSync(symlink, to);
            }
            catch (e) {
                if (e.code !== "EEXIST") {
                    throw e;
                }
            }
        }`;
  const patched = `        if (symlink) {
            try {
                symlinkSync(symlink, to);
            }
            catch (e) {
                if (e.code === "EPERM" || e.code === "EACCES") {
                    const target = existsSync(from) ? from : symlink;
                    if (statSync(target).isDirectory()) {
                        cpSync(target, to, { recursive: true, dereference: true });
                    }
                    else {
                        copyFileAndMakeOwnerWritable(target, to);
                    }
                }
                else if (e.code !== "EEXIST") {
                    throw e;
                }
            }
        }`;
  if (!source.includes(original) || source.includes('e.code === "EPERM"')) {
    return source;
  }
  return source.replace(original, patched);
});

if (manifestChanged) {
  console.log("Patched OpenNext to handle Next.js 16.4 preview-props.json.");
} else {
  console.log("OpenNext preview-props loadManifest handling already patched.");
}

if (symlinkChanged) {
  console.log("Patched OpenNext to copy traced files when Windows blocks symlinks.");
} else {
  console.log("OpenNext Windows symlink fallback already patched.");
}
