import { ChangeLog } from "@/components/learn/change-log"
import { CodePanel } from "@/components/learn/code-panel/code-panel"
import { Explain } from "@/components/learn/explain"
import { NthRuler } from "@/components/learn/nth/nth-ruler"
import { Quiz } from "@/components/learn/quiz"
import {
  changeLogFixtures,
  codePanelSteps,
  codePanelTabs,
  explainFixtures,
  nthRulerFixtures,
  predictFixture,
  predictFixtures,
  quizQuestions,
} from "@/tests/fixtures/visualizers"

import { CatalogSection, CatalogState } from "./catalog-section"
import { PredictDemo } from "./predict-demo"

/** Sekcia katalógu: ChangeLog. */
export function ChangeLogSection() {
  return (
    <CatalogSection
      id="change-log"
      name="ChangeLog"
      purpose="Ukáže, ktoré vlastnosti sa v kroku zmenili, ako zoznam „pred → po“."
      source="components/learn/change-log.tsx"
    >
      {changeLogFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={f.props}>
          <ChangeLog {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: NthRuler. */
export function NthRulerSection() {
  return (
    <CatalogSection
      id="nth-ruler"
      name="NthRuler"
      purpose="Ukáže poradie súrodencov a ktoré z nich vyberie vzorec an+b."
      source="components/learn/nth/nth-ruler.tsx"
    >
      {nthRulerFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={f.props}>
          <NthRuler {...f.props} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: Explain. */
export function ExplainSection() {
  return (
    <CatalogSection
      id="explain"
      name="Explain"
      purpose="Vysvetlí krok jednou-dvoma vetami s tučným písmom a inline kódom."
      source="components/learn/explain.tsx"
    >
      {explainFixtures.map((f) => (
        <CatalogState key={f.name} title={f.name} props={{ text: f.text }}>
          <Explain text={f.text} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: Predict. */
export function PredictSection() {
  return (
    <CatalogSection
      id="predict"
      name="Predict"
      purpose="Samostatná otázka v texte lekcie s odhalením odpovede."
      source="components/learn/predict.tsx"
    >
      {predictFixtures.map((f) => (
        <CatalogState
          key={f.name}
          title={f.name}
          props={{ predict: predictFixture, resolved: f.resolved }}
        >
          <PredictDemo predict={predictFixture} resolved={f.resolved} />
        </CatalogState>
      ))}
    </CatalogSection>
  )
}

/** Sekcia katalógu: Quiz. */
export function QuizSection() {
  return (
    <CatalogSection
      id="quiz"
      name="Quiz"
      purpose="Overí porozumenie otázkami s okamžitou spätnou väzbou a skóre."
      source="components/learn/quiz.tsx"
    >
      <CatalogState
        title="Dve otázky"
        props={{ id: "katalog", questions: quizQuestions }}
      >
        <Quiz id="katalog" questions={quizQuestions} />
      </CatalogState>
    </CatalogSection>
  )
}

/** Sekcia katalógu: CodePanel. */
export function CodePanelSection() {
  return (
    <CatalogSection
      id="code-panel"
      name="CodePanel"
      purpose="Ukáže kód scény; podľa kroku označí nové, zmenené, stlmené a zvýraznené riadky."
      source="components/learn/code-panel/code-panel.tsx"
    >
      {codePanelSteps.map((s) => {
        const props = { tabs: codePanelTabs, step: s.step, label: s.name }
        return (
          <CatalogState key={s.name} title={s.name} props={props}>
            <CodePanel {...props} />
          </CatalogState>
        )
      })}
    </CatalogSection>
  )
}
