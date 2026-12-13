# Set Page Title

Enable **Set Page Title** in your Foundry VTT world. By default, the browser tab shows the world's title after login.

Under **Configure Settings**, select **Set Page Title** and edit **Format**. The setting is saved per user in each world and takes effect when you save it.

The default is `{world_name}`. Try `{world_name} — {user_name} @ {server_host}` to tell different logins and servers apart.

| Placeholder | Value |
| --- | --- |
| `{world_name}` | World title |
| `{world_id}` | World ID |
| `{user_name}` | Logged-in user's display name |
| `{system_name}` | Game system title |
| `{system_version}` | Game system version |
| `{foundry_version}` | Foundry VTT version |
| `{server_host}` | Hostname and port, when present |

Unknown placeholders appear as typed.

## Local development

Run `pnpm install` and `pnpm check`. To install the module locally, copy the contents of `build/` into `Data/modules/set-page-title/` under your Foundry user data directory.

To symlink the build instead, copy `foundryconfig_template.json` to `foundryconfig.json`, set `dataPath` to your Foundry user data directory, and run `pnpm link`. Run `pnpm build` to refresh the linked files after changes.
