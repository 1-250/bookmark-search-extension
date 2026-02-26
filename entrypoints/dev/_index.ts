import { ContentScriptContext } from "#imports";
import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";

export default defineContentScript({
    matches: ["https://wxt.dev/*"],
    cssInjectionMode: "ui",
    runAt: "document_end",
    async main(ctx) {
        console.log("Hello content.");
        const ui = await defineApp(ctx);

        ui.mount();

        // re-mount when page changes
        ctx.addEventListener(window, "wxt:locationchange", () => ui.mount());
    },
});

function defineApp(ctx: ContentScriptContext) {
    // return createShadowRootUi(ctx, {
    return createIntegratedUi(ctx, {
        // name: "vue-bookmark-app",
        position: "inline",
        anchor: "body",
        // isolateEvents: true,
        onMount(container) {
            const app = createApp(App);
            app.mount(container);
            return app;
        },
        onRemove(app) {
            app?.unmount();
        },
    });
}
