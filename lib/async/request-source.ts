/** Kód skutočných požiadaviek: panel ho zobrazuje a stránka ho spúšťa. */

/** Rozhranie, ktorým sa požiadavka pošle. */
export type RequestApi = "fetch" | "xhr"

const SOURCE: Record<RequestApi, (url: string) => string> = {
  fetch: (url) => `async function skus(url) {
  try {
    const res = await fetch(url);
    console.log(res.status, res.ok);
    if (!res.ok)
      throw Error("HTTP " + res.status);
    const data = await res.json();
    console.log(data.polozky.length);
  } catch (chyba) {
    console.log(String(chyba));
  }
}
skus(
  "${url}");`,
  xhr: (url) => `const xhr = new XMLHttpRequest();
xhr.onreadystatechange = () => {
  console.log("readyState",
    xhr.readyState);
  if (xhr.readyState === 4) {
    console.log("status", xhr.status);
  }
};
xhr.open("GET",
  "${url}");
xhr.send();`,
}

/** Zdroj požiadavky na `url`. */
export const requestSource = (api: RequestApi, url: string): string => SOURCE[api](url)
