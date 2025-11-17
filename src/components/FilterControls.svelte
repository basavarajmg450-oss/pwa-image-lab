<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let selectedFilter: string;
  export let blurRadius: number;

  const dispatch = createEventDispatcher();

  function handleChange() {
    dispatch('filterchange');
  }
</script>

<div class="controls">
  <label for="filter-select">Filter:</label>
  <select id="filter-select" bind:value={selectedFilter} on:change={handleChange}>
    <option value="grayscale">Grayscale</option>
    <option value="box_blur">Box Blur</option>
    <option value="sobel">Sobel Edge Detect</option>
  </select>

  {#if selectedFilter === 'box_blur'}
    <label for="blur-radius">Blur Radius:</label>
    <input
      type="range"
      id="blur-radius"
      min="1"
      max="20"
      bind:value={blurRadius}
      on:input={handleChange}
    />
    <span>{blurRadius}</span>
  {/if}
</div>

<style>
  .controls {
    margin: 1rem 0;
    display: flex;
    align-items: center;
    gap: 1rem;
  }
</style>