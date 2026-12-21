import type { Reply, Request } from "../../protocol"
import { applyAndReport } from "../snapshot"

/** Vymení `<style id="lesson">` bez resetu DOM a (ak je `watch`) vráti iba zmenené hodnoty. */
export async function handlePatchCss(
  msg: Extract<Request, { type: "patch-css" }>,
  send: (r: Reply) => void
) {
  const style = document.getElementById("lesson")
  if (!style) throw new Error('Chýba <style id="lesson"> (najprv render)')
  await applyAndReport(
    msg.id,
    msg.watch,
    () => {
      style.textContent = msg.css
    },
    send
  )
}
