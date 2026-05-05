<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page">
      <SectionHead
        label="experience"
        title="Where I've been, and what I've learned."
        lede="A brief history of my work, the companies I’ve been lucky to learn from."
      />
      <div class="section-body">
        <div class="tl rise d-4">
          <div v-for="(row, i) in EXPERIENCE" :key="i" class="tl-row">
            <div class="tl-row__dates">{{ row.dates }}</div>
            <div>
              <div class="tl-row__role">{{ row.role }}</div>
              <div class="tl-row__co">{{ row.company }}</div>
              <p class="tl-row__desc">{{ row.desc }}</p>
              <div class="tl-row__chips">
                <span v-for="c in row.chips" :key="c" class="chip">{{ c }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import { EXPERIENCE } from '@/data'
</script>
