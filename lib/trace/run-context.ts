/**
 * Globálne funkcie kódu lekcie. Vznikajú priamo vo `vm` kontexte, lebo reakcie
 * Promise s funkciou z hostiteľa by skončili v hostiteľskom fronte microtaskov
 * a poradie by nezodpovedalo prehliadaču.
 */

/** Meno skriptu s týmito funkciami; riadky lekcie patria inému súboru. */
export const PRELUDE_FILE = "prostredie.js"

/**
 * `queueMicrotask`, `setTimeout` a `console.log`. S `events` obalí aj `then`,
 * `catch` a `finally`, aby sa zaznamenalo naplánovanie a spustenie callbacku.
 */
export function prelude(events: boolean): string {
  return `(() => {
  const host = __host;
  const then = Promise.prototype.then;
  const fin = Promise.prototype.finally;
  const done = Promise.resolve();
  let quiet = false;
  const wrap = (queue, cb) => {
    if (!${events} || typeof cb !== "function") return cb;
    const line = host.queue(queue);
    if (!line) return cb;
    return (...args) => {
      host.start(queue, line);
      try {
        const result = cb(...args);
        host.end(line, args[0], result, false);
        return result;
      } catch (error) {
        host.end(line, args[0], error, true);
        throw error;
      }
    };
  };
  globalThis.console = { log: (...args) => host.log(...args) };
  globalThis.queueMicrotask = (cb) => {
    const run = wrap("micro", cb);
    then.call(done, () => {
      try {
        run();
      } catch (error) {
        host.fail(error);
      }
    });
  };
  globalThis.setTimeout = (cb, delay) => host.timer(wrap("timer", cb), delay);
  if (${events}) {
    Promise.prototype.then = function (ok, bad) {
      if (quiet) return then.call(this, ok, bad);
      return then.call(this, wrap("micro", ok), wrap("micro", bad));
    };
    Promise.prototype.finally = function (cb) {
      const run = wrap("micro", cb);
      quiet = true;
      try {
        return fin.call(this, run);
      } finally {
        quiet = false;
      }
    };
  }
})()`
}
