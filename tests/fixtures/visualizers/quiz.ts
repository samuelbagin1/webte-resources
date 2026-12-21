import type { QuizQuestion } from "@/components/learn/quiz"

/** Otázky pre `Quiz` (s vysvetlením aj bez). */
export const quizQuestions: QuizQuestion[] = [
  {
    question: "Ktoré riadky vyberie `tr:nth-child(odd)`?",
    options: ["1., 3., 5.", "2., 4., 6.", "Iba prvý"],
    answer: 0,
    explain: "`odd` je `2n+1`, teda 1, 3, 5…",
  },
  {
    question: "Od akého čísla sa čísluje v `:nth-child`?",
    options: ["Od 0", "Od 1"],
    answer: 1,
  },
]
