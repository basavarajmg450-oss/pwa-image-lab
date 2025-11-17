import { openDB, type DBSchema } from 'idb';
import { writable, type Readable } from 'svelte/store';

export interface HistoryEntry {
    id?: number;
    timestamp: Date;
    filter: string;
    imageData: ImageData;
    originalDataUrl: string;
}

interface MyDB extends DBSchema {
    history: {
        key: number;
        value: HistoryEntry;
        indexes: { 'timestamp': Date };
    };
}

class DexieDB {
    private db;
    private historyWritable = writable<HistoryEntry[]>([]);
    public historyStore: Readable<HistoryEntry[]> = this.historyWritable;
    constructor() {
        this.db = openDB<MyDB>('ImageLabDB', 1, {
            upgrade(db) {
                const store = db.createObjectStore('history', {
                    keyPath: 'id',
                    autoIncrement: true,
                });
                store.createIndex('timestamp', 'timestamp');
            },
        });
        // Load initial data
        this.refresh();
    }

    async add(entry: Omit<HistoryEntry, 'id'>) {
        const id = await (await this.db).add('history', entry as HistoryEntry);
        await this.refresh();
        return id;
    }

    async getAll() {
        return (await this.db).getAllFromIndex('history', 'timestamp');
    }

    async clear() {
        const result = await (await this.db).clear('history');
        await this.refresh();
        return result;
    }

    async delete(id: number) {
        const result = await (await this.db).delete('history', id);
        await this.refresh();
        return result;
    }

    async refresh() {
        const items = await this.getAll();
        // newest first
        this.historyWritable.set(items.reverse());
    }

    get history() {
        const getStore = async () => (await this.db).transaction('history').store;
        return {
            orderBy: (index: keyof HistoryEntry) => ({
                reverse: () => ({
                    toArray: async () => (await this.db).getAllFromIndex('history', 'timestamp').then(items => items.reverse())
                })
            }),
            clear: async () => (await getStore()).clear(),
        }
    }
}


export const db = new DexieDB();
export const historyStore = db.historyStore;