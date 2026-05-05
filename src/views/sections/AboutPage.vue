<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page">
      <SectionHead
        label="about"
        title="Who I actually am."
        lede="My unfiltered opinons. The things I care about. A snapshot of my mind."
      />
      <div class="section-body">
        <div class="prose rise d-4">
          <p
            v-for="(p, i) in ABOUT.prose"
            :key="i"
            :class="{ lift: i === 0 }"
          >{{ p }}</p>
        </div>
        <dl class="facts rise d-5">
          <div v-for="f in ABOUT.facts" :key="f.k" class="fact">
            <dt>{{ f.k }}</dt>
            <dd>{{ f.v }}</dd>
          </div>
        </dl>
      </div>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import { ABOUT } from '@/data'
</script>
