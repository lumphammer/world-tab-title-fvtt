import assert from "node:assert/strict";
import { test } from "node:test";

test("applies the title and favicon on ready, settings changes, and scene changes", async () => {
  const hooks = new Map();
  const settings = new Map();
  const values = new Map([["favicon", "worlds/investigators/saved.png"]]);
  const defaultIconHref = "https://foundry.example/vtt/icons/vtt.png";
  const originalIcon = { rel: "icon", href: defaultIconHref };
  const icons = new Set([originalIcon]);

  class FilePathField {
    constructor(options) {
      this.options = options;
    }
  }

  class Game {
    world = { id: "investigators", title: "Investigators & Allies" };
    user = { name: "Keeper $& {world_id}" };
    system = { title: "Trail of Cthulhu", version: "2.1.0" };
    version = "14.371";
    scenes = { active: undefined, viewed: { name: "GM prep" } };
    settings = {
      register(namespace, key, config) {
        assert.equal(namespace, "world-tab-title");
        settings.set(key, config);
      },
      get(namespace, key) {
        assert.equal(namespace, "world-tab-title");
        return values.get(key) ?? settings.get(key).default;
      },
    };
  }

  function saveSetting(key, value) {
    values.set(key, value);
    settings.get(key).onChange(value);
  }

  const mockDocument = {
    title: "Foundry Virtual Tabletop",
    head: {
      querySelector(selector) {
        assert.equal(selector, 'link[rel~="icon"][href]');
        return originalIcon;
      },
      append(link) {
        icons.add(link);
      },
    },
    createElement(tag) {
      if (tag === "button") return new EventTarget();
      assert.equal(tag, "link");
      return {
        remove() {
          icons.delete(this);
        },
      };
    },
  };
  globalThis.foundry = { Game, data: { fields: { FilePathField } } };
  globalThis.game = new Game();
  globalThis.document = mockDocument;
  globalThis.window = { location: { host: "localhost:30000" } };
  globalThis.Hooks = {
    once(event, callback) {
      hooks.set(event, callback);
    },
    on(event, callback) {
      hooks.set(event, callback);
    },
  };

  await import("../src/worldTabTitle.ts");
  hooks.get("init")();
  const formatSetting = settings.get("format");
  assert.equal(formatSetting.name, "Format");
  assert.equal(formatSetting.config, true);
  assert.equal(formatSetting.scope, "world");
  assert.equal(formatSetting.type, String);
  assert.equal(formatSetting.default, "{world_name}");
  assert.equal(document.title, "Foundry Virtual Tabletop");
  const faviconSetting = settings.get("favicon");
  assert.equal(faviconSetting.name, "Favicon");
  assert.equal(faviconSetting.scope, "world");
  assert.equal(faviconSetting.config, true);
  assert.equal(faviconSetting.default, "");
  assert.ok(faviconSetting.type instanceof FilePathField);
  assert.deepEqual(faviconSetting.type.options.categories, ["IMAGE"]);

  hooks.get("ready")();
  assert.equal(document.title, "Investigators & Allies");
  assert.deepEqual([...icons], [originalIcon]);
  assert.equal(originalIcon.href, "worlds/investigators/saved.png");

  saveSetting(
    "format",
    "{world_name} ({world_id}) — {user_name} @ {server_host} — {system_name} {system_version} / FVTT {foundry_version} — {world_name} {unknown} {constructor}",
  );
  assert.equal(
    document.title,
    "Investigators & Allies (investigators) — Keeper $& {world_id} @ localhost:30000 — Trail of Cthulhu 2.1.0 / FVTT 14.371 — Investigators & Allies {unknown} {constructor}",
  );

  saveSetting("format", "{world_name} [{scene_name}]");
  assert.equal(document.title, "Investigators & Allies [GM prep]");
  game.scenes.active = { name: "The Docks" };
  hooks.get("createScene")();
  assert.equal(document.title, "Investigators & Allies [GM prep]");
  game.scenes.viewed = { name: "The Warehouse" };
  hooks.get("canvasReady")();
  assert.equal(document.title, "Investigators & Allies [The Warehouse]");
  game.scenes.viewed.name = "The Old Warehouse";
  hooks.get("updateScene")();
  assert.equal(document.title, "Investigators & Allies [The Old Warehouse]");
  game.scenes.viewed = undefined;
  hooks.get("deleteScene")();
  assert.equal(document.title, "Investigators & Allies []");

  saveSetting("favicon", "worlds/investigators/new.png");
  assert.deepEqual([...icons], [originalIcon]);
  assert.equal(originalIcon.href, "worlds/investigators/new.png");

  const buttons = [];
  const picker = Object.assign(new EventTarget(), {
    value: values.get("favicon"),
    nextElementSibling: null,
    hasAttribute: () => false,
    after(...siblings) {
      buttons.push(...siblings);
      this.nextElementSibling = siblings[0];
      for (const button of siblings) {
        button.matches = (selector) => selector === `.${button.className}`;
      }
    },
  });
  const settingsElement = {
    ownerDocument: mockDocument,
    querySelector(selector) {
      assert.equal(selector, 'file-picker[name="world-tab-title.favicon"]');
      return picker;
    },
  };
  hooks.get("renderSettingsConfig")(null, settingsElement);
  const [d20, reset] = buttons;
  assert.equal(d20.type, "button");
  assert.equal(d20.textContent, "Use D20");
  assert.equal(reset.type, "button");
  assert.equal(reset.textContent, "Use Default");
  hooks.get("renderSettingsConfig")(null, settingsElement);
  assert.deepEqual(buttons, [d20, reset]);
  let changes = 0;
  picker.addEventListener("change", () => {
    changes++;
  });
  d20.dispatchEvent(new Event("click"));
  assert.equal(picker.value, "modules/world-tab-title/icons/d20.svg");
  assert.equal(changes, 1);
  assert.equal(originalIcon.href, "worlds/investigators/new.png");
  saveSetting("favicon", picker.value);
  assert.equal(originalIcon.href, "modules/world-tab-title/icons/d20.svg");

  reset.dispatchEvent(new Event("click"));
  assert.equal(picker.value, "");
  assert.equal(changes, 2);
  assert.equal(originalIcon.href, "modules/world-tab-title/icons/d20.svg");
  saveSetting("favicon", picker.value);
  assert.deepEqual([...icons], [originalIcon]);
  assert.equal(originalIcon.href, defaultIconHref);
});
