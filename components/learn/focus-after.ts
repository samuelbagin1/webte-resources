/**
 * Po kliknutí na tlačidlo, ktoré zmizne, presunie fokus na náhradný prvok,
 * aby neskončil na `body`. Cieľ sa hľadá až po vykreslení.
 */
export function focusAfterRender(target: () => HTMLElement | null | undefined): void {
  requestAnimationFrame(() => target()?.focus({ preventScroll: true }))
}
