"use client"

/**
 * Hranice lenivého načítania: každý interaktívny komponent lekcie je vlastný
 * kus JavaScriptu, ktorý sa stiahne iba na stránke, ktorá ho vykresľuje.
 * HTML zo servera ostáva celé. Nový klientsky komponent pre lekcie patrí sem;
 * priamy import do `components/mdx` by ho pridal do všetkých lekcií (ADR 0022).
 */
import dynamic from "next/dynamic"

export const HtmlBuilder = dynamic(() => import("./builder/builder").then((m) => m.HtmlBuilder))
export const TagAtlas = dynamic(() => import("./atlas/tag-atlas").then((m) => m.TagAtlas))
export const CanvasPlayground = dynamic(() => import("./canvas-scene/canvas-playground").then((m) => m.CanvasPlayground))
export const CanvasScene = dynamic(() => import("./canvas-scene/canvas-scene").then((m) => m.CanvasScene))
export const PromiseCombinators = dynamic(() => import("./combinators/promise-combinators").then((m) => m.PromiseCombinators))
export const DomOverview = dynamic(() => import("./dom-overview/dom-overview").then((m) => m.DomOverview))
export const DomScene = dynamic(() => import("./dom-scene/dom-scene").then((m) => m.DomScene))
export const FileTabs = dynamic(() => import("./file-tabs").then((m) => m.FileTabs))
export const FreezeDemo = dynamic(() => import("./freeze/freeze-demo").then((m) => m.FreezeDemo))
export const GeneratedCss = dynamic(() => import("./generated-css").then((m) => m.GeneratedCss))
export const SelectorGolf = dynamic(() => import("./golf/selector-golf").then((m) => m.SelectorGolf))
export const HtmlScene = dynamic(() => import("./html-scene/html-scene").then((m) => m.HtmlScene))
export const LeakDemo = dynamic(() => import("./leak-demo/leak-demo").then((m) => m.LeakDemo))
export const LinkStates = dynamic(() => import("./link-states").then((m) => m.LinkStates))
export const LinkedCode = dynamic(() => import("./linked-code/linked-code").then((m) => m.LinkedCode))
export const ModelPlayer = dynamic(() => import("./model/model-player").then((m) => m.ModelPlayer))
export const ModelTabs = dynamic(() => import("./model/model-tabs").then((m) => m.ModelTabs))
export const NthPlayground = dynamic(() => import("./nth/nth-playground").then((m) => m.NthPlayground))
export const OrderQuiz = dynamic(() => import("./order-quiz/order-quiz").then((m) => m.OrderQuiz))
export const Playground = dynamic(() => import("./playground").then((m) => m.Playground))
export const PointsBenchmark = dynamic(() => import("./points-benchmark/points-benchmark").then((m) => m.PointsBenchmark))
export const PredictCard = dynamic(() => import("./predict-card").then((m) => m.PredictCard))
export const PromiseCard = dynamic(() => import("./promise-card/promise-card").then((m) => m.PromiseCard))
export const Quiz = dynamic(() => import("./quiz").then((m) => m.Quiz))
export const RenderingScene = dynamic(() => import("./rendering/rendering-scene").then((m) => m.RenderingScene))
export const ThreeTreesScene = dynamic(() => import("./rendering/rendering-scene").then((m) => m.ThreeTreesScene))
export const JsonParseDemo = dynamic(() => import("./request/json-parse-demo").then((m) => m.JsonParseDemo))
export const JsonXml = dynamic(() => import("./request/json-xml").then((m) => m.JsonXml))
export const RealRequest = dynamic(() => import("./request/real-request").then((m) => m.RealRequest))
export const RuleAnatomy = dynamic(() => import("./rule-anatomy").then((m) => m.RuleAnatomy))
export const Scene = dynamic(() => import("./scene").then((m) => m.Scene))
export const SpecificityBoard = dynamic(() => import("./specificity/specificity-board").then((m) => m.SpecificityBoard))
export const SpecificityCalculator = dynamic(() => import("./specificity/specificity-calculator").then((m) => m.SpecificityCalculator))
export const WhichWins = dynamic(() => import("./specificity/which-wins").then((m) => m.WhichWins))
export const StorageScene = dynamic(() => import("./storage/storage-scene").then((m) => m.StorageScene))
export const StorageSnippets = dynamic(() => import("./storage/storage-snippets").then((m) => m.StorageSnippets))
export const TabsDemo = dynamic(() => import("./storage/tabs-demo").then((m) => m.TabsDemo))
export const TermPopover = dynamic(() => import("./term-popover").then((m) => m.TermPopover))
export const Timeline = dynamic(() => import("./timeline").then((m) => m.Timeline))
export const SnippetTabs = dynamic(() => import("./trace/snippet-tabs").then((m) => m.SnippetTabs))
export const TracePlayer = dynamic(() => import("./trace/trace-player").then((m) => m.TracePlayer))
export const NetworkScene = dynamic(() => import("./web-scene/network-scene").then((m) => m.NetworkScene))
export const WebLayers = dynamic(() => import("./web-scene/web-layers").then((m) => m.WebLayers))
