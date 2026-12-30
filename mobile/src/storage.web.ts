export const load = async (key: string) => localStorage.getItem(key);
export const save = async (key: string, value: string) => localStorage.setItem(key, value);
