# World Tab Title

A module for [Foundry VTT](https://foundryvtt.com/).

Sets the browser tab title to the name of the current world. Optionally customize with other text and placeholders.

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

Under **Game Settings → World Tab Title → Favicon**, choose **Use D20** for the bundled icon, use the file picker to select your own image, or choose **Use Default** to restore Foundry’s icon. Save the settings to apply your choice.

## Local development

Run `pnpm install` and `pnpm check`. To install the module locally, copy the contents of `build/` into `Data/modules/world-tab-title/` under your Foundry user data directory.

To symlink the build instead, copy `foundryconfig_template.json` to `foundryconfig.json`, set `dataPath` to your Foundry user data directory, and run `pnpm run link`. Run `pnpm build` to refresh the linked files after changes.
