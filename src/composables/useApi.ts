const VISITOR_ID = crypto.randomUUID()

export function useApi() {
  async function submitAnswer(question: string, answer: string) {
    try {
      await fetch('/api/answer.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer, visitorId: VISITOR_ID }),
      })
    } catch {
      // Silently fail — the game continues regardless
    }
  }

  return { submitAnswer }
}
