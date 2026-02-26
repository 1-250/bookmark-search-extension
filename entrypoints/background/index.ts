type Tab = Browser.tabs.Tab;

export default defineBackground(() => {
    console.log("Hello background!", { id: browser.runtime.id });

    browser.commands.onCommand.addListener(async (command) => {
        console.log(command);
        if (command === "open-bookmark") {
            console.log("this open command");
            // get current tab
            const options = { active: true, currentWindow: true };
            const [tab] = (await browser.tabs.query(options)) as Tab[];
            const message: Message = { type: "open-bookmark" };
            browser.tabs.sendMessage(tab.id as number, message);
        }
    });

    browser.bookmarks.getTree().then((t) => console.log(t));
});

interface Message<T = undefined> {
    type: string;
    data?: T;
}
