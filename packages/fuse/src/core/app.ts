import path from "node:path";
import { vitePlugin as remix } from "@remix-run/dev";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";
import type { FuseConfig, InlineConfig } from "../types";

export function genAppViteConfig(config: Required<FuseConfig>): InlineConfig {
    let inlineConfig: InlineConfig = {
        plugins: [
            tailwindcss(),
            remix(
                mergeConfig(
                    {
                        ssr: false,
                        appDirectory: path.resolve(config.root, "app"),
                        future: {
                            v3_fetcherPersist: true,
                            v3_relativeSplatPath: true,
                            v3_throwAbortReason: true,
                            v3_singleFetch: true,
                            v3_lazyRouteDiscovery: true,
                        },
                    },
                    config.app.remix ?? {},
                    false
                )
            ),
        ],
        resolve: {
            alias: {
                "@": config.root,
            },
        },
    };

    inlineConfig = mergeConfig(inlineConfig, config.app);

    return {
        ...inlineConfig,
        configFile: false,
        configLoader: 'bundle'
    };
}
