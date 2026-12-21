import type { Predict } from "@/lib/scenario/types"

/** Predpoveď pre `Predict`; `resolved` sa v katalógu ukáže zvlášť. */
export const predictFixture: Predict = {
  question: "Čo urobí `border-collapse: collapse` s dvojitými okrajmi?",
  options: ["Zlúčia sa do jednej čiary", "Zdvojnásobia sa", "Zmiznú"],
  answer: 0,
}

/** Stavy `Predict`: čaká na odpoveď a už odhalený. */
export const predictFixtures: { name: string; resolved: boolean }[] = [
  { name: "Čaká na odpoveď", resolved: false },
  { name: "Odhalené", resolved: true },
]
