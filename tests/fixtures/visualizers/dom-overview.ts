import { domOverview } from "@/lib/scenario/dom-overview"

/** Malý dokument so všetkými druhmi uzlov grafu. */
export const domOverviewFixture = domOverview(`<html lang="sk">
  <body>
    <!-- menu -->
    <ul>
      <li>Domov</li>
      <li>Kontakt</li>
    </ul>
  </body>
</html>`)
