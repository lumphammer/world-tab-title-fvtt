# World Tab Title

A module for [Foundry VTT](https://foundryvtt.com/).

[View module on Foundry website](https://foundryvtt.com/packages/world-tab-title).

Set the browser tab title to the name of the current world or anything else. Set a csutom favicon.

![Screenshot showing title format and custom favicon settings](assets/screenshot.webp)

> ℹ️ This module only exists because of this daft wee issue that's been open on Foundry's issue tracker since December 2024: [#11899 Set the Title to be the name of the currently launched world](https://github.com/foundryvtt/foundryvtt/issues/11899).

## Installation

Install the module in the usual way:

1. Go to your Foundry setup screen.
2. Click "Add-on Modules" -> "Install Module".
3. Search for "World Tab Title".
4. Click "Install".

Activate the module in the usual way:

1. Log in to your world as a Gamemaster.
2. Open "Module Management".
3. Enable "World Tab Title"

## Customising the tab title

To change the tab title:

1. Open **Game Settings**
2. Select **World Tab Title**
3. Edit **Format**.

The setting applies to everyone in the world and takes effect when you save it.

The default is `{world_name}`. Try `{world_name} — {user_name} @ {server_host}` to tell different logins and servers apart.

| Placeholder         | Value                            |
| ------------------- | -------------------------------- |
| `{world_name}`      | World title                      |
| `{world_id}`        | World ID                         |
| `{user_name}`       | Logged-in user's display name    |
| `{scene_name}`      | Your currently viewed scene name |
| `{system_name}`     | Game system title                |
| `{system_version}`  | Game system version              |
| `{foundry_version}` | Foundry VTT version              |
| `{server_host}`     | Hostname and port, when present  |

`{scene_name}` updates when you open a scene or the scene you are viewing is renamed. It is empty when you are viewing no scene. Unknown placeholders appear as typed.

## Customising the tab icon

- Open **Game Settings → World Tab Title → Favicon**
- Choose a D20 preview or use the file picker to select your own image
- Choose the Foundry icon to restore the default.

Save the settings to apply your choice.

## Comments, feedback, bugs

If you have a GitHub account, the best way to report a bug or make a feature request is through leaving an issue on the [issues tracker](https://github.com/lumphammer/world-tab-title-fvtt/issues).

You can also find me on Discord (@n3dst4).

Let me know if there's any more favicon styles you'd like me to add!

## AI Policy

AI is used to generate some of the code and to rummage around in Foundry to find the best way of doing certain things. All human-readable text is written by hand. The included favicon alternatives were made by me, in Inkscape.

## API for systems, modules, and macros

### Add a favicon preset

Listen for the hook `worldTabTitleReady` in your system or module script. It fires when the World Tab Title module is enabled and has finished applying its settings.

```js
Hooks.once("worldTabTitleReady", (api) => {
  api.registerFavicon({
    id: "my-system:lantern",
    label: "Lantern",
    path: "systems/my-system/assets/lantern.svg",
  });
});
```

Use a unique ID prefixed with your package ID and an image path your Foundry clients can access, such as `systems/my-system/assets/lantern.svg` or `modules/my-module/icons/lantern.png`. Re-registering the same ID will replace its label and path.

### Change the world settings

After startup, the same API is available as `game.modules.get("world-tab-title")?.api`. A GM macro can save and apply a format and favicon immediately.

```js
const api = game.modules.get("world-tab-title")?.api;
if (api) {
  await api.setTitleFormat("{world_name} — {scene_name}");
  await api.setFavicon("systems/my-system/assets/lantern.svg");
}
```

Note that these methods change the _saved_ title and favicon, so only users with permission to edit world settings can use them. If you just need to change the title or icon on a single client, you can do that directly without the help of a module.

Call `setFavicon("")` to restore the default icon or `setTitleFormat("{world_name}")` to restore the default format.

## Local development

Run `pnpm install` and `pnpm check`.

You can directly copy the the contents of `build/` into `Data/modules/world-tab-title/` under your Foundry user data directory, or you use the dev server:

1. Copy `foundryconfig_template.json` to `foundryconfig.json`.
2. Set `dataPath` to your Foundry user data directory.
3. Set `url` to the address of your local foundry instance.
4. Run `pnpm run link`. This will symlink your build folder into your Foundry instance's `Data/modules` folder.
5. Restart your foundry instance so it picks up the new module.
6. Run `pnpm dev` to launch the dev server. This will automatically reload whenever you modify the source.

Run `pnpm build` to refresh the actual linked folder.
