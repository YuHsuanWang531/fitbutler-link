/**
 * Mock data comes back instantly, so loading states would never show. Everything that "loads" waits this long
 * first; drop it (and the MockLoader wrappers) once the real API is wired up.
 */
export const MOCK_DELAY_MS = 600

export function mockDelay(ms = MOCK_DELAY_MS) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}
