import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type {
    FuseConfig,
} from "./types";


export function defineFuseConfig(config: FuseConfig): FuseConfig {
    return config;
}


export async function loadConfig(): Promise<Required<FuseConfig>> {
    const base = resolve(process.cwd(), "fuse.config.ts");
    if (!existsSync(base)) {
        throw new Error(`Config file not found at ${base}`);
    }
    const url = `${pathToFileURL(base).href}?ts=${Date.now()}`;
    const mod = (await import(url)) as {
        default?: FuseConfig;
        config?: FuseConfig;
    };
    const userConfig = mod.default ?? mod.config;
    if (userConfig) {
        userConfig.root = userConfig.root && resolve(process.cwd(), userConfig.root);
        userConfig.srcDir = userConfig.srcDir && resolve(process.cwd(), userConfig.srcDir);
    }
    return {
        root: process.cwd(),
        srcDir: resolve(process.cwd(), "src"),
        app: {},
        script: {},
        ...userConfig
    };
}
