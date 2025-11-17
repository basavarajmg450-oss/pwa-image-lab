<script lang="ts">
  import { onMount } from 'svelte';

  export let title: string;
  export let imageData: ImageData | null;

  let canvas: HTMLCanvasElement;

  $: if (canvas && imageData) {
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.putImageData(imageData, 0, 0);
    }
  }
</script>

<div class="canvas-container">
  <h3>{title}</h3>
  <canvas bind:this={canvas}></canvas>
  {#if !imageData}
    <p>No image data</p>
  {/if}
</div>

<style>
  .canvas-container {
    border: 1px solid #555;
    padding: 1rem;
  }
  canvas {
    max-width: 100%;
    height: auto;
  }
</style>
