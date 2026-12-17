export const parseJson = <T = Record<string, unknown>>(body: string): T | null => {
    try {
        return JSON.parse(body) as T;
    } catch {
        return null;
    }
};
