const bookmarks = ref<Bookmark[]>([]);
const defaultIndices = ref<Uint16Array>(new Uint16Array());
const searchQuery = ref("");
const selectedIndex = ref(-1);
const selectedId = ref<string | null>(null);

const filteredIndices = computed(() => {
    selectedIndex.value = -1;
    selectedId.value = null;

    const q = searchQuery.value.trim().toLowerCase();
    if (!q) return defaultIndices.value;

    let r: number[] = [];
    for (let i = 0; i < defaultIndices.value.length; i++) {
        const b = bookmarks.value[i];
        const s = (b.title + " " + (b.url ?? "")).toLowerCase();
        if (s.includes(q)) {
            r.push(i); // this case, push better then for loop
        }
    }
    return Uint16Array.from(r);
});

export function useBookmarks() {
    const isLoading = ref(false);

    async function loadBookmarks() {
        isLoading.value = true;
        try {
            const data = await browser.runtime.sendMessage({
                type: "load-bookmarks",
            });

            bookmarks.value = data;

            defaultIndices.value = new Uint16Array(data.length);
            for (let i = 0; i < data.length; i++) defaultIndices.value[i] = i;
        } finally {
            isLoading.value = false;
        }
    }

    function setSelectedId() {
        if (selectedIndex.value < 0) {
            selectedId.value = null;
        } else {
            const index = filteredIndices.value[selectedIndex.value];
            selectedId.value = bookmarks.value[index].id;
        }
    }

    function moveUp() {
        selectedIndex.value--;
        if (selectedIndex.value < 0) {
            selectedIndex.value = filteredIndices.value.length - 1;
        }
        setSelectedId();
    }

    function moveDown() {
        selectedIndex.value++;
        if (selectedIndex.value > filteredIndices.value.length - 1) {
            selectedIndex.value = 0;
        }
        setSelectedId();
    }

    return {
        bookmarks: readonly(bookmarks),
        filteredIndices,
        isLoading: readonly(isLoading),
        loadBookmarks,
        moveDown,
        moveUp,
        searchQuery,
        selectedId,
        selectedIndex,
    };
}
