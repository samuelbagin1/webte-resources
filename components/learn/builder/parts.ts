"use client"

import { createParts } from "@ui-sdk/react/primitive"

import { builderCanvas } from "./primitive"

export const Canvas = createParts(builderCanvas, {
  root: "div",
  list: "ul",
  handle: "button",
  source: "button",
})
