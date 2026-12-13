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

let faviconLink: HTMLLinkElement | null = null;
let defaultFaviconHref = "icons/vtt.png";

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
  if (!faviconLink) {
    if (!path) return;

    faviconLink = document.head.querySelector<HTMLLinkElement>(
      'link[rel~="icon"][href]',
    );
    if (faviconLink) {
      defaultFaviconHref = faviconLink.href;
    } else {
      faviconLink = document.createElement("link");
      faviconLink.rel = "icon";
      faviconLink.href = path;
      document.head.append(faviconLink);
      return;
    }
  }

  // Update the icon URL explicitly so the browser can refresh the current tab.
  faviconLink.href = path || defaultFaviconHref;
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
    hint: "Choose an image for the browser tab, or select Use Default and save.",
    scope: "world",
    config: true,
    type: faviconField,
    default: "",
    onChange: updateFavicon,
  });
});

Hooks.on("renderSettingsConfig", (_application, element) => {
  const picker =
    element.querySelector<foundry.applications.elements.HTMLFilePickerElement>(
      `file-picker[name="${qualifiedFaviconKey}"]`,
    );
  if (
    !picker ||
    picker.nextElementSibling?.matches(".world-tab-title-reset-favicon")
  ) {
    return;
  }

  const reset = element.ownerDocument.createElement("button");
  reset.className = "world-tab-title-reset-favicon";
  reset.type = "button";
  reset.textContent = "Use Default";
  reset.disabled =
    picker.hasAttribute("disabled") || picker.hasAttribute("readonly");
  reset.addEventListener("click", () => {
    picker.value = "";
    picker.dispatchEvent(new Event("change", { bubbles: true }));
  });
  picker.after(reset);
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
