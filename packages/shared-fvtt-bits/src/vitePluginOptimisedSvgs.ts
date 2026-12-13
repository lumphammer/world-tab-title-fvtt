import { readdirSync, readFileSync } from "fs";
import { resolve } from "path";
import { optimize } from "svgo";
import type { PluginOption } from "vite";

/**
 * Folders of SVGs to optimise, relative to `src/` (the source) and to the
 * build directory (where they're served).
 */
export type SvgFolder = { from: string; to: string };

export function optimiseSvg(svg: string, path: string) {
  // Inkscape wraps embedded images in escaped line breaks that can exceed
  // SVGO's XML entity limit. Base64 does not need that whitespace.
  const source = svg.replace(
    /(\b(?:xlink:)?href\s*=\s*)(["'])(data:image\/[\w.+-]+;base64,[^"']*)\2/g,
    (_attribute, prefix: string, quote: string, url: string) =>
      `${prefix}${quote}${url.replace(/&#10;|&#13;|\s/g, "")}${quote}`,
  );
  // Standalone images keep their original colours.
  return optimize(source, { path, plugins: ["preset-default", "removeTitle"] })
    .data;
}

/** Map each served file name to its source file. */
export function findSvgs(folders: SvgFolder[], srcDir: string) {
  const files = new Map<string, string>();
  for (const { from, to } of folders) {
    const dir = resolve(srcDir, from);
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".svg")) files.set(`${to}/${name}`, resolve(dir, name));
    }
  }
  return files;
}

/**
 * Serve SVGs we keep as Inkscape originals (so we can go on editing them),
 * optimised by SVGO for use as standalone images.
 * Anything in `public/` is copied as it is, so the originals live in `src/`.
 */
export function vitePluginOptimisedSvgs({
  folders,
}: {
  folders: SvgFolder[];
}): PluginOption {
  let srcDir = process.cwd();
  let base = "/";
  return {
    name: "optimised-svgs",

    configResolved(config) {
      srcDir = config.root;
      base = config.base;
    },

    configureServer(server) {
      // optimised on each request, so a save in Inkscape shows on reload
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split("?")[0] ?? "";
        const fileName = path.slice(base.length);
        if (
          !path.startsWith(base) ||
          !folders.some(({ to }) => fileName.startsWith(`${to}/`))
        ) {
          return next();
        }
        const sourcePath = findSvgs(folders, srcDir).get(fileName);
        if (sourcePath === undefined) return next();
        res.setHeader("Content-Type", "image/svg+xml");
        res.end(optimiseSvg(readFileSync(sourcePath, "utf8"), sourcePath));
      });
    },

    // so `build:watch` rebuilds when an SVG is saved (or one is added)
    buildStart() {
      for (const { from } of folders) {
        this.addWatchFile(resolve(srcDir, from));
      }
      for (const sourcePath of findSvgs(folders, srcDir).values()) {
        this.addWatchFile(sourcePath);
      }
    },

    generateBundle() {
      for (const [fileName, sourcePath] of findSvgs(folders, srcDir)) {
        this.emitFile({
          type: "asset",
          fileName,
          source: optimiseSvg(readFileSync(sourcePath, "utf8"), sourcePath),
        });
      }
    },
  };
}
