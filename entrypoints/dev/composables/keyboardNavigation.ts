import { useNavigationStore } from "../stores/navigation";

export function useKeyboardNavigation() {
    const { moveUp, moveDown } = useNavigationStore();

    const onKeydown = (event: KeyboardEvent) => {
        const element = event.target as HTMLElement;
        if (
            element.tagName === "INPUT" ||
            element.tagName === "TEXTAREA" ||
            element.isContentEditable
        ) {
            return;
        }

        const key = event.key;
        if (key === "ArrowUp" || (event.ctrlKey && key === "k")) {
            event.preventDefault();
            moveUp();
            console.log("call move up");
            return;
        }

        if (key === "ArrowDown" || (event.ctrlKey && key === "j")) {
            event.preventDefault();
            moveDown();
            console.log("call move down");
            return;
        }
    };

    onMounted(() => {
        window.addEventListener("keydown", onKeydown);
    });

    onUnmounted(() => {
        window.removeEventListener("keydown", onKeydown);
    });

    return {
        onKeydown,
    };
}
