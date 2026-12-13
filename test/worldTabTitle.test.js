import assert from "node:assert/strict";
import { test } from "node:test";

test("applies the title format on ready and when the setting changes", async () => {
  const hooks = new Map();
  let formatSetting;

  class Game {
    world = { id: "investigators", title: "Investigators & Allies" };
    user = { name: "Keeper $& {world_id}" };
    system = { title: "Trail of Cthulhu", version: "2.1.0" };
    version = "14.371";
    settings = {
      register(namespace, key, config) {
        assert.equal(namespace, "world-tab-title");
        assert.equal(key, "format");
        formatSetting = config;
      },
      get(namespace, key) {
        assert.equal(namespace, "world-tab-title");
        assert.equal(key, "format");
        return formatSetting.default;
      },
    };
  }

  globalThis.foundry = { Game };
  globalThis.game = new Game();
  globalThis.document = { title: "Foundry Virtual Tabletop" };
  globalThis.window = { location: { host: "localhost:30000" } };
  globalThis.Hooks = {
    once(event, callback) {
      hooks.set(event, callback);
    },
  };

  await import("../src/worldTabTitle.ts");
  hooks.get("init")();
  assert.equal(formatSetting.name, "Format");
  assert.equal(formatSetting.config, true);
  assert.equal(formatSetting.scope, "world");
  assert.equal(formatSetting.type, String);
  assert.equal(formatSetting.default, "{world_name}");
  assert.equal(document.title, "Foundry Virtual Tabletop");

  hooks.get("ready")();
  assert.equal(document.title, "Investigators & Allies");

  formatSetting.onChange(
    "{world_name} ({world_id}) — {user_name} @ {server_host} — {system_name} {system_version} / FVTT {foundry_version} — {world_name} {unknown} {constructor}",
  );
  assert.equal(
    document.title,
    "Investigators & Allies (investigators) — Keeper $& {world_id} @ localhost:30000 — Trail of Cthulhu 2.1.0 / FVTT 14.371 — Investigators & Allies {unknown} {constructor}",
  );
});
