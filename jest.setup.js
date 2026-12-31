// The phone's storage, kept in memory. It outlives jest.resetModules(), like a restart of the app.
const mockStorage = (globalThis.mockStorage ??= new Map());

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (key) => mockStorage.get(key) ?? null,
    setItemSync: (key, value) => mockStorage.set(key, value),
    removeItemSync: (key) => mockStorage.delete(key),
  },
}));

jest.mock('expo-secure-store', () => {
  const stored = (globalThis.mockSecureStorage ??= new Map());
  return {
    getItem: (key) => stored.get(key) ?? null,
    setItemAsync: async (key, value) => void stored.set(key, value),
    deleteItemAsync: async (key) => void stored.delete(key),
  };
});
