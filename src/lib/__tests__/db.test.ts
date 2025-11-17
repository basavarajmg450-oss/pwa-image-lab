import 'fake-indexeddb/auto';
import { db, type HistoryEntry } from '../db';

describe('IndexedDB wrapper', () => {
  beforeEach(async () => {
    await db.clear();
  });

  it('should add and retrieve an item', async () => {
    const imageData = new ImageData(new Uint8ClampedArray([255, 0, 0, 255]), 1, 1);
    const entry: Omit<HistoryEntry, 'id'> = {
      timestamp: new Date(),
      filter: 'test',
      imageData,
      originalDataUrl: 'test-url',
    };

    const id = await db.add(entry);
    expect(id).toBe(1);

    const items = await db.getAll();
    expect(items).toHaveLength(1);
    expect(items[0].filter).toBe('test');
  });

  it('should clear all items', async () => {
    const imageData = new ImageData(new Uint8ClampedArray([255, 0, 0, 255]), 1, 1);
    await db.add({ timestamp: new Date(), filter: 'test1', imageData, originalDataUrl: 'test-url' });
    await db.add({ timestamp: new Date(), filter: 'test2', imageData, originalDataUrl: 'test-url' });

    let items = await db.getAll();
    expect(items).toHaveLength(2);

    await db.clear();
    items = await db.getAll();
    expect(items).toHaveLength(0);
  });
});