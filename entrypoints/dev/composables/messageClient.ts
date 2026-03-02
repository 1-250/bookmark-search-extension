function createMessageClient<T extends Record<string, any>>() {
    return async <K extends keyof T>(
        type: K,
        data: Exclude<T[K], null> | undefined, // เอา null ออกก่อน, ถ้า null ก็โยน undefined กลับมา
    ): Promise<any> => {
        return browser.runtime.sendMessage({ type, data });
    };
}
