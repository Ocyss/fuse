import { loadConfig } from "../config";

export async function createBuildCommand() {
    const _resolved = await loadConfig();
    // await viteBuild(
    //     mergeConfig(
    //         {
    //             root: resolved.app.root,
    //             configFile: resolved.app.configFile,
    //         } as InlineConfig,
    //         resolved.app.build ?? {},
    //     ),
    // );
    // const bundle = await bundleScript(resolved, "production");
    // await writeScriptBuild(resolved, bundle);
}
