// Native Discord /play autocomplete. No external API keys or new providers.
const TTL = 45_000;
const MAX_CACHE = 200;
const MAX_IN_FLIGHT = 8;
const MAX_RESULTS = 25;
const clean = value => String(value ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
function limit(value, max) {
  if (value.length <= max) return value;
  let result = '';
  for (const char of value) {
    if (result.length + char.length > max - 1) break;
    result += char;
  }
  return result + '…';
}
function duration(info) {
  if (info.isStream) return 'LIVE';
  const seconds = Math.max(0, Math.floor(Number(info.length || 0) / 1000));
  if (!Number.isFinite(seconds)) return '0:00';
  const mm = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return seconds >= 3600 ? `${Math.floor(seconds / 3600)}:${mm}:${ss}` : `${mm}:${ss}`;
}
export function buildChoices(data) {
  if (data?.loadType !== 'search' || !Array.isArray(data.data)) return [];
  const result = [], seen = new Set();
  for (const track of data.data) {
    const info = track?.info;
    if (!info || info.sourceName !== 'youtube' || !/^[\w-]{11}$/.test(info.identifier ?? '') || seen.has(info.identifier)) continue;
    const title = clean(info.title);
    if (!title) continue;
    const author = clean(info.author);
    const showAuthor = author && !/^(unknown( artist| author)?|n\/a)$/i.test(author) && !/^UC[\w-]{22}$/.test(author) && !(/^[a-z0-9]{8,}$/i.test(author) && /\d/.test(author));
    const suffix = ` – ${duration(info)}`;
    const prefix = '🎵 ';
    const label = showAuthor && !title.toLowerCase().startsWith(author.toLowerCase()) ? `${limit(author, 34)} – ${title}` : title;
    result.push({name: prefix + limit(label, 100 - prefix.length - suffix.length) + suffix, value: `https://www.youtube.com/watch?v=${info.identifier}`});
    seen.add(info.identifier);
    if (result.length >= MAX_RESULTS) break;
  }
  return result;
}
export function createAutocomplete({search, ready = () => true, now = Date.now, timeoutMs = 1800}) {
  const cache = new Map(), inFlight = new Map();
  async function choicesFor(raw) {
    const query = clean(raw);
    if (query.length < 3 || query.length > 150 || /^(?:[a-z][a-z0-9+.-]*:|www\.|(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)(?:\/|$))/i.test(query) || !ready()) return [];
    const key = query.toLowerCase();
    const hit = cache.get(key);
    if (hit && hit.expires > now()) return hit.choices;
    if (hit) cache.delete(key);
    if (inFlight.has(key)) return inFlight.get(key);
    if (inFlight.size >= MAX_IN_FLIGHT) return [];
    const task = (async () => {
      const controller = new AbortController();
      let timer;
      try {
        const timeout = new Promise(resolve => {timer = setTimeout(() => {controller.abort(); resolve(null);}, timeoutMs);});
        const data = await Promise.race([Promise.resolve().then(() => search(query, controller.signal)), timeout]);
        if (!data || data.loadType === 'error') return [];
        const choices = buildChoices(data);
        if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
        cache.set(key, {choices, expires: now() + (choices.length ? TTL : 5000)});
        return choices;
      } catch {return [];} finally {clearTimeout(timer);}
    })();
    inFlight.set(key, task);
    try {return await task;} finally {inFlight.delete(key);}
  }
  return async function handleAutocomplete(i) {
    let choices = [];
    try {
      if (i.inGuild() && i.commandName === 'play' && i.options.getFocused(true).name === 'query') {
        choices = await choicesFor(i.options.getFocused());
      }
    } catch { /* Autocomplete must not interrupt normal playback. */ }
    try {await i.respond(choices);} catch { /* Expired interaction or network error. */ }
  };
}
