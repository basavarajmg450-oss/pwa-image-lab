import { init, apply_filter } from '../wasm_bridge';

// The mock is defined in jest-setup.js and is active for this test

describe('WASM Bridge', () => {
  it('should call the mocked init function', async () => {
    // We can't easily test the mock was called without more complex setup,
    // but we can ensure it doesn't throw, implying the mock is working.
    await expect(init()).resolves.not.toThrow();
  });

  it('should call the mocked apply_filter function', async () => {
    await init(); // Ensure "initialization" is complete

    const input = new Uint8ClampedArray([10, 20, 30, 255]);
    const output = await apply_filter('test', input, 1, 1, 0);

    // The mock inverts the colors
    expect(output[0]).toBe(255 - 10);
    expect(output[1]).toBe(255 - 20);
    expect(output[2]).toBe(255 - 30);
    expect(output[3]).toBe(255); // Alpha should remain
  });
});