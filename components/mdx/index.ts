import { RenderingScene, ThreeTreesScene } from "@/components/learn/rendering/rendering-scene"
import { OrderQuiz } from "@/components/learn/order-quiz/order-quiz"
import { DomScene } from "@/components/learn/dom-scene/dom-scene"
import { PromiseCombinators } from "@/components/learn/combinators/promise-combinators"
import { FreezeDemo } from "@/components/learn/freeze/freeze-demo"
import { LeakDemo } from "@/components/learn/leak-demo/leak-demo"
import { LinkedCode } from "@/components/learn/linked-code/linked-code"
import { PromiseCard } from "@/components/learn/promise-card/promise-card"
import { RuntimeMap } from "@/components/learn/runtime-map"
import { TraceScene } from "@/components/learn/trace/trace-scene"
import { TraceSnippets } from "@/components/learn/trace/trace-snippets"
import { TagAtlas } from "@/components/learn/atlas/tag-atlas"
import { HtmlBuilder } from "@/components/learn/builder/builder"
import { ElementTree } from "@/components/learn/element-tree"
import { HtmlScene } from "@/components/learn/html-scene/html-scene"
import { PredictCard } from "@/components/learn/predict-card"
import { Cheatsheet } from "@/components/learn/cheatsheet"
import { FileTabs } from "@/components/learn/file-tabs"
import { GeneratedCss } from "@/components/learn/generated-css"
import { LinkStates } from "@/components/learn/link-states"
import { SelectorGolf } from "@/components/learn/golf/selector-golf"
import { Playground } from "@/components/learn/playground"
import { Quiz } from "@/components/learn/quiz"
import { RuleAnatomy } from "@/components/learn/rule-anatomy"
import { NthPlayground } from "@/components/learn/nth/nth-playground"
import { Scene } from "@/components/learn/scene"
import { SpecificityBoard } from "@/components/learn/specificity/specificity-board"
import { Timeline } from "@/components/learn/timeline"
import { SpecificityCalculator } from "@/components/learn/specificity/specificity-calculator"
import { WhichWins } from "@/components/learn/specificity/which-wins"

import { NetworkScene } from "@/components/learn/web-scene/network-scene"
import { WebLayers } from "@/components/learn/web-scene/web-layers"

import { ModelScene } from "@/components/learn/model/model-scene"
import { ModelSnippets } from "@/components/learn/model/model-snippets"
import { JsonParseDemo } from "@/components/learn/request/json-parse-demo"
import { JsonXml } from "@/components/learn/request/json-xml"
import { RealRequest } from "@/components/learn/request/real-request"
import { StorageScene } from "@/components/learn/storage/storage-scene"
import { TabsDemo } from "@/components/learn/storage/tabs-demo"

import { CanvasPlayground } from "@/components/learn/canvas-scene/canvas-playground"
import { CanvasScene } from "@/components/learn/canvas-scene/canvas-scene"
import { PointsBenchmark } from "@/components/learn/points-benchmark/points-benchmark"

import { prose } from "./prose"
import { Term } from "./term"

/**
 * Komponenty dostupné v každej MDX lekcii bez importu: `Scene`, `Quiz`,
 * `Playground`, `Cheatsheet`, `NthPlayground`, `RuleAnatomy`, `FileTabs`,
 * `GeneratedCss`, `SelectorGolf`, `SpecificityBoard`, `SpecificityCalculator`,
 * `WhichWins`, `LinkStates`, `Timeline`, `HtmlScene`, `HtmlBuilder`, `TagAtlas`, `ElementTree`, `PredictCard`, `TraceScene`, `TraceSnippets`, `FreezeDemo`, `RuntimeMap`, `PromiseCard`, `PromiseCombinators`, `LinkedCode`, `ModelScene`, `ModelSnippets`, `RealRequest`, `JsonXml`, `JsonParseDemo`, `StorageScene`, `TabsDemo`, `LeakDemo`, `CanvasScene`, `CanvasPlayground`, `PointsBenchmark`, `Term` a štýl prózy (h2, h3, p, ul, ol, li, code, a).
 */
export const mdxComponents = {
  ...prose,
  Term,
  Scene,
  NetworkScene,
  RenderingScene,
  ThreeTreesScene,
  WebLayers,
  Playground,
  Quiz,
  OrderQuiz,
  Cheatsheet,
  NthPlayground,
  SpecificityBoard,
  RuleAnatomy,
  FileTabs,
  GeneratedCss,
  SelectorGolf,
  SpecificityCalculator,
  WhichWins,
  LinkStates,
  Timeline,
  HtmlScene,
  DomScene,
  HtmlBuilder,
  TagAtlas,
  ElementTree,
  PredictCard,
  TraceScene,
  TraceSnippets,
  FreezeDemo,
  RuntimeMap,
  PromiseCard,
  PromiseCombinators,
  LinkedCode,
  ModelScene,
  ModelSnippets,
  RealRequest,
  JsonXml,
  JsonParseDemo,
  StorageScene,
  TabsDemo,
  LeakDemo,
  CanvasScene,
  CanvasPlayground,
  PointsBenchmark,
}
