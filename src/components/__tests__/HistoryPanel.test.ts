import '@testing-library/jest-dom';
import { render } from '@testing-library/svelte';
import HistoryPanel from '../HistoryPanel.svelte';
import { tick } from 'svelte';
import { db } from '$lib/db';

// Mock the liveQuery
jest.mock('dexie', () => ({
  ...jest.requireActual('dexie'),
  liveQuery: (querier) => {
    const { readable } = require('svelte/store');
    return readable([], (set) => {
      querier().then(set);
      return () => {};
    });
  },
}));

describe('HistoryPanel.svelte', () => {
  it('renders correctly with no history', async () => {
    const { container } = render(HistoryPanel);
    await tick();
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders correctly with history items', async () => {
    // Mock the DB response for this test
    const imageData = new ImageData(new Uint8ClampedArray([0,0,0,255]), 1, 1);
    (db.history.orderBy('timestamp').reverse().toArray as jest.Mock) = jest.fn().mockResolvedValue([
      { id: 1, timestamp: new Date(), filter: 'grayscale', imageData, originalDataUrl: '' },
      { id: 2, timestamp: new Date(), filter: 'box_blur', imageData, originalDataUrl: '' },
    ]);

    const { container } = render(HistoryPanel);
    await tick(); // Wait for svelte lifecycle and promises
    await tick();

    expect(container.firstChild).toMatchSnapshot();
  });
});