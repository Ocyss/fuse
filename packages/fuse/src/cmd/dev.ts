import { createServer } from "vite";
import { loadConfig } from "../config";
import { genAppViteConfig } from "../core/app";
import { genScriptViteConfig } from "../core/script";


export async function createDevCommand() {
    const config = await loadConfig();
    console.log(config)
    const appViteConfig = genAppViteConfig(config);
    console.log(appViteConfig)
    const appServer = await createServer(appViteConfig);
    const scriptViteConfig = genScriptViteConfig(config);
    const scriptServer = await createServer(scriptViteConfig);

    await appServer.listen();
    await scriptServer.listen();
    appServer.printUrls();
    // console.log("App server ready", appServer.resolvedUrls?.local[0]);
    // console.log("Script dev loader", scriptServer.script.loaderFile);
}
