declare global {
    export type Bookmark = Browser.bookmarks.BookmarkTreeNode;
    export type Tab = Browser.tabs.Tab;
    export interface Message<T = null> {
        type: string;
        data?: Exclude<T, null> | undefined;
    }
}

export {};
