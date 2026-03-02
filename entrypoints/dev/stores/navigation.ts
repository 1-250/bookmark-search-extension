const selectedId = ref<string | null>(null);
const selectedIndex = ref(0);

let indexMap: Map<string, number>;
let items: Bookmark[];

export function useNavigationStore() {
    function initNavigation(list: Bookmark[]) {
        items = list;

        const map = new Map<string, number>();
        for (let i = 0; i < list.length; i++) map.set(list[i].id, i);
        indexMap = map;

        selectedIndex.value = 0;
        selectedId.value = list[0]?.id ?? null;
    }

    function moveUp() {
        if (selectedIndex.value > 0) {
            selectedIndex.value--;
            selectedId.value = items[selectedIndex.value].id;
        }
    }

    function moveDown() {
        if (selectedIndex.value < items.length - 1) {
            selectedIndex.value++;
            selectedId.value = items[selectedIndex.value].id;
        }
    }

    return {
        selectedId,
        selectedIndex,
        initNavigation,
        moveUp,
        moveDown,
    };
}
