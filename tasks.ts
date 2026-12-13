import { boot } from "@lumphammer/shared-fvtt-bits/task-core/boot";
import { link } from "@lumphammer/shared-fvtt-bits/task-core/tasks/link";

void boot({
  config: {
    rootPath: import.meta.dirname,
    publicPath: "public",
    manifestName: "module.json",
    buildPath: "build",
    packagePath: "build_package",
  },
  commands: [link],
});
