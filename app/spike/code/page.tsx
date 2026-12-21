import { CodeBlock } from "@/components/learn/code-panel/code-block"

const CSS = `.karta {
  padding: 20px;
  background: #bac5c9; /* šedomodrá */
  border-radius: 8px;
}`

const JS = `const karta = document.querySelector(".karta")
karta.addEventListener("click", () => {
  karta.classList.toggle("aktivna")
})`

/** Dočasná ukážka (spike): overuje Shiki na klientovi. Zmizne vo fáze F1. */
export default function CodeSpikePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Spike: zvýrazňovanie kódu</h1>
      <CodeBlock code={CSS} lang="css" />
      <CodeBlock code={JS} lang="javascript" />
    </main>
  )
}
