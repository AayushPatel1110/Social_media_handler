// Fast in-memory state store for offline development when local MongoDB is not running

interface MemoryStoreState {
  accounts: Map<string, any>
  posts: Map<string, any>
  strategies: Map<string, any>
  insights: Map<string, any>
  settings: Map<string, any>
}

export const memoryStore: MemoryStoreState = {
  accounts: new Map(),
  posts: new Map(),
  strategies: new Map(),
  insights: new Map(),
  settings: new Map(),
}
