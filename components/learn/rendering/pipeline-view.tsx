import { Badge } from "@/components/ui/badge"
import type { RenderingInspection } from "@/lib/rendering/inspection"
import type { PipelineStage } from "@/lib/scenario/rendering"

import { PipelineData } from "./pipeline-data"
import styles from "./pipeline-view.module.css"

const stages = ["dom", "cssom", "render", "layout", "paint"] as const
const titles = { dom: "DOM", cssom: "CSSOM", render: "Render tree", layout: "Layout", paint: "Paint" }
const sources = { dom: "HTML", cssom: "CSS" }

/** Props diagramu cesty od HTML k pixelom. */
export type PipelineViewProps = {
  stage: PipelineStage
  snapshot: RenderingInspection
  pending?: PipelineStage
}

function Station({ id, stage, pending, snapshot }: PipelineViewProps & { id: PipelineStage }) {
  const reached = stages.indexOf(id) <= stages.indexOf(stage)
  const current = id === (pending ?? stage)
  const source = id === "dom" || id === "cssom" ? sources[id] : undefined
  return (
    <div role="group" aria-label={titles[id]} aria-current={current ? "step" : undefined}
      className={styles.station} data-station={id} data-reached={reached}>
      <div className={styles.heading}>
        <h3>
          {source && <>{source}<span className={styles.sourceArrow}>→</span></>}
          {titles[id]}
        </h3>
        <Badge variant="outline" className={styles.badge}>{id === "render" || id === "paint" ? "model" : "z náhľadu"}</Badge>
      </div>
      {reached ? (
        <div className={styles.reading} data-arriving={current}>
          <PipelineData stage={id} snapshot={snapshot} />
        </div>
      ) : <div className={styles.empty}>Čaká na krok</div>}
    </div>
  )
}

/** Spojí dva vstupy s troma nadväzujúcimi stanicami. */
export function PipelineView(props: PipelineViewProps) {
  const { stage, pending } = props
  return (
    <section aria-label={titles[pending ?? stage]} className={styles.pipeline}>
      <p className="sr-only">HTML tvorí DOM a CSS tvorí CSSOM. Z oboch vychádza render tree. Layout určí veľkosť a paint znázorňuje vykreslenie.</p>
      <div className={styles.inputs}>
        <Station id="dom" {...props} />
        <Station id="cssom" {...props} />
      </div>
      <div className={styles.merge} aria-hidden="true" data-flow={stage === "render" && !pending}>
        <i /><i /><span /><b />
      </div>
      <div className={styles.outputs}>
        <Station id="render" {...props} />
        <div className={styles.link} aria-hidden="true" data-flow={stage === "layout"}><span /></div>
        <Station id="layout" {...props} />
        <div className={styles.link} aria-hidden="true" data-flow={stage === "paint"}><span /></div>
        <Station id="paint" {...props} />
      </div>
      <p className={styles.note}>Render tree je model podľa <code>display</code>. Paint znázorňuje výplň a text podľa vypočítaných farieb.</p>
    </section>
  )
}
