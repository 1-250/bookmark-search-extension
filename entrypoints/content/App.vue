<script lang="ts" setup>
import { useBookmarks } from "./composables/bookmarks";
import BookmarkIcon from "./components/BookmarkIcon.vue";
import Test from "./Test.vue";

const {
    bookmarks,
    filteredIndices,
    loadBookmarks,
    moveDown,
    moveUp,
    searchQuery,
    selectedId,
    selectedIndex,
} = useBookmarks();

const isOpen = ref(false);
const searchRef = useTemplateRef("searchRef");

const open = ref(false);

function messageListener(message: any) {
    if (message.type === "open-bookmark") {
        open.value = true;

        // focus the input, will slow down a bit
        // after app open
        window.setTimeout(() => {
            searchRef.value?.focus();
        }, 100);
    }
}

onMounted(async () => {
    await loadBookmarks();
    browser.runtime.onMessage.addListener(messageListener);
});

onUnmounted(() => {
    browser.runtime.onMessage.removeListener(messageListener);
});

function sendMessage(url: string) {
    browser.runtime.sendMessage({ type: "create-tab", data: url });
    open.value = false;
}

function onKeydown(event: KeyboardEvent) {
    switch (event.key) {
        case "Escape": {
            event.preventDefault();
            open.value = false;
            break;
        }
        case event.ctrlKey && "k":
        case "ArrowUp": {
            event.preventDefault();
            moveUp();
            break;
        }
        case event.ctrlKey && "j":
        case "ArrowDown": {
            event.preventDefault();
            moveDown();
            break;
        }
        case "Enter": {
            if (selectedIndex.value > -1) {
                const index = filteredIndices.value[selectedIndex.value];
                const bookmark = bookmarks.value[index];
                sendMessage(bookmark.url as string);
            }
            break;
        }
    }

    return;
}

function getDomain(url: string = "") {
    try {
        return new URL(url).hostname;
    } catch {
        return "";
    }
}

const rowHeight = 40;
const styleHeight = computed(() => filteredIndices.value.length * rowHeight);
const resultsRef = useTemplateRef("resultsRef");

watch(selectedIndex, () => {
    resultsRef.value?.scrollTo({
        top: selectedIndex.value * rowHeight,
        behavior: "smooth",
    });
});
</script>

<template>
    <Transition name="app">
        <!-- ไว้ capture keyboard แยกจาก document -->
        <div class="app-extension" v-if="open">
            <div
                class="app-extension__backdrop"
                @click.self="open = false"></div>

            <!-- Content -->
            <div class="app-extension__content">
                <div class="app-extension__command">
                    <div class="command-palette">
                        <!-- Search -->
                        <div class="command-palette__input">
                            <input
                                v-model="searchQuery"
                                type="text"
                                placeholder="Type a search"
                                spellcheck="true"
                                class="command-palette__search"
                                ref="searchRef"
                                @keydown="onKeydown" />
                        </div>

                        <!-- Result -->
                        <div
                            v-if="filteredIndices.length"
                            class="command-palette__results"
                            ref="resultsRef">
                            <div class="command-group">
                                <!-- <div class="command-group__title">
                            <span class="title__text"></span>
                        </div> -->

                                <ul
                                    class="command-list"
                                    :style="{ height: styleHeight + 'px' }">
                                    <!-- Item -->
                                    <li
                                        tabindex="0"
                                        class="command-item"
                                        v-for="(i, j) in filteredIndices"
                                        :key="j"
                                        :class="{
                                            selected:
                                                selectedId === bookmarks[i].id,
                                        }"
                                        @click="
                                            sendMessage(
                                                bookmarks[i].url as string,
                                            )
                                        ">
                                        <div class="command-item__content">
                                            <img
                                                class="command-item__icon"
                                                :src="`https://www.google.com/s2/favicons?domain=${getDomain(bookmarks[i].url)}&sz=32`"
                                                @error="
                                                    (
                                                        $event.target as HTMLImageElement
                                                    ).style.display = 'none'
                                                " />

                                            <span class="command-item__title">
                                                {{ bookmarks[i].title }}
                                            </span>

                                            <span class="command-item__domain">
                                                {{
                                                    getDomain(bookmarks[i].url)
                                                }}
                                            </span>
                                        </div>
                                    </li>

                                    <!-- Structure -->
                                    <!-- <li class="command-item">
                                <div class="command-item__icon"></div>
                                <div class="command-item__content">
                                    <div class="command-item__title"></div>
                                    <div class="command-item__description"></div>
                                </div>
                                <div class="command-item__shortcut"></div>
                                <div class="command-item__date">Feb 29</div>
                            </li> -->
                                </ul>
                            </div>
                        </div>

                        <div
                            v-else
                            class="command-palette__results command-palette__results--empty">
                            <div class="command-palette__empty">
                                <BookmarkIcon />
                                <p class="command-palette__empty-title">
                                    No bookmarks found
                                </p>
                                <p class="command-palette__empty-description">
                                    No bookmarks match your search. Try a
                                    different keyword.
                                </p>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="command-palette__footer">
                            <div class="command-palette__count">
                                <span
                                    >{{ filteredIndices.length }} results</span
                                >
                            </div>

                            <div class="command-palette__keys">
                                <kbd>↑</kbd>
                                <kbd>↓</kbd>
                                <kbd>Ctrl + k</kbd>
                                <kbd>Ctrl + j</kbd>
                                <span>to navigate</span>
                                <kbd>↩</kbd>
                                <span>to select</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<style>
:root {
    color-scheme: dark;

    --bg: #000;
    --bg-1: #0a0a0a;
    --bg-2: #0f0f0f;
    --bg-3: #141414;
    --bg-4: #1a1a1a;
    --border: #1a1a1a;
    --border-1: #222;
    --text: #f0f0f0;
    --text-1: #888;
    --text-2: #444;
}

*,
*::before,
*::after {
    box-sizing: border-box;
    margin: 0;
    font-weight: normal;
}

body {
    transition:
        color 0.5s,
        background-color 0.5s;
    line-height: 1.6;
    font-family:
        Inter,
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        Roboto,
        Oxygen,
        Ubuntu,
        Cantarell,
        "Fira Sans",
        "Droid Sans",
        "Helvetica Neue",
        sans-serif;
    font-size: 15px;
    background: var(--bg);
    color: var(--text);
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

input {
    font: inherit;
    border: 0 solid;
    outline: none;
    appearance: none;
    color: inherit;
}

ul {
    list-style-type: none;
    padding-inline-start: 0;
}

::-webkit-scrollbar {
    width: 10px;
    height: 10px;
}

::-webkit-scrollbar-track {
    background: var(--bg-1);
}

::-webkit-scrollbar-thumb {
    background: var(--bg-3);
    border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
    background: var(--bg-4);
}

.app-extension__backdrop,
.app-extension__content {
    position: fixed;
    inset: 0;
}

.app-extension__backdrop {
    background-color: #00000080;
}

/* content กว้างเต็มจอ ขยับด้วย padding */
.app-extension__content {
    width: 100dvw;
    padding: 5rem;
    overflow-y: auto;
}

.command-palette {
    background: var(--bg);
    max-width: 36rem;
    margin-inline: auto;
    border-radius: 0.75rem;
    outline: 1px solid var(--border);
    outline-offset: -1px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
}

.command-palette__input {
    border-bottom: 1px solid var(--border);

    .command-palette__search {
        height: 3rem;
        padding-inline: 1rem;
        width: 100%;
        background: transparent;
    }
}

.command-list {
    margin-inline: -1rem; /* อิงจาก padding result เพื่อ shift */

    .command-item {
        padding-inline: 1rem; /* คืนค่า padding จากที่อิง */
        padding-block: 0.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
        gap: 0.375rem;
        cursor: pointer;

        &:focus-visible {
            background-color: var(--bg-3);
            outline: none;
        }

        &.selected,
        &:hover {
            background-color: var(--bg-4);
        }
    }

    .command-item__content {
        display: flex;
        gap: 0.5rem;
        align-items: center;
        min-width: 0; /* ปกกันไม่ให้ text ล้นเกิน */

        .command-item__icon {
            object-fit: contain;
            border-radius: 0.25rem;
            width: 20px;
            height: 20px;
        }

        .command-item__title {
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
        }

        .command-item__domain {
            color: var(--text);
            font-size: 0.8rem;
        }
    }
}

.command-palette__results {
    max-height: 20rem; /* 20 บรรทัด */
    padding: 1rem;
    padding-bottom: 0.5rem;
    /* padding เวลา scroll ให้ element อยู่ใน viewport ไม่ชิดขอบเกินไป  */
    scroll-padding-block: 2.5rem;
    scroll-padding-bottom: 0.5rem;
    overflow-y: auto;
}

.command-palette__results--empty {
    padding: 3.5rem;
    text-align: center;

    svg {
        width: 1.5rem;
        height: 1.5rem;
        margin-inline: auto;
    }

    .command-palette__empty-title {
        margin-top: 1rem;
        font-weight: 600;
    }

    .command-palette__empty-description {
        margin-top: 0.5rem;
        color: var(--text-1);
    }
}

.command-palette__footer {
    padding-inline: 1rem;
    padding-block: 0.625rem;
    background: var(--bg-1);
    border-top: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
}

.command-palette__keys {
    kbd {
        margin-inline: 0.25rem;
        padding-inline: 0.25rem;
        padding-block: 0.125rem;
        font-weight: 600;
        border: 1px solid var(--border-1);
        border-radius: 0.25rem;
        background-color: var(--bg-4);
    }
}

/* animation */
.app-extension__backdrop {
    transition-property: opacity;
}
.app-extension__command {
    transition-property: all;
}
/* entire doing phase */
.app-enter-active {
    .app-extension__backdrop,
    .app-extension__command {
        transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
        transition-duration: 0.3s;
    }
}
.app-leave-active {
    .app-extension__backdrop,
    .app-extension__command {
        transition-timing-function: cubic-bezier(0.4, 0, 1, 1);
        transition-duration: 0.2s;
    }
}
/* state */
.app-enter-from,
.app-leave-to {
    .app-extension__backdrop,
    .app-extension__command {
        opacity: 0;
    }

    .app-extension__command {
        transform: scale(95%, 95%);
    }
}

.app-extension {
    z-index: 999999;

    .app-extension__content {
        z-index: 99999;
    }

    .app-extension__backdrop {
        z-index: 99998;
    }
}
</style>
