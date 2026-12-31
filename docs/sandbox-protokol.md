# Protokol sandboxu

<!-- Generované: neupravuj ručne. Zdroj je lib/sandbox/protocol.ts. -->
> Generované — neupravuj ručne, spusti `npm run docs`.

Náhľad v lekciách beží v iframe a s rodičovskou stránkou sa dorozumieva správami (`postMessage`). Správy validujú schémy zod v `lib/sandbox/protocol.ts`; tento súbor sa z nich generuje, takže nemôže zaostať za kódom.

Každá požiadavka rodiča nesie `id`. Iframe odpovedá správou `result`, `changes` alebo `error` s tým istým `id`. Správy `ready`, `click`, `size`, `scroll` a `mutation` posiela iframe sám.

## Rodič → iframe (požiadavky)

### `dom-render`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `html` | `string` | áno |  |
| `keep` | `string` | nie |  |
| `restore` | `object` | nie |  |
| `from` | `string` | nie | Zmeny sa rátajú voči tomuto stavu (CSS, resp. triedy), nie voči zobrazenému. |
| `css` | `string` | áno | Vygenerované CSS (`utilities`). |
| `blocks` | `object[]` | áno |  |
| `implied` | `string[]` | áno |  |
| `fromImplied` | `string[]` | áno |  |
| `target` | `string` | nie |  |
| `goal` | `string` | nie |  |
| `lab` | `"prototype" \| "events" \| "event-object" \| "markup" \| "console"` | nie |  |

```json
{
  "type": "dom-render",
  "id": "r1",
  "html": "<p class=\"karta\">Ahoj</p>",
  "keep": "…",
  "restore": {
    "start": "…",
    "end": "…"
  },
  "from": "…",
  "css": ".karta { width: 240px; }",
  "blocks": [
    {
      "code": "…",
      "after": "240px",
      "displayLines": 1,
      "inspect": {
        ".karta": "w-60 p-4"
      },
      "focus": "…"
    }
  ],
  "implied": [
    "…"
  ],
  "fromImplied": [
    "…"
  ],
  "target": "…",
  "goal": "…",
  "lab": "prototype"
}
```

### `dom-navigate`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `property` | `"parentNode" \| "firstChild" \| "lastChild" \| "nextSibling" \| "previousSibling" \| "childNodes" \| "firstElementChild" \| "lastElementChild" \| "nextElementSibling" \| "previousElementSibling" \| "children" \| "reset"` | áno |  |
| `index` | `number` | nie |  |
| `renderId` | `string` | áno |  |

```json
{
  "type": "dom-navigate",
  "id": "r1",
  "property": "parentNode",
  "index": 1,
  "renderId": "…"
}
```

### `dom-command`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `renderId` | `string` | áno |  |
| `source` | `string` | áno |  |

```json
{
  "type": "dom-command",
  "id": "r1",
  "renderId": "…",
  "source": "…"
}
```

### `ping`

Rodič zisťuje, či runtime už beží (iframe sa môže načítať skôr, než sa hydratuje React).

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |

```json
{
  "type": "ping",
  "id": "r1"
}
```

### `render`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `html` | `string` | áno |  |
| `css` | `string` | áno | Vygenerované CSS (`utilities`). |
| `tailwind` | `boolean` | áno |  |
| `js` | `string` | nie | Dôveryhodný skript lekcie, vykoná sa v čerstvom iframe po vložení HTML a CSS. |

```json
{
  "type": "render",
  "id": "r1",
  "html": "<p class=\"karta\">Ahoj</p>",
  "css": ".karta { width: 240px; }",
  "tailwind": true,
  "js": "…"
}
```

### `patch-css`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `css` | `string` | áno | Vygenerované CSS (`utilities`). |
| `watch` | `Watch \| Watch[]` | nie |  |
| `from` | `string` | nie | Zmeny sa rátajú voči tomuto stavu (CSS, resp. triedy), nie voči zobrazenému. |
| `attrs` | `Record<string, Record<string, string \| null>>` | nie |  |
| `fromAttrs` | `Record<string, Record<string, string \| null>>` | nie | Atribúty stavu `from`. |

```json
{
  "type": "patch-css",
  "id": "r1",
  "css": ".karta { width: 240px; }",
  "watch": {
    "selector": ".karta",
    "props": [
      "width"
    ]
  },
  "from": "…",
  "attrs": {
    "body > p:nth-child(1)": {
      "style": "color: green"
    }
  },
  "fromAttrs": {
    "body > p:nth-child(1)": {
      "style": "color: green"
    }
  }
}
```

### `set-classes`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `map` | `Record<string, string>` | áno |  |
| `watch` | `Watch \| Watch[]` | nie |  |
| `from` | `Record<string, string>` | nie | Zmeny sa rátajú voči tomuto stavu (CSS, resp. triedy), nie voči zobrazenému. |
| `attrs` | `Record<string, Record<string, string \| null>>` | nie |  |
| `fromAttrs` | `Record<string, Record<string, string \| null>>` | nie | Atribúty stavu `from`. |

```json
{
  "type": "set-classes",
  "id": "r1",
  "map": {
    ".karta": "w-60 p-4"
  },
  "watch": {
    "selector": ".karta",
    "props": [
      "width"
    ]
  },
  "from": {
    ".karta": "w-60 p-4"
  },
  "attrs": {
    "body > p:nth-child(1)": {
      "style": "color: green"
    }
  },
  "fromAttrs": {
    "body > p:nth-child(1)": {
      "style": "color: green"
    }
  }
}
```

### `highlight`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `selector` | `string` | áno |  |
| `tone` | `Tone` | áno |  |
| `ms` | `number` | áno | Trvanie v ms. V DOM scéne -1 zvýrazní zhodu až do zrušenia alebo nového prehratia. |
| `dom` | `boolean` | nie |  |

```json
{
  "type": "highlight",
  "id": "r1",
  "selector": ".karta",
  "tone": "target",
  "ms": 600,
  "dom": true
}
```

### `query`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `selector` | `string` | áno |  |

```json
{
  "type": "query",
  "id": "r1",
  "selector": ".karta"
}
```

### `inspect-rendering`

Odčíta podstrom, pravidlá lekcie a metriky prvku pre ukážku vykresľovania.

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `selector` | `string` | áno |  |

```json
{
  "type": "inspect-rendering",
  "id": "r1",
  "selector": ".karta"
}
```

### `utilities`

CSS, ktoré Tailwind vygeneroval pre triedy v dokumente (vrstva `utilities`).

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |

```json
{
  "type": "utilities",
  "id": "r1"
}
```

### `measure`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `selector` | `string` | áno |  |
| `props` | `string[]` | nie | Vypočítané vlastnosti, ktoré pridať ku každému prvku. |

```json
{
  "type": "measure",
  "id": "r1",
  "selector": ".karta",
  "props": [
    "width"
  ]
}
```

## Iframe → rodič (odpovede a udalosti)

### `ready`

Bez ďalších polí.

```json
{
  "type": "ready"
}
```

### `result`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `count` | `number` | nie | Počet zhôd (`highlight`, `query`, `measure`). |
| `paths` | `string[]` | nie | Cesty zhodných prvkov (`query`). |
| `boxes` | `Box[]` | nie | Box metriky zhodných prvkov (`measure`). |
| `css` | `string` | nie | Vygenerované CSS (`utilities`). |
| `snapshot` | `DomSnapshot` | nie | Snímky aktuálneho a predchádzajúceho kroku DOM. |
| `before` | `DomSnapshot` | nie |  |
| `cursor` | `DomCursor` | nie |  |
| `rendering` | `RenderingInspection` | nie |  |

```json
{
  "type": "result",
  "id": "r1",
  "count": 1,
  "paths": [
    "body > p:nth-child(1)"
  ],
  "boxes": [
    {
      "content": {
        "w": 1,
        "h": 1
      },
      "padding": {
        "top": 1,
        "right": 1,
        "bottom": 1,
        "left": 1
      },
      "border": {
        "top": 1,
        "right": 1,
        "bottom": 1,
        "left": 1
      },
      "margin": {
        "top": 1,
        "right": 1,
        "bottom": 1,
        "left": 1
      },
      "rect": {
        "x": 1,
        "y": 1,
        "w": 1,
        "h": 1
      },
      "sizing": "…",
      "styles": {
        "display": "flex"
      }
    }
  ],
  "css": ".karta { width: 240px; }",
  "snapshot": {
    "nodes": [
      {
        "id": "r1",
        "nodeType": 1,
        "nodeName": "…",
        "nodeValue": "…",
        "parent": "…",
        "index": 1,
        "connected": true,
        "attrs": {
          "id": "uzol"
        },
        "path": "body > p:nth-child(1)",
        "implied": true,
        "listeners": 1
      }
    ],
    "focus": [
      "…"
    ],
    "prototype": {
      "layers": [
        {
          "name": "…",
          "members": [
            "…"
          ]
        }
      ],
      "active": [
        "…"
      ],
      "revision": 1
    },
    "event": {
      "revision": 1,
      "type": "…",
      "target": "…",
      "clientX": 1,
      "key": "…",
      "detail": "…",
      "path": [
        "body > p:nth-child(1)"
      ],
      "visits": [
        {
          "currentTarget": "…",
          "phase": 1,
          "pathIndex": 1
        }
      ]
    },
    "values": {
      "uzol": {
        "type": "…",
        "text": "…",
        "nodes": [
          "…"
        ],
        "length": 1
      }
    },
    "console": [
      {
        "level": "…",
        "args": [
          "…"
        ],
        "line": 1
      }
    ],
    "consoleStart": 1,
    "error": {
      "name": "…",
      "message": "Neplatný selektor",
      "line": 1
    }
  },
  "before": {
    "nodes": [
      {
        "id": "r1",
        "nodeType": 1,
        "nodeName": "…",
        "nodeValue": "…",
        "parent": "…",
        "index": 1,
        "connected": true,
        "attrs": {
          "id": "uzol"
        },
        "path": "body > p:nth-child(1)",
        "implied": true,
        "listeners": 1
      }
    ],
    "focus": [
      "…"
    ],
    "prototype": {
      "layers": [
        {
          "name": "…",
          "members": [
            "…"
          ]
        }
      ],
      "active": [
        "…"
      ],
      "revision": 1
    },
    "event": {
      "revision": 1,
      "type": "…",
      "target": "…",
      "clientX": 1,
      "key": "…",
      "detail": "…",
      "path": [
        "body > p:nth-child(1)"
      ],
      "visits": [
        {
          "currentTarget": "…",
          "phase": 1,
          "pathIndex": 1
        }
      ]
    },
    "values": {
      "uzol": {
        "type": "…",
        "text": "…",
        "nodes": [
          "…"
        ],
        "length": 1
      }
    },
    "console": [
      {
        "level": "…",
        "args": [
          "…"
        ],
        "line": 1
      }
    ],
    "consoleStart": 1,
    "error": {
      "name": "…",
      "message": "Neplatný selektor",
      "line": 1
    }
  },
  "cursor": {
    "id": "r1",
    "expression": "…",
    "moves": 1,
    "actions": [
      "parentNode"
    ],
    "count": 1,
    "reached": true
  },
  "rendering": {
    "nodes": [
      {
        "depth": 1,
        "label": "…",
        "display": "…",
        "box": true
      }
    ],
    "rules": [
      "…"
    ],
    "display": "…",
    "visibility": "…",
    "opacity": "…",
    "background": "…",
    "color": "…",
    "text": "…",
    "previewHeight": 1,
    "padding": {
      "top": 1,
      "right": 1,
      "bottom": 1,
      "left": 1
    },
    "content": {
      "w": 1,
      "h": 1
    },
    "rect": {
      "x": 1,
      "y": 1,
      "w": 1,
      "h": 1
    },
    "tag": "…",
    "role": "…",
    "label": "…",
    "expanded": "…",
    "ariaHidden": true,
    "tabStop": true,
    "path": "body > p:nth-child(1)"
  }
}
```

### `changes`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | áno |  |
| `items` | `Change[]` | áno |  |

```json
{
  "type": "changes",
  "id": "r1",
  "items": [
    {
      "selector": ".karta",
      "prop": "width",
      "before": "200px",
      "after": "240px",
      "label": "…",
      "of": 1,
      "at": 1
    }
  ]
}
```

### `error`

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `id` | `string` | nie |  |
| `message` | `string` | áno |  |

```json
{
  "type": "error",
  "id": "r1",
  "message": "Neplatný selektor"
}
```

### `click`

Používateľ klikol na prvok v náhľade (stabilná CSS cesta).

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `path` | `string` | áno |  |

```json
{
  "type": "click",
  "path": "body > p:nth-child(1)"
}
```

### `size`

Potrebná šírka obsahu (min-content) a výška `<body>` v iframe, po zmene.

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `w` | `number` | áno |  |
| `h` | `number` | áno |  |

```json
{
  "type": "size",
  "w": 1,
  "h": 1
}
```

### `mutation`

Zmena živého dokumentu po vykonaní kroku.

| Pole | Typ | Povinné | Poznámka |
|---|---|---|---|
| `renderId` | `string` | áno |  |
| `tree` | `DomSnapshot` | áno |  |
| `added` | `object` | nie | HTML prvkov, ktoré pribudli v kontajneri `keep`. |

```json
{
  "type": "mutation",
  "renderId": "…",
  "tree": {
    "nodes": [
      {
        "id": "r1",
        "nodeType": 1,
        "nodeName": "…",
        "nodeValue": "…",
        "parent": "…",
        "index": 1,
        "connected": true,
        "attrs": {
          "id": "uzol"
        },
        "path": "body > p:nth-child(1)",
        "implied": true,
        "listeners": 1
      }
    ],
    "focus": [
      "…"
    ],
    "prototype": {
      "layers": [
        {
          "name": "…",
          "members": [
            "…"
          ]
        }
      ],
      "active": [
        "…"
      ],
      "revision": 1
    },
    "event": {
      "revision": 1,
      "type": "…",
      "target": "…",
      "clientX": 1,
      "key": "…",
      "detail": "…",
      "path": [
        "body > p:nth-child(1)"
      ],
      "visits": [
        {
          "currentTarget": "…",
          "phase": 1,
          "pathIndex": 1
        }
      ]
    },
    "values": {
      "uzol": {
        "type": "…",
        "text": "…",
        "nodes": [
          "…"
        ],
        "length": 1
      }
    },
    "console": [
      {
        "level": "…",
        "args": [
          "…"
        ],
        "line": 1
      }
    ],
    "consoleStart": 1,
    "error": {
      "name": "…",
      "message": "Neplatný selektor",
      "line": 1
    }
  },
  "added": {
    "start": "…",
    "end": "…"
  }
}
```

### `scroll`

Náhľad sa posunul (dokument alebo vnútorný prvok), polohy v prekrytí treba znova zmerať.

Bez ďalších polí.

```json
{
  "type": "scroll"
}
```

## Spoločné typy

### `Box`

| Pole | Typ |
|---|---|
| `content` | `object` |
| `padding` | `Sides` |
| `border` | `Sides` |
| `margin` | `Sides` |
| `rect` | `Rect` |
| `sizing` | `string` |
| `styles` | `Record<string, string>` |

### `Change`

| Pole | Typ |
|---|---|
| `selector` | `string` |
| `prop` | `string` |
| `before` | `string` |
| `after` | `string` |
| `label` | `string` |
| `of` | `number` |
| `at` | `number` |

### `DomCursor`

| Pole | Typ |
|---|---|
| `id` | `string \| null` |
| `expression` | `string` |
| `moves` | `number` |
| `actions` | `"parentNode" \| "firstChild" \| "lastChild" \| "nextSibling" \| "previousSibling" \| "childNodes" \| "firstElementChild" \| "lastElementChild" \| "nextElementSibling" \| "previousElementSibling" \| "children"[]` |
| `count` | `number` |
| `reached` | `boolean` |

### `DomSnapshot`

| Pole | Typ |
|---|---|
| `nodes` | `object[]` |
| `focus` | `string[]` |
| `prototype` | `object` |
| `event` | `object` |
| `values` | `Record<string, object>` |
| `console` | `object[]` |
| `consoleStart` | `number` |
| `error` | `object` |

### `Rect`

| Pole | Typ |
|---|---|
| `x` | `number` |
| `y` | `number` |
| `w` | `number` |
| `h` | `number` |

### `RenderingInspection`

| Pole | Typ |
|---|---|
| `nodes` | `object[]` |
| `rules` | `string[]` |
| `display` | `string` |
| `visibility` | `string` |
| `opacity` | `string` |
| `background` | `string` |
| `color` | `string` |
| `text` | `string` |
| `previewHeight` | `number` |
| `padding` | `object` |
| `content` | `object` |
| `rect` | `object` |
| `tag` | `string` |
| `role` | `string \| null` |
| `label` | `string \| null` |
| `expanded` | `string \| null` |
| `ariaHidden` | `boolean` |
| `tabStop` | `boolean` |
| `path` | `string` |

### `Sides`

| Pole | Typ |
|---|---|
| `top` | `number` |
| `right` | `number` |
| `bottom` | `number` |
| `left` | `number` |

### `Watch`

| Pole | Typ |
|---|---|
| `selector` | `string` |
| `props` | `string[]` |

## Súvisiace

- [Zdrojový kód protokolu](../lib/sandbox/protocol.ts)
- [Testovanie](testovanie.md)
