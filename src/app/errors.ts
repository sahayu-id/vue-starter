export function reportError(error: unknown, context: string): void {
  console.error(`[vue-starter] ${context}`, error)
}
