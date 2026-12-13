import { createFvttViteConfig } from "./packages/shared-fvtt-bits/dotfiles/import/createFvttViteConfig.ts";
import { vitePluginOptimisedSvgs } from "./packages/shared-fvtt-bits/src/vitePluginOptimisedSvgs.ts";
import manifest from "./public/module.json" with { type: "json" };

export default createFvttViteConfig({
  foundryPackageId: manifest.id,
  packageType: "module",
  importMetaUrl: import.meta.url,
  includeReact: false,
  plugins: [
    vitePluginOptimisedSvgs({ folders: [{ from: "icons", to: "icons" }] }),
  ],
});
