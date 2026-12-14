import assert from "node:assert/strict";
import { test } from "node:test";

test("applies settings and scene changes and exposes the integration API", async () => {
  const hooks = new Map();
  const settings = new Map();
  const values = new Map([["favicon", "worlds/investigators/saved.png"]]);
  const defaultIconHref = "https://foundry.example/vtt/icons/vtt.png";
  const originalIcon = { rel: "icon", href: defaultIconHref };
  const icons = new Set([originalIcon]);
  const worldTabTitle = { active: true };
  let canConfigureSettings = true;

  function saveSetting(key, value) {
    values.set(key, value);
    settings.get(key).onChange(value);
  }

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
    modules = new Map([["world-tab-title", worldTabTitle]]);
    settings = {
      register(namespace, key, config) {
        assert.equal(namespace, "world-tab-title");
        settings.set(key, config);
      },
      get(namespace, key) {
        assert.equal(namespace, "world-tab-title");
        return values.get(key) ?? settings.get(key).default;
      },
      set(namespace, key, value) {
        assert.equal(namespace, "world-tab-title");
        if (!canConfigureSettings) {
          return Promise.reject(new Error("Permission denied"));
        }
        saveSetting(key, value);
        return Promise.resolve(value);
      },
    };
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
      if (tag === "button") {
        return Object.assign(new EventTarget(), {
          attributes: new Map(),
          style: {},
          setAttribute(name, value) {
            this.attributes.set(name, value);
          },
          append(image) {
            this.image = image;
          },
        });
      }
      if (tag === "img") return { style: {} };
      if (tag === "div") {
        return {
          style: {},
          children: [],
          matches(selector) {
            return selector === `.${this.className}`;
          },
          append(...children) {
            this.children.push(...children);
          },
        };
      }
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
    callAll(event, ...args) {
      hooks.get(event)?.(...args);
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

  assert.equal(worldTabTitle.api, undefined);
  const lanternPath = "systems/investigator/icons/lantern.svg";
  let readyCalls = 0;
  Hooks.once("worldTabTitleReady", (api) => {
    readyCalls++;
    assert.equal(api, worldTabTitle.api);
    assert.equal(document.title, "Investigators & Allies");
    api.registerFavicon({
      id: "investigator:lantern",
      label: "Lantern",
      path: lanternPath,
    });
    api.registerFavicon({
      id: "investigator:lantern",
      label: "Investigator Lantern",
      path: lanternPath,
    });
  });
  hooks.get("ready")();
  assert.equal(readyCalls, 1);
  const { api } = worldTabTitle;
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

  assert.equal(
    await api.setTitleFormat("{world_name} [{scene_name}]"),
    "{world_name} [{scene_name}]",
  );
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

  const picker = Object.assign(new EventTarget(), {
    value: values.get("favicon"),
    nextElementSibling: null,
    parentElement: { style: {} },
    style: {},
    hasAttribute: () => false,
    after(sibling) {
      this.nextElementSibling = sibling;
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
  const presets = picker.nextElementSibling;
  assert.equal(picker.parentElement.style.flexWrap, "wrap");
  assert.equal(picker.style.flexBasis, "100%");
  assert.equal(presets.style.flex, "0 0 100%");
  assert.equal(presets.style.flexWrap, "wrap");
  const buttons = presets.children;
  const builtIns = buttons.slice(0, -2);
  const [d20] = builtIns;
  const [lantern, reset] = buttons.slice(-2);
  assert.ok(builtIns.length > 0);
  assert.ok(
    builtIns.every((button) =>
      button.image.src.startsWith("modules/world-tab-title/icons/"),
    ),
  );
  const builtInIconPath = d20.image.src;
  assert.deepEqual(
    [lantern, reset].map((button) => [
      button.attributes.get("aria-label"),
      button.image.src,
    ]),
    [
      ["Investigator Lantern", lanternPath],
      ["Use Default", "/icons/vtt.png"],
    ],
  );
  assert.ok(
    buttons.every(
      (button) => button.type === "button" && button.image.alt === "",
    ),
  );
  const buttonCount = buttons.length;
  hooks.get("renderSettingsConfig")(null, settingsElement);
  assert.equal(picker.nextElementSibling, presets);
  assert.equal(buttons.length, buttonCount);
  let changes = 0;
  picker.addEventListener("change", () => {
    changes++;
  });
  d20.dispatchEvent(new Event("click"));
  assert.equal(picker.value, builtInIconPath);
  assert.equal(changes, 1);
  assert.equal(originalIcon.href, "worlds/investigators/new.png");
  saveSetting("favicon", picker.value);
  assert.equal(originalIcon.href, builtInIconPath);

  lantern.dispatchEvent(new Event("click"));
  assert.equal(picker.value, lanternPath);
  assert.equal(changes, 2);
  assert.equal(originalIcon.href, builtInIconPath);
  assert.equal(await api.setFavicon(lanternPath), lanternPath);
  assert.equal(originalIcon.href, lanternPath);

  reset.dispatchEvent(new Event("click"));
  assert.equal(picker.value, "");
  assert.equal(changes, 3);
  assert.equal(originalIcon.href, lanternPath);
  assert.equal(await api.setFavicon(picker.value), "");
  assert.deepEqual([...icons], [originalIcon]);
  assert.equal(originalIcon.href, defaultIconHref);

  canConfigureSettings = false;
  await assert.rejects(api.setFavicon(builtInIconPath), /Permission denied/);
  assert.equal(originalIcon.href, defaultIconHref);
});
