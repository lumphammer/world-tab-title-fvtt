const moduleId = "world-tab-title";
const formatKey = "format";
const qualifiedFormatKey = `${moduleId}.${formatKey}`;
const faviconKey = "favicon";
const qualifiedFaviconKey = `${moduleId}.${faviconKey}`;
const faviconField = new foundry.data.fields.FilePathField({
  categories: ["IMAGE"],
  nullable: false,
  blank: true,
  initial: "",
});

let faviconLink: HTMLLinkElement | undefined;

declare module "fvtt-types/configuration" {
  interface SettingConfig {
    [qualifiedFormatKey]: string;
    [qualifiedFaviconKey]: typeof faviconField;
  }
}

function updateTitle(format?: string) {
  if (!(game instanceof foundry.Game)) return;

  const values = new Map([
    ["world_name", game.world.title],
    ["world_id", game.world.id],
    ["user_name", game.user?.name ?? ""],
    ["scene_name", game.scenes?.viewed?.name ?? ""],
    ["system_name", game.system.title],
    ["system_version", game.system.version],
    ["foundry_version", game.version],
    ["server_host", window.location.host],
  ]);

  document.title = (format ?? game.settings.get(moduleId, formatKey)).replace(
    /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g,
    (placeholder, identifier: string) => values.get(identifier) ?? placeholder,
  );
}

function updateFavicon(path: string) {
  if (!path) {
    faviconLink?.remove();
    faviconLink = undefined;
    return;
  }

  if (faviconLink) {
    faviconLink.href = path;
    return;
  }

  faviconLink = document.createElement("link");
  faviconLink.rel = "icon";
  faviconLink.href = path;
  document.head.append(faviconLink);
}

Hooks.once("init", () => {
  if (!(game instanceof foundry.Game)) return;

  game.settings.register(moduleId, formatKey, {
    name: "Format",
    hint:
      "Use any arbitrary text, and any of the following placeholders: " +
      "{world_name}, {world_id}, {user_name}, {scene_name}, {system_name}, " +
      "{system_version}, {foundry_version}, or {server_host}.",
    scope: "world",
    config: true,
    type: String,
    default: "{world_name}",
    onChange: updateTitle,
  });

  game.settings.register(moduleId, faviconKey, {
    name: "Favicon",
    hint: "Choose an image for the browser tab. Clear the field to use the default icon.",
    scope: "world",
    config: true,
    type: faviconField,
    default: "",
    onChange: updateFavicon,
  });
});

Hooks.once("ready", () => {
  if (!(game instanceof foundry.Game)) return;

  updateTitle();
  updateFavicon(game.settings.get(moduleId, faviconKey));

  const refreshTitle = () => updateTitle();
  Hooks.on("canvasReady", refreshTitle);
  Hooks.on("createScene", refreshTitle);
  Hooks.on("updateScene", refreshTitle);
  Hooks.on("deleteScene", refreshTitle);
});

export {};
