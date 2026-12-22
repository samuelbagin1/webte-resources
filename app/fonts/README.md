# Písma

Tu nájdeš, z čoho vznikli súbory písiem a ako ich vyrobiť znova.

`inter-sk.woff2` a `fira-code-sk.woff2` sú podmnožiny premenných písiem Inter a Fira Code z repozitára [google/fonts](https://github.com/google/fonts/tree/main/ofl) (priečinky `inter` a `firacode`) s hrúbkami 400 až 700. Licencie sú v `OFL-Inter.txt` a `OFL-FiraCode.txt`.

Znak mimo podmnožiny sa vykreslí systémovým písmom. Keď lekcia začne používať nový znak, ktorý v pôvodnom písme je, doplň ho do `U` a súbory vyrob znova.

Potrebné sú `fonttools` a `brotli` (`pip install fonttools brotli`); projekt ich ako závislosť nemá. V priečinku s TTF súbormi spusti:

```bash
U="U+0020-007E,U+00A0-017F,U+0192,U+02C6-02DD,U+03C0,U+2010-2027,U+2030-203A,U+2044,U+20AC,U+2122,U+2190-2199,U+21A9-21BB,U+21D0-21D5,U+2212,U+2215,U+221A,U+221E,U+2248,U+2260-2265,U+2298,U+2318,U+2325,U+23F5-23F8,U+2500-25FF,U+2605,U+2630,U+2713-2717"

fonttools varLib.instancer 'Inter[opsz,wght].ttf' opsz=14 wght=400:700 -o inter.ttf
fonttools varLib.instancer 'FiraCode[wght].ttf' wght=400:700 -o fira.ttf
pyftsubset inter.ttf --unicodes="$U" --flavor=woff2 --output-file=inter-sk.woff2
pyftsubset fira.ttf --unicodes="$U" --flavor=woff2 --output-file=fira-code-sk.woff2
```

## Súvisiace

- [ADR 0022: delenie kódu a písma](../../docs/rozhodnutia/0022-delenie-kodu-a-pisma.md)
