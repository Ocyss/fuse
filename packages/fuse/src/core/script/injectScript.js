/**
 * Inject a script into the document
 * @param {string} entrySrc - The source of the script to inject
 */
export const injectScript = (entrySrc) => {
    const key = `__monkeyWindow-${new URL(entrySrc).origin}`;
    document[key] = window;
    const script = document.createElement("script");
    script.type = "module";
    // @ts-expect-error use chrome trustedTypes, see #205
    if (window.trustedTypes) {
        const policy = window.trustedTypes.createPolicy(key, {
            createScriptURL: (input) => input,
        });
        script.src = policy.createScriptURL(entrySrc);
    } else {
        script.src = entrySrc;
    }
    document.head.append(script);
};