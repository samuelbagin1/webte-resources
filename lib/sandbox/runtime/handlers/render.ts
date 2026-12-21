import type { Reply, Request } from "../../protocol"

/** Úplný reset dokumentu: nahradí obsah `<body>` a štýl `<style id="lesson">`. */
export function handleRender(
  msg: Extract<Request, { type: "render" }>,
  send: (r: Reply) => void
) {
  let style = document.getElementById("lesson") as HTMLStyleElement | null
  if (!style) {
    style = document.createElement("style")
    style.id = "lesson"
    document.head.appendChild(style)
  }
  style.textContent = msg.css
  document.body.innerHTML = msg.html
  if (msg.js) {
    const script = document.createElement("script")
    // Lokálne deklarácie ostanú v ukážke aj pri opakovanom renderi.
    script.textContent = `(() => {\n${msg.js}\n})();`
    document.head.appendChild(script)
    script.remove()
  }
  send({ type: "result", id: msg.id })
}
