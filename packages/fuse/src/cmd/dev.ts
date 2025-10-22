import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createServer, mergeConfig } from "vite";
import { loadConfig } from "../config";
import { genAppViteConfig } from "../core/app";
import { genScriptViteConfig } from "../core/script";
import type { FuseConfig, InlineConfig, ResolvedFuseConfig } from "../types";

export async function createDevCommand() {
    const config = await loadConfig();
    const appViteConfig = genAppViteConfig(config);
    const appServer = await createServer(appViteConfig);
    const scriptViteConfig = genScriptViteConfig(config);
    const scriptServer = await createServer(scriptViteConfig);

    await appServer.listen();
    await scriptServer.listen();
    console.log("App server ready", appServer.resolvedUrls?.local[0]);
    // console.log("Script dev loader", scriptServer.script.loaderFile);
}
