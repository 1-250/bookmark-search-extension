<script lang="ts" setup>
import { useBookmarks } from "./composables/bookmarks";
import BookmarkIcon from "./components/BookmarkIcon.vue";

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

function messageListener(message: any) {
    if (message.type === "open-bookmark") {
        isOpen.value = true;
    }
}

onMounted(async () => {
    await loadBookmarks();
    browser.runtime.onMessage.addListener(messageListener);
});

onUnmounted(() => {
    browser.runtime.onMessage.removeListener(messageListener);
});

function onKeydown(event: KeyboardEvent) {
    const key = event.key;
    if (key === "ArrowUp" || (event.ctrlKey && key === "k")) {
        event.preventDefault();
        moveUp();
        return;
    }

    if (key === "ArrowDown" || (event.ctrlKey && key === "j")) {
        event.preventDefault();
        moveDown();
        return;
    }
}

function getDomain(url: string = "") {
    try {
        return new URL(url).hostname;
    } catch {
        return "";
    }
}

const rowHeight = 36;
const styleHeight = computed(() => filteredIndices.value.length * rowHeight);
const resultsRef = ref<HTMLElement | null>(null);

watch(selectedIndex, () => {
    resultsRef.value?.scrollTo({
        top: selectedIndex.value * rowHeight,
        behavior: "smooth",
    });
});
</script>

<template>
    <!-- ไว้ capture keyboard แยกจาก document -->
    <div class="app-extension">
        <div class="app-extension__backdrop"></div>

        <!-- Content -->
        <div class="app-extension__content">
            <div class="command-palette">
                <!-- Search -->
                <div class="command-pallette__input">
                    <input
                        v-model="searchQuery"
                        type="text"
                        placeholder="Type a search"
                        spellcheck="true"
                        class="command-pallette__search"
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
                                    selected: selectedId === bookmarks[i].id,
                                }">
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
                                        {{ getDomain(bookmarks[i].url) }}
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
                                <div class="command-item__date">Feb 26</div>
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
                            No bookmarks match your search. Try a different
                            keyword.
                        </p>
                    </div>
                </div>

                <!-- Footer -->
                <div class="command-palette__footer">
                    <div class="command-palette__count">
                        <span>{{ filteredIndices.length }} results</span>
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
</template>

<style>
:root {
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

    --transition-function: cubic-bezier(0.4, 0, 0.2, 1);
}

*,
*::before,
*::after {
    box-sizing: border-box;
    margin: 0;
    font-weight: normal;
}

/* remove after dev, change it to wrapper */
body {
    color-scheme: dark;
    background: #333;
    color: #fff;
}

input {
    font: inherit;
    border: 0 solid;
    outline: none;
    appearance: none;
}

ul {
    list-style-type: none;
    padding-inline-start: 0;
}

.app-extension__backdrop,
.app-extension__content {
    position: fixed;
    inset: 0;
}

/* content กว้างเต็มจอ ขยับด้วย padding */
.app-extension__content {
    width: 100vw;
    padding: 5rem;
    overflow-y: auto;
}

.command-palette {
    background: var(--bg);
    max-width: 36rem;

    margin-inline: auto;

    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    border-radius: 0.75rem;
    outline: 1px solid var(--border);
    outline-offset: -1px;
    overflow: hidden;
}

.command-pallette__input {
    border-bottom: 1px solid var(--border);

    .command-pallette__search {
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
</style>
