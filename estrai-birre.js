/*
 * Estrattore birre Untappd -> beers.js
 *
 * Come si usa:
 *   1. Apri https://untappd.com/user/<tuo-username>/beers da loggato.
 *   2. Premi F12 -> scheda "Console".
 *   3. Incolla tutto questo file e premi Invio.
 *      (Chrome la prima volta può chiederti di scrivere "allow pasting".)
 *   4. Aspetta: lo script carica tutte le birre, legge la località di ogni
 *      birrificio (1 pagina ogni ~1,5 s) e cerca le coordinate su OpenStreetMap.
 *   5. Alla fine scarica il file "beers.js": mettilo accanto a index.html.
 */
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const log = (...a) => console.log('%c[birre]', 'color:#c77d00;font-weight:bold', ...a);
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  if (!/\/user\/[^/]+\/beers/.test(location.pathname)) {
    alert('Apri prima la pagina untappd.com/user/<username>/beers');
    return;
  }

  // ---------- 1. Carica tutta la lista ("Show More") ----------
  const findItems = () => {
    let items = [...document.querySelectorAll('.beer-item')];
    if (items.length) return items;
    // Fallback: un contenitore per ogni link a una birra che contiene anche "ABV"
    const set = new Set();
    document.querySelectorAll('a[href*="/b/"]').forEach((a) => {
      let el = a.parentElement;
      while (el && el !== document.body && !/ABV/.test(el.innerText)) el = el.parentElement;
      if (el && el !== document.body) set.add(el);
    });
    return [...set];
  };
  const findMore = () =>
    [...document.querySelectorAll('a, button')].find(
      (b) => /^(show more|mostra (di )?più|load more)$/i.test(clean(b.textContent)) && b.offsetParent !== null
    );

  for (let round = 0; round < 200; round++) {
    const n = findItems().length;
    const more = findMore();
    if (!more) break;
    log(`Birre caricate: ${n}…`);
    more.click();
    // aspetta fino a 10 s che compaiano nuove birre
    let grew = false;
    for (let w = 0; w < 20 && !grew; w++) {
      await sleep(500);
      grew = findItems().length > n;
    }
    if (!grew) break;
    await sleep(800);
  }

  // ---------- 2. Leggi le birre dalla pagina ----------
  const toISO = (s) => {
    const m = (s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (!m) return null;
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    return `${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  };
  const num = (re, t) => {
    const m = t.match(re);
    return m ? parseFloat(m[1]) : null;
  };

  const beers = findItems().map((it) => {
    const t = it.innerText;
    const beerA = it.querySelector('.name a[href*="/b/"]') || it.querySelector('a[href*="/b/"]:not(:has(img))') || it.querySelector('a[href*="/b/"]');
    const brewA =
      it.querySelector('.brewery a') ||
      [...it.querySelectorAll('a[href]')].find((a) => {
        const h = a.getAttribute('href');
        return clean(a.textContent) && !/\/(b|user|checkin)\//.test(h) && !h.startsWith('javascript') && a !== beerA;
      });
    const style = clean(it.querySelector('.style')?.textContent);
    return {
      name: clean(beerA?.textContent),
      url: beerA ? new URL(beerA.getAttribute('href'), location.origin).href : null,
      brewery: clean(brewA?.textContent),
      breweryUrl: brewA ? new URL(brewA.getAttribute('href'), location.origin).href : null,
      style,
      label: it.querySelector('img')?.src || null,
      abv: num(/([\d.]+)\s*%\s*ABV/i, t),
      ibu: num(/([\d.]+)\s*IBU/i, t),
      myRating: num(/(?:your|you|their)\s*rating\s*\(([\d.]+)\)/i, t),
      globalRating: num(/global[^(\n]*\(([\d.]+)\)/i, t),
      first: toISO((t.match(/First:?\s*([\d/]+)/i) || [])[1]),
      recent: toISO((t.match(/Recent:?\s*([\d/]+)/i) || [])[1]),
      count: num(/Total:?\s*(\d+)/i, t) || 1,
    };
  }).filter((b) => b.name);

  log(`Trovate ${beers.length} birre.`);
  if (!beers.length) {
    alert('Non ho trovato birre nella pagina: la struttura di Untappd potrebbe essere cambiata.');
    return;
  }
  const noBrew = beers.filter((b) => !b.breweryUrl).length;
  if (noBrew) console.warn(`[birre] ${noBrew} birre senza link al birrificio.`);

  // ---------- 3. Località di ogni birrificio ----------
  const breweries = {};
  const urls = [...new Set(beers.map((b) => b.breweryUrl).filter(Boolean))];
  log(`Leggo ${urls.length} birrifici (circa ${Math.ceil(urls.length * 1.5 / 60)} min)…`);
  for (const [i, url] of urls.entries()) {
    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.status === 429 || r.status >= 500) throw new Error('HTTP ' + r.status);
        const d = new DOMParser().parseFromString(await r.text(), 'text/html');
        const name = clean(d.querySelector('.name h1')?.textContent);
        const full = clean(d.querySelector('.name p.brewery')?.textContent); // "Gothenburg, Västra Götalands län Sweden"
        // Titolo: "Nome - Città, Regione - Untappd"
        const parts = d.title.split(' - ');
        const cityRegion = parts.length >= 3 ? clean(parts[parts.length - 2]) : '';
        let country = '', city = '', region = '';
        if (cityRegion && full.startsWith(cityRegion) && full !== cityRegion) {
          country = clean(full.slice(cityRegion.length));
          [city, region] = cityRegion.split(',').map(clean);
        } else if (full.includes(',')) {
          // città = regione: Untappd scrive solo "Berlin, Germany"
          const p = full.split(',');
          city = clean(p[0]);
          country = clean(p[p.length - 1]);
          const r = clean(cityRegion.split(',')[1]);
          region = r && r !== city ? r : '';
        } else {
          country = full; // solo il paese, es. "Italy"
        }
        breweries[url] = {
          name: name || null,
          location: full,
          city: city || null,
          region: region || null,
          country: country || null,
          type: clean(d.querySelector('.name p.style')?.textContent) || null,
          logo: d.querySelector('.name')?.closest('.top, .basic, .content')?.querySelector('img')?.src || null,
        };
        ok = true;
      } catch (e) {
        console.warn(`[birre] ${url}: ${e.message}, riprovo…`);
        await sleep(5000 * (attempt + 1));
      }
    }
    if (!ok) breweries[url] = { location: '' };
    if ((i + 1) % 10 === 0) log(`Birrifici: ${i + 1}/${urls.length}`);
    await sleep(1500);
  }

  // ---------- 4. Coordinate da OpenStreetMap (Nominatim, max 1 richiesta/s) ----------
  const geoCache = {};
  // params: ricerca strutturata di Nominatim (city / state / country)
  const geocode = async (params) => {
    const qs = Object.entries(params).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    if (!qs || !params.country) return null;
    if (qs in geoCache) return geoCache[qs];
    await sleep(1100);
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&' + qs);
      const j = await r.json();
      geoCache[qs] = j[0] ? { lat: +(+j[0].lat).toFixed(5), lng: +(+j[0].lon).toFixed(5) } : null;
    } catch {
      geoCache[qs] = null;
    }
    return geoCache[qs];
  };
  // "China / People's Republic of China" -> "China"; Scotland/England/Wales -> United Kingdom
  const normCountry = (c) => {
    c = (c || '').split(' / ')[0].trim();
    return /^(Scotland|England|Wales|Northern Ireland)$/i.test(c) ? 'United Kingdom' : c;
  };
  log('Cerco le coordinate…');
  for (const b of Object.values(breweries)) {
    const country = normCountry(b.country);
    const tries = [
      [{ city: b.city, state: b.region, country }, 'city'],
      [{ city: b.city, country }, 'city'],
      [{ state: b.region, country }, 'region'],
      [{ country }, 'country'],
    ];
    for (const [params, precision] of tries) {
      if (precision === 'city' && !b.city) continue;
      if (precision === 'region' && !b.region) continue;
      const g = await geocode(params);
      if (g) {
        Object.assign(b, g, { precision });
        break;
      }
    }
    if (!('lat' in b)) console.warn(`[birre] Nessuna coordinata per ${b.name} (${b.location})`);
  }

  // ---------- 5. Scarica beers.js ----------
  const data = {
    user: location.pathname.split('/')[2],
    exportedAt: new Date().toISOString(),
    beers,
    breweries,
  };
  const js = '// Generato da estrai-birre.js — puoi correggere a mano lat/lng dei birrifici.\nwindow.BEER_DATA = ' + JSON.stringify(data, null, 1) + ';\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
  a.download = 'beers.js';
  document.body.appendChild(a);
  a.click();
  a.remove();
  const missing = Object.values(breweries).filter((b) => !('lat' in b)).length;
  log(`Fatto! ${beers.length} birre, ${urls.length} birrifici${missing ? `, ${missing} senza coordinate` : ''}. File beers.js scaricato.`);
})();
