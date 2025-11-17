<script lang="ts">
  import ImageUploader from './components/ImageUploader.svelte';
  import FilterControls from './components/FilterControls.svelte';
  import CanvasPreview from './components/CanvasPreview.svelte';
  import HistoryPanel from './components/HistoryPanel.svelte';
  import { init, apply_filter } from './lib/wasm_bridge';
  import { db } from './lib/db';
  import type { HistoryEntry } from './lib/db';

  let originalImage: { dataUrl: string; imageData: ImageData } | null = null;
  let processedImageData: ImageData | null = null;
  let selectedFilter: string = 'grayscale';
  let blurRadius: number = 1;
  let isLoading = true;
  let error: string | null = null;

  init().then(() => {
    isLoading = false;
  }).catch(err => {
    error = `Failed to load WASM module: ${err}`;
    isLoading = false;
  });

  function handleImageUpload(event: CustomEvent<{ dataUrl: string; imageData: ImageData }>) {
    originalImage = event.detail;
    processedImageData = null; // Clear previous result
    applySelectedFilter();
  }

  async function applySelectedFilter() {
    if (!originalImage) return;
    isLoading = true;
    error = null;
    try {
      const { imageData } = originalImage;
      const output_data = await apply_filter(
        selectedFilter,
        new Uint8ClampedArray(imageData.data.buffer),
        imageData.width,
        imageData.height,
        blurRadius
      );
      processedImageData = new ImageData(output_data, imageData.width, imageData.height);
    } catch (err) {
      error = `Failed to apply filter: ${err}`;
    } finally {
      isLoading = false;
    }
  }

  async function saveToHistory() {
    if (!processedImageData || !originalImage) return;
    const entry: Omit<HistoryEntry, 'id'> = {
      timestamp: new Date(),
      filter: selectedFilter,
      imageData: processedImageData,
      originalDataUrl: originalImage.dataUrl,
    };
    await db.add(entry);
    // The history panel will update automatically via its subscription
  }
  
  function loadFromHistory(event: CustomEvent<HistoryEntry>) {
      const entry = event.detail;
      originalImage = {
          dataUrl: entry.originalDataUrl,
          imageData: new ImageData(
              new Uint8ClampedArray(entry.imageData.data),
              entry.imageData.width,
              entry.imageData.height
          ),
      };
      processedImageData = entry.imageData;
      selectedFilter = entry.filter;
  }

</script>

<main>
  <h1>Svelte WASM PWA Image Lab</h1>
  {#if error}
    <p class="error">{error}</p>
  {/if}
  {#if isLoading}
    <p>Loading WASM module...</p>
  {/if}

  <ImageUploader on:imageuploaded={handleImageUpload} />

  {#if originalImage}
    <div class="previews">
      <CanvasPreview title="Original" imageData={originalImage.imageData} />
      <CanvasPreview title="Processed" imageData={processedImageData} />
    </div>

    <FilterControls bind:selectedFilter bind:blurRadius on:filterchange={applySelectedFilter} />
    
    <button on:click={saveToHistory} disabled={!processedImageData}>Save to History</button>
  {/if}

  <HistoryPanel on:loadhistory={loadFromHistory} />
</main>

<style>
  main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem;
  }
  .previews {
    display: flex;
    gap: 1rem;
    margin: 1rem 0;
  }
  .error {
    color: red;
  }
</style>