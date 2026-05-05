<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page">
      <SectionHead
        label="skills"
        title="The stack behind the thinking."
        lede="The tools I use to build, and the ones I’m learning or want to learn. Not an exhaustive list, but a snapshot of my current focus."
      />
      <div class="section-body">
        <div class="rise d-4">
          <div v-for="g in SKILLS" :key="g.head" class="skill-group">
            <div class="skill-group__head">{{ g.head }}</div>
            <div class="skill-list">
              <div v-for="s in g.items" :key="s.name" class="skill">
                <div class="skill__name">
                  {{ s.name }}
                  <span :class="['tier', 't-' + s.tier]">{{ s.tier }}</span>
                </div>
                <div class="skill__note">{{ s.note }}</div>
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
import { SKILLS } from '@/data'
</script>
