<script lang="ts">
  import { createEventDispatcher, onMount } from "svelte";
  import type { HistoryEntry } from "$lib/db";

  export let entry: HistoryEntry;
  const dispatch = createEventDispatcher();

  let canvas: HTMLCanvasElement;

  onMount(() => {
    if (canvas && entry.imageData) {
      canvas.width = entry.imageData.width;
      canvas.height = entry.imageData.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.putImageData(entry.imageData, 0, 0);
      }
    }
  });

  function handleClick() {
    dispatch("loadhistory", entry);
  }

  function handleDelete(event: MouseEvent) {
    event.stopPropagation();
    dispatch("deletehistory", entry);
  }
</script>

<div class="history-item" on:click={handleClick} role="button" tabindex="0">
  <canvas bind:this={canvas}></canvas>
  <div class="metadata">
    <p>{entry.filter}</p>
    <p>{entry.timestamp.toLocaleString()}</p>
    <button
      class="delete-btn"
      aria-label="Delete item"
      on:click|stopPropagation={handleDelete}>Delete</button
    >
  </div>
</div>

<style>
  .history-item {
    cursor: pointer;
    border: 1px solid #444;
    border-radius: 4px;
    overflow: hidden;
  }
  .history-item:hover {
    border-color: #777;
  }
  canvas {
    width: 100%;
    height: auto;
    display: block;
  }
  .metadata {
    padding: 0.5rem;
    font-size: 0.8rem;
  }
  .delete-btn {
    margin-top: 0.25rem;
    font-size: 0.75rem;
  }
</style>
