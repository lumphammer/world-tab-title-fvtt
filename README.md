# World Tab Title

A module for [Foundry VTT](https://foundryvtt.com/).

Sets the browser tab title to the name of the current world. Optionally customize with other text and placeholders.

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

The setting is saved per user in each world and takes effect when you save it.

The default is `{world_name}`. Try `{world_name} — {user_name} @ {server_host}` to tell different logins and servers apart.

| Placeholder         | Value                           |
| ------------------- | ------------------------------- |
| `{world_name}`      | World title                     |
| `{world_id}`        | World ID                        |
| `{user_name}`       | Logged-in user's display name   |
| `{system_name}`     | Game system title               |
| `{system_version}`  | Game system version             |
| `{foundry_version}` | Foundry VTT version             |
| `{server_host}`     | Hostname and port, when present |

Unknown placeholders appear as typed.

## Local development

Run `pnpm install` and `pnpm check`. To install the module locally, copy the contents of `build/` into `Data/modules/world-tab-title/` under your Foundry user data directory.

To symlink the build instead, copy `foundryconfig_template.json` to `foundryconfig.json`, set `dataPath` to your Foundry user data directory, and run `pnpm run link`. Run `pnpm build` to refresh the linked files after changes.

For live reload, set `url` in `foundryconfig.json` to your running Foundry server, then run `pnpm dev` and open the world through the URL Vite prints (usually `http://localhost:40000`). With the module enabled, saving a source file reloads the game page.

## Releases

Set the same `X.Y` version in `package.json` and `public/module.json`. With Git and `jq` available, run one of these commands from the branch you want to release.

- `pnpm do-prerelease` commits and pushes a `prerelease-vX.Y` tag.
- `pnpm do-full-release` commits and pushes a `vX.Y` tag.

The shared GitHub Actions workflow runs the checks and attaches the versioned manifest and module ZIP to the GitHub release. It publishes prereleases under `vX.Y` too, so use a new version when following a prerelease with a full release.
