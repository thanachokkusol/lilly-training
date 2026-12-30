/** A short tick under the finger where the phone supports it (Android; iPhone browsers ignore it). */
export function tapFeedback(pattern: number | number[] = 12) {
  try { navigator.vibrate?.(pattern); } catch { /* Feedback is optional. */ }
}
