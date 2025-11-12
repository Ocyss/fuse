import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { mergeConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import type { FuseConfig, InlineConfig } from "../types";
import { tanstackRouter } from '@tanstack/router-plugin/vite'


export function genAppViteConfig(config: Required<FuseConfig>): InlineConfig {
    let inlineConfig: InlineConfig = {
        root: config.root,
        plugins: [
            tailwindcss(),
            tsConfigPaths(),
            tanstackRouter({
                target: 'react',
                autoCodeSplitting: true,
                routesDirectory: resolve(config.srcDir, "app", "routes"),
                generatedRouteTree: resolve(config.srcDir, "app", "routeTree.gen.ts"),
            }),
            react(),
        ],
        resolve: {
            alias: {
                "@": config.root,
            },
        },
        server: {
            port: 10265,
            strictPort: true,

        },
    };

    inlineConfig = mergeConfig(inlineConfig, config.app);
    return {
        ...inlineConfig,
        configFile: false,
        configLoader: "bundle",
    };
}
