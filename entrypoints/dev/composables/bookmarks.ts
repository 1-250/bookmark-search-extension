const bookmarks = ref<Bookmark[]>([]);
const defaultIndices = ref<Uint16Array>(new Uint16Array());

export function useBookmarks() {
    const isLoading = ref(false);
    const searchQuery = ref("");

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

    const filteredIndices = computed(() => {
        let result = defaultIndices.value;
        const q = searchQuery.value.trim().toLowerCase();
        if (q) {
            let r: number[] = [];
            for (let i = 0; i < bookmarks.value.length; i++) {
                const b = bookmarks.value[i];
                const s = (b.title + " " + (b.url ?? "")).toLowerCase();
                if (s.includes(q)) {
                    r.push(i); // this case, push better then for loop
                }
            }
            result = Uint16Array.from(r);
        }

        return result;
    });

    return {
        bookmarks: readonly(bookmarks),
        searchQuery,
        filteredIndices,
        isLoading: readonly(isLoading),
        loadBookmarks,
    };
}
