import { defineFuseConfig } from "fuse";

export default defineFuseConfig({
    root: "./",
    app: {
        root: "src/app",
        configFile: false,
        watch: {
            include: ["**/*"],
            exclude: ["../script/**"],
        },
    },
    script: {
        root: "src/script",
        entry: "src/script/index.ts",
        loaderFile: "dist/script/inject.user.js",
        buildFile: "dist/script/inject.user.js",
        wsPort: 5178,
        watch: {
            include: ["**/*"],
            exclude: ["../app/**"],
        },
    },
});


