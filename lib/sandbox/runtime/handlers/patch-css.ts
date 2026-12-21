import type { Reply, Request } from "../../protocol"
import { applyAndReport, applyAttrs } from "../snapshot"

/** Vymení `<style id="lesson">` bez resetu DOM a (ak je `watch`) vráti iba zmenené hodnoty. */
export async function handlePatchCss(
  msg: Extract<Request, { type: "patch-css" }>,
  send: (r: Reply) => void
) {
  const style = document.getElementById("lesson")
  if (!style) throw new Error('Chýba <style id="lesson"> (najprv render)')
  const set = (css: string, attrs = msg.attrs) => {
    style.textContent = css
    applyAttrs(attrs)
  }
  const { from } = msg
  await applyAndReport(
    msg.id,
    msg.watch,
    {
      apply: () => set(msg.css),
      from:
        from === undefined ? undefined : () => set(from, msg.fromAttrs),
    },
    send
  )
}
