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
type FaviconChoice = { label: string; path: string };
type WorldTabTitleApi = {
  registerFavicon(preset: FaviconChoice & { id: string }): void;
  setTitleFormat(format: string): Promise<string>;
  setFavicon(path: string): Promise<string>;
};

const registeredFavicons = new Map<string, FaviconChoice>();

let faviconLink: HTMLLinkElement | null = null;
let defaultFaviconHref = "icons/vtt.png";

declare module "fvtt-types/configuration" {
  interface SettingConfig {
    [qualifiedFormatKey]: string;
    [qualifiedFaviconKey]: typeof faviconField;
  }
  interface ModuleConfig {
    [moduleId]: { api?: WorldTabTitleApi };
  }
  namespace Hooks {
    interface HookConfig {
      worldTabTitleReady: (api: WorldTabTitleApi) => void;
    }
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
    hint: "Choose an image or preset for the browser tab. Choose the Foundry icon to restore the default.",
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
  const fields = picker?.parentElement;
  if (
    !picker ||
    !fields ||
    picker.nextElementSibling?.matches(".world-tab-title-favicon-presets")
  ) {
    return;
  }

  fields.style.flexWrap = "wrap";
  picker.style.flexBasis = "100%";
  const presets = element.ownerDocument.createElement("div");
  presets.className = "world-tab-title-favicon-presets";
  presets.style.display = "flex";
  presets.style.flex = "0 0 100%";
  presets.style.flexWrap = "wrap";
  presets.style.gap = "4px";

  const disabled =
    picker.hasAttribute("disabled") || picker.hasAttribute("readonly");
  const buttons = [
    {
      label: "Use D20 White",
      path: `modules/${moduleId}/icons/d20_white.svg`,
    },
    {
      label: "Use D20 Light on dark",
      path: `modules/${moduleId}/icons/d20_light_on_dark.svg`,
    },
    { label: "Use D20 Pride", path: `modules/${moduleId}/icons/d20_pride.svg` },
    {
      label: "Use D20 Sci-Fi",
      path: `modules/${moduleId}/icons/d20_scifi.svg`,
    },
    {
      label: "Use D20 Blight",
      path: `modules/${moduleId}/icons/d20_blight.svg`,
    },
    {
      label: "Use D20 Dev",
      path: `modules/${moduleId}/icons/d20_dev.svg`,
    },
    {
      label: "Use D20 StarCops",
      path: `modules/${moduleId}/icons/d20_starcops.svg`,
    },
    {
      label: "Use D20 Camo",
      path: `modules/${moduleId}/icons/d20_camo.svg`,
    },
    {
      label: "Use D20 Magic",
      path: `modules/${moduleId}/icons/d20_magic.svg`,
    },
    ...registeredFavicons.values(),
    { label: "Use Default", path: "" },
  ].map(({ label, path }) => {
    const button = element.ownerDocument.createElement("button");
    button.className = "world-tab-title-favicon-choice";
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.disabled = disabled;
    button.style.flex = "0 0 auto";

    const preview = element.ownerDocument.createElement("img");
    preview.src = path || "/icons/vtt.png";
    preview.alt = "";
    preview.width = 24;
    preview.height = 24;
    preview.style.objectFit = "contain";
    button.append(preview);

    button.addEventListener("click", () => {
      picker.value = path;
      picker.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return button;
  });
  presets.append(...buttons);
  picker.after(presets);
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

  const module = game.modules.get(moduleId);
  if (!module?.active) return;

  const settings = game.settings;
  const api: WorldTabTitleApi = {
    registerFavicon({ id, label, path }) {
      if (
        ![id, label, path].every(
          (value) => typeof value === "string" && value.trim(),
        )
      ) {
        throw new TypeError(
          "A favicon preset requires a non-empty id, label, and path.",
        );
      }
      registeredFavicons.set(id, { label, path });
    },
    setTitleFormat: (format) => settings.set(moduleId, formatKey, format),
    setFavicon: (path) => settings.set(moduleId, faviconKey, path),
  };
  module.api = api;
  Hooks.callAll("worldTabTitleReady", api);
});

export {};
