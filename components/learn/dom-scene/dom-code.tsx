import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { useIsMobile } from "@/hooks/use-mobile"

import { CodePanel, type CodePanelProps, type CodePanelTab } from "../code-panel/code-panel"

const NAME = { html: "HTML", js: "JavaScript" } as Record<CodePanelTab["id"], string>

/**
 * Kód DOM scény: HTML a JavaScript vedľa seba s ťahateľným deličom. Na mobile a
 * pri jedinom zdroji (parser) je to jeden panel, dva zdroje sú v záložkách,
 * prvý je JavaScript.
 */
export function DomCode({ tabs, label, ...props }: CodePanelProps) {
  const mobile = useIsMobile()
  const [left, right] = tabs
  if (!right) return <CodePanel tabs={tabs} label={label} {...props} />
  // Kroky pribúdajú v JavaScripte, preto je na mobile prvou záložkou.
  if (mobile) return <CodePanel tabs={[right, left]} label={label} {...props} />
  const panel = (tab: CodePanelTab) => <CodePanel tabs={[tab]} label={`${label} · ${NAME[tab.id]}`} {...props} />
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      autoSaveId="dom-code"
      // Stĺpce sú úzke a HTML bez bielych znakov má jediný riadok, preto sa riadky zalamujú.
      className="[&_[data-code]]:wrap-anywhere [&_[data-line]]:whitespace-pre-wrap"
    >
      <ResizablePanel id="html" defaultSize={45} minSize={20}>{panel(left)}</ResizablePanel>
      <ResizableHandle withHandle aria-label="Zmeniť šírku HTML a JavaScriptu" />
      <ResizablePanel id="js" defaultSize={55} minSize={20}>{panel(right)}</ResizablePanel>
    </ResizablePanelGroup>
  )
}
