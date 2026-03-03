import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
    modules: ["@wxt-dev/module-vue"],
    manifest: {
        name: "Bookmark Search Extension",
        permissions: ["bookmarks", "tabs"],
        commands: {
            "open-bookmark": {
                suggested_key: {
                    default: "Ctrl+Shift+K",
                },
                description: "Open the command menu",
            },
        },
    },
});
