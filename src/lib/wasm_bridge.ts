import type { apply_filter as applyFilter } from 'image-processor';
import initWasm, { apply_filter as wasm_apply_filter } from 'image-processor';

let wasmApi: { apply_filter: typeof applyFilter } | null = null;

export async function init() {
  await initWasm();
  wasmApi = {
    apply_filter: wasm_apply_filter,
  };
}

export async function apply_filter(
  filterName: string,
  data: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number
): Promise<Uint8ClampedArray> {
  if (!wasmApi) {
    throw new Error('WASM module not initialized');
  }
  const result = wasmApi.apply_filter(filterName, data, width, height, radius);
  return new Uint8ClampedArray(result);
}
