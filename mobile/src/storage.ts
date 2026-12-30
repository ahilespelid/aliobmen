import * as SecureStore from 'expo-secure-store';

// Метка гостя открывает все его заявки, поэтому она лежит в защищённом хранилище телефона.
export const load = (key: string) => SecureStore.getItemAsync(key).catch(() => null);
export const save = (key: string, value: string) => SecureStore.setItemAsync(key, value);
