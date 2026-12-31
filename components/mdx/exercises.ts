/**
 * Kvízy a predpovede ostávajú v súboroch lekcií, ale web ich nevykreslí
 * (ADR 0051). Bežia iba na serveri, preto otázky nie sú ani v HTML stránky.
 */
const hidden = () => null

/** Značky cvičení, ktoré lekcia smie použiť a čitateľ ich nevidí. */
export const exercises = {
  Quiz: hidden,
  OrderQuiz: hidden,
  PredictCard: hidden,
}
