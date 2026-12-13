const moduleId = "world-tab-title";
const formatKey = "format";
const qualifiedFormatKey = `${moduleId}.${formatKey}`;

declare module "fvtt-types/configuration" {
  interface SettingConfig {
    [qualifiedFormatKey]: string;
  }
}

function updateTitle(format: string) {
  if (!(game instanceof foundry.Game)) return;

  const values = new Map([
    ["world_name", game.world.title],
    ["world_id", game.world.id],
    ["user_name", game.user?.name ?? ""],
    ["system_name", game.system.title],
    ["system_version", game.system.version],
    ["foundry_version", game.version],
    ["server_host", window.location.host],
  ]);

  document.title = format.replace(
    /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g,
    (placeholder, identifier: string) => values.get(identifier) ?? placeholder,
  );
}

Hooks.once("init", () => {
  if (!(game instanceof foundry.Game)) return;

  game.settings.register(moduleId, formatKey, {
    name: "Format",
    hint:
      "Use any arbitrary text, and any of the following placeholders: " +
      "{world_name}, {world_id}, {user_name}, {system_name}, " +
      "{system_version}, {foundry_version}, or {server_host}.",
    scope: "world",
    config: true,
    type: String,
    default: "{world_name}",
    onChange: updateTitle,
  });
});

Hooks.once("ready", () => {
  if (game instanceof foundry.Game) {
    updateTitle(game.settings.get(moduleId, formatKey));
  }
});

export {};
