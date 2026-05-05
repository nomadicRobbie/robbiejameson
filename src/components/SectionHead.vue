<template>
  <header class="section-header">
    <span class="section-label rise d-1">
      <span class="bracket">[</span>{{ label }}<span class="bracket">]</span>
    </span>
    <h1 class="section-title rise d-2">{{ title }}</h1>
    <p v-if="lede" class="section-lede rise d-3">{{ lede }}</p>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  title: string
  lede?: string
}>()
</script>
