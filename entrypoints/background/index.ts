export default defineBackground(() => {
    console.log("Hello background!", { id: browser.runtime.id });

    browser.commands.onCommand.addListener(async (command) => {
        console.log(command);
        if (command === "open-bookmark") {
            //     console.log("this open command");
            //     // get current tab
            const options = { active: true, currentWindow: true };
            const [tab] = (await browser.tabs.query(options)) as Tab[];
            const message: Message = { type: "open-bookmark" };

            console.log(tab.id);

            browser.tabs.sendMessage(tab.id as number, message);
            return true;
        }
    });

    browser.runtime.onMessage.addListener((message, _, sendResponse) => {
        messageListener(message).then(sendResponse);
        return true;
    });
});

async function messageListener(message: Message) {
    switch (message.type) {
        case "load-bookmarks": {
            const tree = await browser.bookmarks.getTree();
            // const tree = await browser.bookmarks.getRecent(100);
            return flattenBookmarks(tree);
        }
        case "create-tab": {
            browser.tabs.create({ url: message.data });
            return;
        }
    }
}

function flattenBookmarks(nodes: Bookmark[]): Bookmark[] {
    const result: Bookmark[] = [];
    const stack: Bookmark[] = [];

    // ลบ `...` spread operator ออกเพราะมันสร้าง temporary array ก่อน
    for (const n of nodes) stack.push(n);

    while (stack.length) {
        const node = stack.pop()!;

        if (node.children) {
            for (const c of node.children) {
                stack.push(c);
            }
        } else {
            result.push(node);
        }
    }

    return result;
}
