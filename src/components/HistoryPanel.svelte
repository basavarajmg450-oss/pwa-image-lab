<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import { db, type HistoryEntry, historyStore } from "$lib/db";
  import HistoryItem from "./HistoryItem.svelte";

  const dispatch = createEventDispatcher();

  let historyEntries = historyStore;

  function handleLoad(event: CustomEvent<HistoryEntry>) {
    dispatch("loadhistory", event.detail);
  }

  async function clearHistory() {
    await db.clear();
  }

  async function handleDelete(event: CustomEvent<HistoryEntry>) {
    const item = event.detail;
    if (item.id != null) {
      await db.delete(item.id);
    }
  }
</script>

<div class="history-panel">
  <h2>History</h2>
  <button on:click={clearHistory}>Clear History</button>
  <div class="history-list">
    {#if $historyEntries && $historyEntries.length > 0}
      {#each $historyEntries as entry (entry.id)}
        <HistoryItem
          {entry}
          on:loadhistory={handleLoad}
          on:deletehistory={handleDelete}
        />
      {/each}
    {:else}
      <p>No items saved in history.</p>
    {/if}
  </div>
</div>

<style>
  .history-panel {
    margin-top: 2rem;
    border-top: 1px solid #555;
    padding-top: 1rem;
  }
  .history-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }
</style>
