<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let inputElement: HTMLInputElement;

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        dispatch('imageuploaded', { dataUrl, imageData });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }
</script>

<div>
  <label for="image-upload">Upload Image (PNG/JPEG)</label>
  <input
    type="file"
    id="image-upload"
    accept="image/png, image/jpeg"
    bind:this={inputElement}
    on:change={handleFileSelect}
  />
</div>