<template>
  <div class="illustration" aria-hidden="true">
    <canvas ref="canvas" :width="W" :height="H" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import type { SceneId } from '@/types/game'

const props = defineProps<{ scene: SceneId }>()

const W = 120
const H = 60
const canvas = ref<HTMLCanvasElement | null>(null)

// Each scene gets a tiny pixel art sprite — like a room description
// in a text adventure. Think Zork meets 8-bit.
const sprites: Record<string, number[][]> = {
  // Terminal / boot
  default: [
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,0,0,0,0,0,0,1,0],
    [0,1,0,2,2,0,0,2,0,0,1,0],
    [0,1,0,0,0,0,0,0,0,0,1,0],
    [0,1,0,2,2,2,0,0,0,0,1,0],
    [0,1,0,0,0,0,0,0,0,0,1,0],
    [0,1,0,2,0,0,0,2,2,0,1,0],
    [0,1,0,0,0,0,0,0,0,3,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,4,4,4,4,4,4,0,0,0],
    [0,0,0,0,4,4,4,0,0,0,0,0],
  ],
  // Person at a desk
  about: [
    [0,0,0,0,0,2,0,0,0,0,0,0],
    [0,0,0,0,2,2,2,0,0,0,0,0],
    [0,0,0,0,0,2,0,0,0,0,0,0],
    [0,0,0,2,2,2,2,2,0,0,0,0],
    [0,0,0,0,2,0,2,0,0,0,0,0],
    [0,0,0,0,2,0,2,0,0,0,0,0],
    [0,0,1,1,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,4,4,4,4,0,0,0,0],
    [0,0,0,0,4,0,0,4,0,0,0,0],
    [0,0,0,0,4,0,0,4,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ],
  // Skill tree / nodes
  skills: [
    [0,0,0,0,2,0,0,0,0,0,0,0],
    [0,0,0,1,0,1,0,0,0,0,0,0],
    [0,0,2,0,0,0,2,0,0,0,0,0],
    [0,1,0,0,0,0,0,1,0,0,0,0],
    [0,0,3,0,0,0,3,0,0,0,0,0],
    [0,0,0,1,0,1,0,0,0,0,0,0],
    [0,0,0,0,2,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,2,0,0,0,0],
    [0,0,0,0,0,0,1,0,1,0,0,0],
    [0,0,0,0,0,0,0,2,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ],
  // Building / store
  experience: [
    [0,0,0,1,1,1,1,1,1,0,0,0],
    [0,0,1,1,2,2,2,2,1,1,0,0],
    [0,0,1,0,2,0,0,2,0,1,0,0],
    [0,0,1,0,0,0,0,0,0,1,0,0],
    [0,0,1,0,4,4,4,4,0,1,0,0],
    [0,0,1,0,4,0,0,4,0,1,0,0],
    [0,0,1,0,4,0,0,4,0,1,0,0],
    [0,0,1,1,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,3,3,3,3,3,3,3,3,3,3,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ],
  // Tools / wrench
  projects: [
    [0,0,0,0,0,1,1,0,0,0,0,0],
    [0,0,0,0,1,0,0,1,0,0,0,0],
    [0,0,0,1,0,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,2,0,0,0,0,0,0],
    [0,0,0,0,0,0,2,0,0,0,0,0],
    [0,0,0,0,0,0,0,2,0,0,0,0],
    [0,0,0,0,0,0,0,2,2,0,0,0],
    [0,0,0,0,0,0,0,0,2,2,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ],
  // Envelope
  contact: [
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,2,0,0,0,0,0,0,2,1,0],
    [0,1,0,2,0,0,0,0,2,0,1,0],
    [0,1,0,0,2,0,0,2,0,0,1,0],
    [0,1,0,0,0,2,2,0,0,0,1,0],
    [0,1,0,0,0,0,0,0,0,0,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ],
}

// Colour palette: 0=transparent, 1=green, 2=green-dim, 3=amber, 4=white/grey
const PALETTE: Record<number, string> = {
  1: '#39ff14',
  2: '#1a7a06',
  3: '#ffb300',
  4: '#4a5c42',
}

const PIXEL = 8 // px per grid cell

function draw(scene: SceneId) {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return

  const key = scene in sprites ? scene : 'default'
  const sprite = sprites[key as keyof typeof sprites]

  ctx.clearRect(0, 0, W, H)

  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const v = sprite[row][col]
      if (v === 0) continue
      ctx.fillStyle = PALETTE[v] ?? '#39ff14'
      ctx.globalAlpha = 0.85
      ctx.fillRect(col * PIXEL + 4, row * PIXEL, PIXEL - 1, PIXEL - 1)
    }
  }
}

onMounted(() => draw(props.scene))
watch(() => props.scene, (s) => draw(s))
</script>

<style scoped>
.illustration {
  display: flex;
  justify-content: center;
  opacity: 0.7;
  filter: blur(0px);
  transition: opacity 0.4s ease;
}

.illustration:hover {
  opacity: 1;
}

canvas {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>
