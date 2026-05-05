import { ref } from 'vue'

const STORAGE_KEY = 'porto_completed'
const REVEAL_MS = 2400

const completed = ref(localStorage.getItem(STORAGE_KEY) === '1')

if (completed.value) {
  document.body.classList.add('completed')
}

export function useCompleted() {
  function markCompleted() {
    if (completed.value) return

    document.body.classList.add('revealing')
    document.body.classList.add('completed')
    completed.value = true
    localStorage.setItem(STORAGE_KEY, '1')

    setTimeout(() => document.body.classList.remove('revealing'), REVEAL_MS + 200)
  }

  return { completed, markCompleted, REVEAL_MS }
}
