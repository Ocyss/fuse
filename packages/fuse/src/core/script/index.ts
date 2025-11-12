import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import {
    createServer,
    type InlineConfig,
    mergeConfig,
    type Plugin,
    type ViteDevServer,
    build as viteBuild,
} from "vite";

import type { FuseConfig, ResolvedFuseConfig } from "../../types";

const SCRIPT_VIRTUAL_ENTRY = "\0fuse-script-entry";
const CLIENT_ENTRY_PATH = "/__fuse_script_dev__/entry.js";
const DEV_ENTRY_ID = "\0fuse-script-dev-entry";

export function yuseVitePlugin(): Plugin {
    return {
        name: 'fuse-script',
        async config(userConfig) {
            return {
                esbuild: {
                    supported: {
                        'top-level-await': true,
                    },
                },
                build: {
                    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
                    chunkSizeWarningLimit: Number.MAX_SAFE_INTEGER,
                    modulePreload: false,
                    assetsDir: './',
                    cssCodeSplit: false,
                    minify: userConfig.build?.minify ?? false,
                    cssMinify: userConfig.build?.cssMinify ?? true,
                    sourcemap: false,
                },
            };
        },
    }
}

export function genScriptViteConfig(config: Required<FuseConfig>): InlineConfig {
    return {
        root: config.root,
        configFile: false,
        configLoader: 'bundle',
        plugins: [yuseVitePlugin()],
        server: {
            port: 10255,
            strictPort: true,
            watch: {
                ignored: ["src-tauri"]
            }
        },
    };
}