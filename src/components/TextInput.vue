<template>
  <Transition name="input-fade">
    <div v-if="visible" class="input-wrap">
      <div class="input-row">
        <input
          ref="inputEl"
          v-model="value"
          class="terminal-input"
          type="text"
          :placeholder="placeholder"
          maxlength="200"
          @keydown.enter="onSubmit"
          @keydown.esc="onSkip"
        />
      </div>
      <div class="input-hint">return to send · esc to skip</div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'

const props = defineProps<{
  visible: boolean
  prompt: string
  placeholder?: string
}>()

const emit = defineEmits<{
  submit: [value: string]
  skip: []
}>()

const value = ref('')
const inputEl = ref<HTMLInputElement | null>(null)

watch(() => props.visible, async (v) => {
  if (v) {
    await nextTick()
    inputEl.value?.focus()
  }
})

function onSubmit() {
  const v = value.value.trim()
  if (!v) return
  emit('submit', v)
  value.value = ''
}

function onSkip() {
  value.value = ''
  emit('skip')
}
</script>

<style scoped>
.input-wrap {
  margin-top: 1rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--border);
}

.input-row {
  display: flex;
  align-items: center;
}

.terminal-input {
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border);
  color: var(--amber);
  font-family: var(--font);
  font-size: 0.88rem;
  outline: none;
  width: 100%;
  padding: 0.3rem 0;
  caret-color: var(--amber);
  transition: border-color 0.2s;
}

.terminal-input::placeholder {
  color: var(--text-dim);
  font-style: italic;
}

.terminal-input:focus {
  border-bottom-color: var(--amber);
}

.input-hint {
  margin-top: 0.5rem;
  font-size: 0.65rem;
  color: var(--text-dim);
  letter-spacing: 0.06em;
}

.input-fade-enter-active {
  transition: opacity 0.25s ease;
}
.input-fade-enter-from {
  opacity: 0;
}
</style>
