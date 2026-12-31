/*
 * Klepsydra nocy / Night Hourglass — application logic.
 * Depends on: data/world.js (WORLD_LAND_PATH), data/tz.js (tzlookup), solarsystem.js (SolarSystem).
 */
(function () {
  'use strict';

  const { THRESHOLDS, DAY_MS, MIN_MS } = window.SolarSystem;
  const OBLIQUITY = 23.436;
  const DEFAULT_LOCATION = { lat: 52.2297, lon: 21.0122 };
  const root = document.documentElement;

  /* ============================================================
     Translations
     ============================================================ */

  const I18N = {
    pl: {
      title: 'Klepsydra nocy',
      subtitle: 'Wschody i zachody słońca w ciągu roku',
      langGroup: 'Język',
      themeToDark: 'Włącz ciemny motyw',
      themeToLight: 'Włącz jasny motyw',
      mapLabel: 'Mapa świata. Kliknij lub użyj strzałek, aby wybrać miejsce.',
      mapHint: 'Kliknij lub przeciągnij punkt na mapie. Strzałki przesuwają go o 1°, z Shift o 10°.',
      mapHintShort: 'Dotknij lub przeciągnij na mapie, aby wybrać miejsce.',
      places: 'Miejsca szczególne',
      selected: 'Wybrane miejsce',
      customPoint: 'Punkt na mapie',
      copyLink: 'Kopiuj link',
      copied: 'Skopiowano',
      saveChart: 'Zapisz wykres jako PNG',
      timeZone: 'Strefa czasowa',
      nauticalZone: 'strefa nautyczna',
      chartTime: 'Czas na wykresie',
      dst: 'Czas letni',
      none: 'brak',
      until: 'do',
      from: 'od',
      longestNight: 'Najdłuższa noc',
      shortestNight: 'Najkrótsza noc',
      polarNight: 'Noc polarna',
      polarDay: 'Dzień polarny',
      whiteNights: 'Noce bez pełnej ciemności',
      days: (n) => `${n} ${n === 1 ? 'dzień' : 'dni'}`,
      chartTitle: (y) => `Noce w roku ${y}`,
      chartSub: (off) => `góra: UTC · dół: czas lokalny ${off}<span class="cs-extra"> (bez czasu letniego)</span>`,
      chartAria: (place) => `Wykres godzin zachodów i wschodów słońca w ciągu roku: ${place}`,
      today: 'dziś',
      night: 'Noc',
      sunset: 'Zachód',
      sunrise: 'Wschód',
      dayLength: 'Długość dnia',
      nightLength: 'Długość nocy',
      darkness: 'Pełna ciemność',
      allDay: 'cała doba',
      dstTime: 'czas letni',
      polarDayShort: 'dzień polarny',
      polarNightShort: 'noc polarna',
      lgDay: 'Dzień',
      lgCivil: 'Zmierzch cywilny',
      lgNaut: 'Zmierzch żeglarski',
      lgAstro: 'Zmierzch astronomiczny',
      lgNight: 'Noc',
      lgSunset: 'Zachód słońca',
      lgSunrise: 'Wschód słońca',
      lgDst: 'Czas letni',
      lgToday: 'Dziś',
      northPole: 'Biegun Północny',
      arcticCircle: 'Koło podbiegunowe płn.',
      tropicCancer: 'Zwrotnik Raka',
      equator: 'Równik',
      tropicCapricorn: 'Zwrotnik Koziorożca',
      antarcticCircle: 'Koło podbiegunowe płd.',
      southPole: 'Biegun Południowy',
      poland: 'Polska (Warszawa)',
      mapArctic: 'Koło podbiegunowe',
      mapAntarctic: 'Koło podbiegunowe',
      skyAsOf: 'Stan na',
      lgPlace: 'Wybrane miejsce',
      lgSun: 'Słońce',
      lgMoon: 'Księżyc',
      waxing: 'przybywa',
      waning: 'ubywa',
      sunTitle: 'Słońce w zenicie (punkt podsłoneczny)',
      moonTitle: 'Księżyc w zenicie (punkt podksiężycowy)',
      layers: 'Warstwy',
      layerMoon: 'Księżyc',
      layerPlanets: 'Planety',
      lgMoonlight: 'Poświata Księżyca',
      lgMoonrise: 'Wschód Księżyca',
      lgMoonset: 'Zachód Księżyca',
      lgFullMoon: 'Pełnia',
      lgNewMoon: 'Nów',
      lgEvRise: 'wschód',
      lgEvTransit: 'górowanie',
      lgEvSet: 'zachód',
      moonUpAll: 'nad horyzontem całą noc',
      moonDownAll: 'pod horyzontem całą noc',
      colRise: 'wsch.',
      colTransit: 'gór.',
      colSet: 'zach.',
      alwaysUp: 'cała doba nad horyzontem',
      alwaysDown: 'cała doba pod horyzontem',
      mercury: 'Merkury',
      venus: 'Wenus',
      mars: 'Mars',
      jupiter: 'Jowisz',
      saturn: 'Saturn',
      months: ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru'],
      footer: 'Czas lokalny na wykresie to czas standardowy strefy (bez czasu letniego). ' +
        'Obliczenia: algorytm NOAA, dokładność ok. 1 min. Mapa: Natural Earth. Strefy czasowe: tz-lookup.',
    },
    en: {
      title: 'Night Hourglass',
      subtitle: 'Sunrise and sunset throughout the year',
      langGroup: 'Language',
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      mapLabel: 'World map. Click or use the arrow keys to choose a place.',
      mapHint: 'Click or drag the point on the map. Arrow keys move it by 1°, with Shift by 10°.',
      mapHintShort: 'Tap or drag on the map to choose a place.',
      places: 'Notable places',
      selected: 'Selected place',
      customPoint: 'Point on the map',
      copyLink: 'Copy link',
      copied: 'Copied',
      saveChart: 'Save chart as PNG',
      timeZone: 'Time zone',
      nauticalZone: 'nautical zone',
      chartTime: 'Chart local time',
      dst: 'Daylight saving',
      none: 'none',
      until: 'until',
      from: 'from',
      longestNight: 'Longest night',
      shortestNight: 'Shortest night',
      polarNight: 'Polar night',
      polarDay: 'Polar day',
      whiteNights: 'Nights without full darkness',
      days: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
      chartTitle: (y) => `Nights in ${y}`,
      chartSub: (off) => `top: UTC · bottom: local time ${off}<span class="cs-extra"> (no daylight saving)</span>`,
      chartAria: (place) => `Chart of sunset and sunrise times throughout the year: ${place}`,
      today: 'today',
      night: 'Night of',
      sunset: 'Sunset',
      sunrise: 'Sunrise',
      dayLength: 'Day length',
      nightLength: 'Night length',
      darkness: 'Full darkness',
      allDay: 'all day',
      dstTime: 'DST',
      polarDayShort: 'polar day',
      polarNightShort: 'polar night',
      lgDay: 'Day',
      lgCivil: 'Civil twilight',
      lgNaut: 'Nautical twilight',
      lgAstro: 'Astronomical twilight',
      lgNight: 'Night',
      lgSunset: 'Sunset',
      lgSunrise: 'Sunrise',
      lgDst: 'Daylight saving',
      lgToday: 'Today',
      northPole: 'North Pole',
      arcticCircle: 'Arctic Circle',
      tropicCancer: 'Tropic of Cancer',
      equator: 'Equator',
      tropicCapricorn: 'Tropic of Capricorn',
      antarcticCircle: 'Antarctic Circle',
      southPole: 'South Pole',
      poland: 'Poland (Warsaw)',
      mapArctic: 'Arctic Circle',
      mapAntarctic: 'Antarctic Circle',
      skyAsOf: 'As of',
      lgPlace: 'Selected place',
      lgSun: 'Sun',
      lgMoon: 'Moon',
      waxing: 'waxing',
      waning: 'waning',
      sunTitle: 'Sun overhead (subsolar point)',
      moonTitle: 'Moon overhead (sublunar point)',
      layers: 'Layers',
      layerMoon: 'Moon',
      layerPlanets: 'Planets',
      lgMoonlight: 'Moonlight',
      lgMoonrise: 'Moonrise',
      lgMoonset: 'Moonset',
      lgFullMoon: 'Full moon',
      lgNewMoon: 'New moon',
      lgEvRise: 'rise',
      lgEvTransit: 'culmination',
      lgEvSet: 'set',
      moonUpAll: 'above the horizon all night',
      moonDownAll: 'below the horizon all night',
      colRise: 'rise',
      colTransit: 'culm.',
      colSet: 'set',
      alwaysUp: 'above the horizon all day',
      alwaysDown: 'below the horizon all day',
      mercury: 'Mercury',
      venus: 'Venus',
      mars: 'Mars',
      jupiter: 'Jupiter',
      saturn: 'Saturn',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      footer: 'Chart local time is the standard time of the zone (no daylight saving). ' +
        'Calculations: NOAA algorithm, accuracy about 1 min. Map: Natural Earth. Time zones: tz-lookup.',
    },
  };

  const PLACES = [
    { key: 'northPole', lat: 90 },
    { key: 'arcticCircle', lat: 90 - OBLIQUITY },
    { key: 'tropicCancer', lat: OBLIQUITY },
    { key: 'equator', lat: 0 },
    { key: 'tropicCapricorn', lat: -OBLIQUITY },
    { key: 'antarcticCircle', lat: -(90 - OBLIQUITY) },
    { key: 'southPole', lat: -90 },
    { key: 'poland', lat: 52.2297, lon: 21.0122 },
  ];

  const MAP_LAT_LINES = [
    { lat: 90 - OBLIQUITY, key: 'mapArctic' },
    { lat: OBLIQUITY, key: 'tropicCancer' },
    { lat: 0, key: 'equator', cls: 'equator' },
    { lat: -OBLIQUITY, key: 'tropicCapricorn' },
    { lat: -(90 - OBLIQUITY), key: 'mapAntarctic' },
  ];

  const LEGEND = [
    { key: 'lgDay', sw: 'sw-box', color: 'var(--c-day)' },
    { key: 'lgCivil', sw: 'sw-box', color: 'var(--c-civil)' },
    { key: 'lgNaut', sw: 'sw-box', color: 'var(--c-naut)' },
    { key: 'lgAstro', sw: 'sw-box', color: 'var(--c-astro)' },
    { key: 'lgNight', sw: 'sw-box', color: 'var(--c-night)' },
    { key: 'lgSunset', sw: 'sw-line', color: 'var(--c-set)' },
    { key: 'lgSunrise', sw: 'sw-line', color: 'var(--c-rise)' },
    { key: 'lgToday', sw: 'sw-today' },
    { key: 'lgDst', sw: 'sw-dst', id: 'legendDst' },
    { key: 'lgMoonlight', sw: 'sw-box sw-moonlight', layer: 'moon' },
    { key: 'lgMoonrise', sw: 'sw-mline', layer: 'moon' },
    { key: 'lgMoonset', sw: 'sw-mline sw-dashed', layer: 'moon' },
    { key: 'lgFullMoon', sw: 'sw-phase sw-full', layer: 'moon' },
    { key: 'lgNewMoon', sw: 'sw-phase sw-new', layer: 'moon' },
    { key: 'mercury', sw: 'sw-line', color: 'var(--pl-mercury)', layer: 'planets', planet: 'mercury' },
    { key: 'venus', sw: 'sw-line', color: 'var(--pl-venus)', layer: 'planets', planet: 'venus' },
    { key: 'mars', sw: 'sw-line', color: 'var(--pl-mars)', layer: 'planets', planet: 'mars' },
    { key: 'jupiter', sw: 'sw-line', color: 'var(--pl-jupiter)', layer: 'planets', planet: 'jupiter' },
    { key: 'saturn', sw: 'sw-line', color: 'var(--pl-saturn)', layer: 'planets', planet: 'saturn' },
    { key: 'lgEvRise', sw: 'sw-ev', layer: 'planets' },
    { key: 'lgEvTransit', sw: 'sw-ev sw-dotted', layer: 'planets' },
    { key: 'lgEvSet', sw: 'sw-ev sw-dashed', layer: 'planets' },
  ];

  /* ============================================================
     State & helpers
     ============================================================ */

  const state = {
    lat: DEFAULT_LOCATION.lat,
    lon: DEFAULT_LOCATION.lon,
    lang: root.getAttribute('lang') === 'pl' ? 'pl' : 'en',
    year: new Date().getFullYear(),
    data: null,
    geom: null,
    hoverRow: null,
    sky: null,
    layers: { moon: false, planets: false }, // optional layers, always off on load
    planetOn: { mercury: true, venus: true, mars: true, jupiter: true, saturn: true },
    layerData: { moon: null, planets: null },
    layersStale: false,
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    langSwitch: $('langSwitch'),
    themeToggle: $('themeToggle'),
    map: $('map'),
    mapSvg: $('mapSvg'),
    mapClock: $('mapClock'),
    mapLegend: $('mapLegend'),
    places: $('places'),
    placesValue: $('placesValue'),
    infoValue: $('infoValue'),
    placeName: $('placeName'),
    coords: $('coords'),
    facts: $('facts'),
    copyLink: $('copyLink'),
    copyLabel: $('copyLabel'),
    chart: $('chart'),
    chartSvg: $('chartSvg'),
    chartTitle: $('chartTitle'),
    chartSub: $('chartSub'),
    tooltip: $('tooltip'),
    legend: $('legend'),
    layers: $('layers'),
    planetPicks: $('planetPicks'),
    saveChart: $('saveChart'),
  };

  const t = () => I18N[state.lang];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const wrapLon = (lon) => {
    const w = ((lon + 180) % 360 + 360) % 360 - 180;
    return w === -180 && lon > 0 ? 180 : w;
  };
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }
  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function fmtNumber(v, digits) {
    return v.toLocaleString(state.lang === 'pl' ? 'pl-PL' : 'en-GB', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }

  function fmtCoord(v, pos, neg) {
    const abs = Math.abs(v);
    const letter = abs < 0.005 ? '' : (v > 0 ? pos : neg);
    return `${fmtNumber(abs, 2)}°${letter ? '\u202f' + letter : ''}`;
  }

  function fmtOffset(min) {
    if (min === 0) return 'UTC';
    const sign = min > 0 ? '+' : '\u2212';
    const a = Math.abs(min);
    const h = Math.floor(a / 60);
    const m = a % 60;
    return `UTC${sign}${h}${m ? ':' + pad2(m) : ''}`;
  }

  /** HH:MM of a timestamp shifted by `offsetMin`, rounded to a minute. */
  function fmtClock(ms, offsetMin) {
    const d = new Date(Math.round(ms / MIN_MS) * MIN_MS + offsetMin * MIN_MS);
    return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  }

  function fmtDuration(min) {
    const total = Math.round(min);
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${h}\u00a0h ${pad2(m)}\u00a0min`;
  }

  /** Date parts (day, month name) of day-of-year `d` in the current year. */
  function dateParts(d, monthStyle) {
    const date = new Date(Date.UTC(state.year, 0, 1 + d));
    const fmt = new Intl.DateTimeFormat(state.lang === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric', month: monthStyle, timeZone: 'UTC',
    });
    const parts = {};
    for (const p of fmt.formatToParts(date)) parts[p.type] = p.value;
    return { day: parts.day, month: parts.month, m: date.getUTCMonth() };
  }

  /** Label for the night from day `d` to day `d + 1`, e.g. "21/22 czerwca" or "June 21/22". */
  function nightLabel(d, monthStyle) {
    const a = dateParts(d, monthStyle);
    const b = dateParts(d + 1, monthStyle);
    if (state.lang === 'pl') {
      return a.m === b.m ? `${a.day}/${b.day} ${a.month}` : `${a.day} ${a.month} / ${b.day} ${b.month}`;
    }
    return a.m === b.m ? `${a.month} ${a.day}/${b.day}` : `${a.month} ${a.day} / ${b.month} ${b.day}`;
  }

  function dayLabel(d) {
    const p = dateParts(d, 'short');
    return state.lang === 'pl' ? `${p.day} ${p.month}` : `${p.month} ${p.day}`;
  }

  /* ============================================================
     Time zones
     ============================================================ */

  const tzFormatters = new Map();

  function tzFormatter(tz) {
    let f = tzFormatters.get(tz);
    if (!f) {
      f = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hourCycle: 'h23',
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', second: 'numeric',
      });
      tzFormatters.set(tz, f);
    }
    return f;
  }

  /** UTC offset (minutes) of zone `tz` at moment `ms`. */
  function tzOffset(tz, ms) {
    const p = {};
    for (const part of tzFormatter(tz).formatToParts(new Date(ms))) p[part.type] = part.value;
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / MIN_MS);
  }

  function nauticalZone(lon) {
    const n = Math.round(lon / 15);
    return n === 0 ? 'Etc/GMT' : `Etc/GMT${n > 0 ? '-' : '+'}${Math.abs(n)}`;
  }

  function resolveZone(lat, lon) {
    let tz = null;
    if (Math.abs(lat) <= 89.5 && typeof window.tzlookup === 'function') {
      try { tz = window.tzlookup(lat, lon); } catch (e) { tz = null; }
    }
    if (!tz) tz = nauticalZone(lon);
    try {
      tzFormatter(tz);
    } catch (e) {
      tz = nauticalZone(lon);
    }
    return tz;
  }

  /* ============================================================
     Year computation
     ============================================================ */

  function daysInYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  }

  function buildRows(lat, lon, year, std, shiftH) {
    const n = daysInYear(year);
    const rows = [];
    for (let d = 0; d < n; d++) {
      const start = Date.UTC(year, 0, 1 + d, 12 + shiftH) - std * MIN_MS;
      const noon1 = SolarSystem.solarNoonNear(start, lon);
      const noon2 = SolarSystem.solarNoonNear(start + DAY_MS, lon);
      const ev = THRESHOLDS.map((h) => SolarSystem.crossing(noon1, lat, h, +1));
      const mo = THRESHOLDS.map((h) => SolarSystem.crossing(noon2, lat, h, -1));
      const rise0 = SolarSystem.crossing(noon1, lat, THRESHOLDS[0], -1);
      rows.push({ d, start, noon1, noon2, ev, mo, rise0 });
    }
    return rows;
  }

  /** Interval [a, b] (minutes from window start) where the sun is below threshold k, or null. */
  function belowInterval(row, k) {
    const e = row.ev[k];
    const m = row.mo[k];
    const mid = (row.noon1 + DAY_MS / 2 - row.start) / MIN_MS;
    let a = e.t != null ? (e.t - row.start) / MIN_MS : (e.state === 'below' ? 0 : null);
    let b = m.t != null ? (m.t - row.start) / MIN_MS : (m.state === 'below' ? 1440 : null);
    if (a == null && b == null) return null;
    if (a == null) a = 2 * mid - b;
    if (b == null) b = 2 * mid - a;
    a = clamp(a, 0, 1440);
    b = clamp(b, 0, 1440);
    return b - a > 0.01 ? [a, b] : null;
  }

  function computeData(lat, lon, year) {
    const tz = resolveZone(lat, lon);
    const n = daysInYear(year);

    // Civil offsets at ~noon UTC of every day (plus the next Jan 1).
    const offsets = [];
    for (let d = 0; d <= n; d++) offsets.push(tzOffset(tz, Date.UTC(year, 0, 1 + d, 12)));
    const std = Math.min(...offsets);

    let shiftH = 0;
    let rows = buildRows(lat, lon, year, std, 0);
    const outside = rows.some((r) =>
      (r.ev[0].t != null && r.ev[0].t < r.start - MIN_MS) ||
      (r.mo[0].t != null && r.mo[0].t > r.start + DAY_MS + MIN_MS));
    if (outside) {
      // Center the window on mean solar midnight (whole hours).
      let s = std - 4 * lon;
      s = ((s + 720) % 1440 + 1440) % 1440 - 720;
      shiftH = Math.round(s / 60);
      if (shiftH !== 0) rows = buildRows(lat, lon, year, std, shiftH);
    }

    let polarDays = 0;
    let polarNights = 0;
    let whiteNights = 0;
    for (const r of rows) {
      r.dst = offsets[r.d + 1] > std;
      r.set = r.ev[0].t != null ? (r.ev[0].t - r.start) / MIN_MS : null;
      r.rise = r.mo[0].t != null ? (r.mo[0].t - r.start) / MIN_MS : null;
      r.bands = THRESHOLDS.map((_, k) => belowInterval(r, k));
      r.nightLen = r.bands[0] ? r.bands[0][1] - r.bands[0][0] : 0;

      const s0 = r.rise0;
      const s1 = r.ev[0];
      if (s0.t != null && s1.t != null) r.dayLen = (s1.t - s0.t) / MIN_MS;
      else if (s1.state === 'above' || s0.state === 'above') r.dayLen = 1440;
      else r.dayLen = 0;

      if (s1.state === 'above') polarDays++;
      else if (s1.state === 'below') polarNights++;
      else if (r.ev[3].state === 'above') whiteNights++;
    }

    let longest = null;
    let shortest = null;
    for (const r of rows) {
      if (r.ev[0].t == null || r.mo[0].t == null) continue;
      if (!longest || r.nightLen > longest.nightLen) longest = r;
      if (!shortest || r.nightLen < shortest.nightLen) shortest = r;
    }

    return {
      lat, lon, tz, std, shiftH, rows,
      hasDst: rows.some((r) => r.dst),
      dstOffset: Math.max(...offsets),
      polarDays, polarNights, whiteNights, longest, shortest,
    };
  }

  /* ============================================================
     Layers: Moon and planets
     ============================================================ */

  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;
  const HOUR_MS = 3600000;
  const MOON_STEP = 10;                 // minutes per moon grid slot
  const MOON_SLOTS = 1440 / MOON_STEP;  // 144 slots (145 samples) per row
  const MOON_H0 = 0.125;                // moonrise/moonset altitude: parallax, refraction, radius
  const PLANET_H0 = -0.5667;            // planet rise/set altitude: refraction, point source
  const SIDEREAL_DAY_MS = DAY_MS / 1.00273790935;
  const EVENTS = ['rise', 'transit', 'set'];
  const PLANET_SYMBOLS = {
    mercury: '\u263F\uFE0E', venus: '\u2640\uFE0E', mars: '\u2642\uFE0E', jupiter: '\u2643\uFE0E', saturn: '\u2644\uFE0E',
  };

  const tableCache = { moon: null, planets: null };

  /** Unwrap an angle series (degrees) so neighbours never differ by more than 180°. */
  function unwrap(arr) {
    for (let i = 1; i < arr.length; i++) {
      while (arr[i] - arr[i - 1] > 180) arr[i] -= 360;
      while (arr[i] - arr[i - 1] < -180) arr[i] += 360;
    }
  }

  /** Linear interpolation in an evenly spaced time table. */
  function lerpAt(tab, arr, ms) {
    const x = (ms - tab.t0) / tab.step;
    const i = clamp(Math.floor(x), 0, tab.n - 2);
    return arr[i] + (arr[i + 1] - arr[i]) * (x - i);
  }

  /** Hourly Moon RA/Dec/phase for the whole year. Independent of the place, computed once. */
  function moonTable(year) {
    if (tableCache.moon && tableCache.moon.year === year) return tableCache.moon;
    const t0 = Date.UTC(year, 0, 1) - 2 * DAY_MS;
    const n = Math.ceil((Date.UTC(year + 1, 0, 1) + 2 * DAY_MS - t0) / HOUR_MS) + 1;
    const ra = new Float64Array(n);
    const dec = new Float64Array(n);
    const frac = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const m = SolarSystem.moonPosition(t0 + i * HOUR_MS);
      ra[i] = m.ra;
      dec[i] = m.lat;
      frac[i] = m.fraction;
    }
    unwrap(ra);
    const sinDec = dec.map((d) => Math.sin(d * RAD));
    const cosDec = dec.map((d) => Math.cos(d * RAD));
    tableCache.moon = { year, t0, step: HOUR_MS, n, ra, dec, frac, sinDec, cosDec };
    return tableCache.moon;
  }

  /** Daily planet RA/Dec for the whole year. Independent of the place, computed once. */
  function planetTable(year) {
    if (tableCache.planets && tableCache.planets.year === year) return tableCache.planets;
    const t0 = Date.UTC(year, 0, 1) - 3 * DAY_MS;
    const n = daysInYear(year) + 7;
    const tab = { year, t0, step: DAY_MS, n };
    for (const key of SolarSystem.PLANETS) tab[key] = { ra: new Float64Array(n), dec: new Float64Array(n) };
    for (let i = 0; i < n; i++) {
      const pos = SolarSystem.planetPositions(t0 + i * DAY_MS);
      for (const key of SolarSystem.PLANETS) {
        tab[key].ra[i] = pos[key].ra;
        tab[key].dec[i] = pos[key].dec;
      }
    }
    for (const key of SolarSystem.PLANETS) unwrap(tab[key].ra);
    tableCache.planets = tab;
    return tab;
  }

  /**
   * Moon for the current place: grid of sin(altitude) (rows x 10-min samples), moonrise
   * and moonset per row (minutes from window start), phase per row, full/new moon days.
   */
  function computeMoonLayer(data) {
    const tab = moonTable(state.year);
    const rows = data.rows;
    const n = rows.length;
    const S = MOON_SLOTS + 1;
    const phi = clamp(data.lat, -89.9999, 89.9999) * RAD;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const sinH0 = Math.sin(MOON_H0 * RAD);
    const sinAlt = new Float32Array(n * S);
    const rise = new Array(n).fill(null);
    const set = new Array(n).fill(null);
    const up = new Array(n);
    const frac = new Float32Array(n);
    const { ra, sinDec, cosDec } = tab;
    const dx = (MOON_STEP * MIN_MS) / tab.step;              // table index step per sample
    const dg = 360.98564736629 * MOON_STEP / 1440;           // sidereal angle per sample

    for (let i = 0; i < n; i++) {
      const start = rows[i].start;
      const base = i * S;
      let x = (start - tab.t0) / tab.step;
      let lst = SolarSystem.gmst(start) + data.lon;
      for (let j = 0; j < S; j++, x += dx, lst += dg) {
        const k = Math.floor(x);
        const f = x - k;
        const a = ra[k] + (ra[k + 1] - ra[k]) * f;
        const sd = sinDec[k] + (sinDec[k + 1] - sinDec[k]) * f;
        const cd = cosDec[k] + (cosDec[k + 1] - cosDec[k]) * f;
        sinAlt[base + j] = sinPhi * sd + cosPhi * cd * Math.cos((lst - a) * RAD);
      }
      for (let j = 0; j < S - 1; j++) {
        const a0 = sinAlt[base + j] - sinH0;
        const a1 = sinAlt[base + j + 1] - sinH0;
        if ((a0 < 0) === (a1 < 0)) continue;
        const cross = (j + a0 / (a0 - a1)) * MOON_STEP;
        if (a0 < 0 && rise[i] == null) rise[i] = cross;
        else if (a0 >= 0 && set[i] == null) set[i] = cross;
      }
      up[i] = sinAlt[base] >= sinH0;
      frac[i] = lerpAt(tab, tab.frac, start + DAY_MS / 2);
    }

    // Full and new moons, on their calendar day in local standard time.
    const phases = [];
    const jan1 = Date.UTC(state.year, 0, 1);
    const f = tab.frac;
    for (let k = 1; k < tab.n - 1; k++) {
      let type = null;
      if (f[k] >= f[k - 1] && f[k] > f[k + 1] && f[k] > 0.97) type = 'full';
      else if (f[k] <= f[k - 1] && f[k] < f[k + 1] && f[k] < 0.03) type = 'new';
      if (!type) continue;
      const d = Math.floor((tab.t0 + k * tab.step + data.std * MIN_MS - jan1) / DAY_MS);
      if (d >= 0 && d < n) phases.push({ d, type });
    }
    return { sinAlt, sinH0, S, rise, set, up, frac, phases, img: null, imgTheme: null };
  }

  /**
   * Planets for the current place: per planet and row, lists of rise / transit / set
   * times (minutes from window start) and an all-day status for rows without events.
   */
  function computePlanetLayer(data) {
    const tab = planetTable(state.year);
    const rows = data.rows;
    const n = rows.length;
    const first = rows[0].start;
    const last = rows[n - 1].start + DAY_MS;
    const phi = clamp(data.lat, -89.9999, 89.9999) * RAD;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const sinH0 = Math.sin(PLANET_H0 * RAD);
    const out = {};

    for (const key of SolarSystem.PLANETS) {
      const P = tab[key];
      const decAt = (ms) => lerpAt(tab, P.dec, ms) * RAD;
      const hourAngle = (ms) => {
        let h = (SolarSystem.gmst(ms) + data.lon - lerpAt(tab, P.ra, ms)) % 360;
        if (h > 180) h -= 360;
        if (h <= -180) h += 360;
        return h;
      };
      const cosH0At = (ms) => {
        const d = decAt(ms);
        return (sinH0 - sinPhi * Math.sin(d)) / (cosPhi * Math.cos(d));
      };
      const ev = { rise: [], transit: [], set: [] };
      for (const e of EVENTS) for (let i = 0; i < n; i++) ev[e].push([]);
      const status = new Array(n).fill(null);
      const rowOf = (ms) => Math.floor((ms - first) / DAY_MS);
      const add = (type, ms) => {
        const i = rowOf(ms);
        if (i >= 0 && i < n) ev[type][i].push((ms - rows[i].start) / MIN_MS);
      };

      let tr = first - DAY_MS;
      while (tr < last + DAY_MS) {
        for (let k = 0; k < 3; k++) tr -= hourAngle(tr) / 360 * SIDEREAL_DAY_MS;
        const cosH = cosH0At(tr);
        const i = rowOf(tr);
        if (cosH > 1) {
          if (i >= 0 && i < n) status[i] = 'down';
        } else if (cosH < -1) {
          add('transit', tr);
          if (i >= 0 && i < n) status[i] = 'up';
        } else {
          add('transit', tr);
          for (const [type, sign] of [['rise', -1], ['set', 1]]) {
            // First guess from the transit, then correct against the actual hour angle
            // (the planet's own motion changes the rate at which its hour angle grows).
            let tEv = tr + sign * Math.acos(cosH) * DEG / 360 * SIDEREAL_DAY_MS;
            for (let k = 0; k < 2; k++) {
              const c2 = cosH0At(tEv);
              if (Math.abs(c2) > 1) break;
              let diff = sign * Math.acos(c2) * DEG - hourAngle(tEv);
              if (diff > 180) diff -= 360;
              if (diff <= -180) diff += 360;
              tEv += diff / 360 * SIDEREAL_DAY_MS;
            }
            add(type, tEv);
          }
        }
        tr += SIDEREAL_DAY_MS;
      }
      out[key] = { ev, status };
    }
    return out;
  }

  /** Compute enabled layers that are missing for the current place. */
  function computeLayers() {
    const ld = state.layerData;
    ld.moon = state.layers.moon ? (ld.moon || computeMoonLayer(state.data)) : null;
    ld.planets = state.layers.planets ? (ld.planets || computePlanetLayer(state.data)) : null;
    state.layersStale = false;
  }

  let layerTimer = 0;
  /** Recompute stale layers after `delay` ms (used while dragging on the map). */
  function scheduleLayers(delay) {
    clearTimeout(layerTimer);
    if (!state.layers.moon && !state.layers.planets) return;
    layerTimer = setTimeout(() => {
      if (!state.layersStale) return;
      computeLayers();
      renderChart();
    }, delay);
  }

  function toggleLayer(name) {
    state.layers[name] = !state.layers[name];
    els.layers.querySelector(`[data-layer="${name}"]`)
      .setAttribute('aria-checked', state.layers[name] ? 'true' : 'false');
    if (name === 'planets') els.planetPicks.hidden = !state.layers.planets;
    // Always (re)compute: a map drag with all layers off leaves `layersStale`
    // set (scheduleLayers has nothing to do), so deferring here would never draw.
    computeLayers();
    updateLegend();
    renderChart();
  }

  /** Group per-row event values (minutes) into continuous line segments. */
  function trackSegments(values, maxJump) {
    const segs = [];
    let open = [];
    values.forEach((vals, i) => {
      const next = [];
      for (const v of vals) {
        if (v < 0 || v > 1440) continue;
        let best = null;
        for (const sg of open) {
          if (next.includes(sg)) continue;
          const d = Math.abs(sg[sg.length - 1].v - v);
          if (d < maxJump && (!best || d < Math.abs(best[best.length - 1].v - v))) best = sg;
        }
        if (best) best.push({ i, v });
        else segs.push((best = [{ i, v }]));
        next.push(best);
      }
      open = next;
    });
    return segs;
  }

  function segmentsPath(segs, X, Ym) {
    let d = '';
    for (const sg of segs) {
      if (sg.length < 2) continue;
      d += sg.map((p, k) => `${k ? 'L' : 'M'}${X(p.v).toFixed(1)},${Ym(p.i).toFixed(1)}`).join('');
    }
    return d;
  }

  /** Moonlight raster (one pixel per row and 10-min slot) as a data URL, cached per theme. */
  function moonGlowUrl(data, ml) {
    const theme = currentTheme();
    if (ml.img && ml.imgTheme === theme) return ml.img;
    const n = data.rows.length;
    const S = ml.S;
    const canvas = document.createElement('canvas');
    canvas.width = MOON_SLOTS;
    canvas.height = n;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(MOON_SLOTS, n);
    const css = getComputedStyle(root);
    const rgb = css.getPropertyValue('--moonlight').split(',').map((v) => parseFloat(v) || 0);
    const maxA = parseFloat(css.getPropertyValue('--moonlight-max')) || 0.5;
    let p = 0;
    for (let i = 0; i < n; i++) {
      const iv = data.rows[i].bands[0];
      const k = ml.frac[i];
      for (let j = 0; j < MOON_SLOTS; j++) {
        const c = (j + 0.5) * MOON_STEP;
        // Height above the moonrise altitude, in degrees (small-angle approximation near the horizon).
        const a = ((ml.sinAlt[i * S + j] + ml.sinAlt[i * S + j + 1]) / 2 - ml.sinH0) * DEG;
        const moonF = clamp(a / 3 + 0.5, 0, 1);
        const sunF = iv
          ? clamp((c - iv[0]) / MOON_STEP + 0.5, 0, 1) * clamp((iv[1] - c) / MOON_STEP + 0.5, 0, 1)
          : 0;
        img.data[p++] = rgb[0];
        img.data[p++] = rgb[1];
        img.data[p++] = rgb[2];
        img.data[p++] = Math.round(255 * maxA * k * moonF * sunF);
      }
    }
    ctx.putImageData(img, 0, 0);
    ml.img = canvas.toDataURL();
    ml.imgTheme = theme;
    return ml.img;
  }

  /** SVG markup of the layers drawn inside the plot (below the sun curves). */
  function layersMarkup(data, X, Yt, Ym, m, pw, ph) {
    const ld = state.layerData;
    let s = '';
    if (ld.moon) {
      s += `<image class="moonlight" href="${moonGlowUrl(data, ld.moon)}" x="${m.left}" y="${m.top}" ` +
        `width="${pw}" height="${ph}" preserveAspectRatio="none"/>`;
    }
    return s;
  }

  /** SVG markup of layer lines (drawn above the grid, below the sun curves). */
  function layerLinesMarkup(data, X, Yt, Ym) {
    const ld = state.layerData;
    const rows = data.rows;
    let s = '';
    if (ld.moon) {
      const ml = ld.moon;
      const riseD = segmentsPath(trackSegments(ml.rise.map((v) => (v == null ? [] : [v])), 90), X, Ym);
      const setD = segmentsPath(trackSegments(ml.set.map((v) => (v == null ? [] : [v])), 90), X, Ym);
      // Like the moonlight, the lines are shown only where the sun is below the horizon.
      s += `<clipPath id="nightClip"><path d="${bandPath(rows, 0, X, Yt, Ym)}"/></clipPath>`;
      s += `<g clip-path="url(#nightClip)"><path class="moon-line" d="${riseD}"/>` +
        `<path class="moon-line moon-line-set" d="${setD}"/></g>`;
    }
    if (ld.planets) {
      let faint = '';
      let bold = '';
      let labels = '';
      for (const key of SolarSystem.PLANETS) {
        if (!state.planetOn[key]) continue;
        for (const e of EVENTS) {
          const segs = trackSegments(ld.planets[key].ev[e], 90);
          const d = segmentsPath(segs, X, Ym);
          if (!d) continue;
          faint += `<path class="pl-line pl-${key} ev-${e}" d="${d}"/>`;
          bold += `<path class="pl-line pl-bold pl-${key} ev-${e}" d="${d}"/>`;
          for (const sg of segs) {
            if (sg.length < 12) continue;
            const p = sg[0];
            labels += `<text class="pl-label pl-${key}" x="${(X(p.v) + 4).toFixed(1)}" y="${(Ym(p.i) + 11).toFixed(1)}">${PLANET_SYMBOLS[key]}</text>`;
          }
        }
      }
      // Bold where the sky is dark enough to see planets (sun below -6°).
      s += `<clipPath id="darkClip"><path d="${bandPath(rows, 1, X, Yt, Ym)}"/></clipPath>`;
      s += `<g class="planets">${faint}<g clip-path="url(#darkClip)">${bold}</g>${labels}</g>`;
    }
    return s;
  }

  /** Full/new moon symbols in the right margin. */
  function phaseMarkersMarkup(m, pw, Ym) {
    const ml = state.layerData.moon;
    if (!ml) return '';
    const x = m.left + pw + 10;
    return ml.phases.map((p) =>
      `<circle class="phase-${p.type}" cx="${x}" cy="${Ym(p.d).toFixed(1)}" r="4"/>`).join('');
  }

  /** Extra tooltip sections for enabled layers. */
  function layerTooltip(row, i) {
    const ld = state.layerData;
    const tr = t();
    const std = state.data.std;
    const clock = (v) => fmtClock(row.start + v * MIN_MS, std);
    let s = '';
    if (ld.moon) {
      const ml = ld.moon;
      const mp = SolarSystem.moonPosition(row.start + DAY_MS / 2);
      s += '<div class="tip-grid tip-section">' +
        `<span class="k"><i class="tip-dot tip-dot-moon"></i>${tr.lgMoon}</span><span class="v full">${moonPhaseText(mp)}</span>`;
      if (ml.rise[i] == null && ml.set[i] == null) {
        s += `<span class="k"></span><span class="v full">${ml.up[i] ? tr.moonUpAll : tr.moonDownAll}</span>`;
      } else {
        s += `<span class="k">${tr.lgMoonrise}</span><span class="v full">${ml.rise[i] == null ? '—' : clock(ml.rise[i])}</span>` +
          `<span class="k">${tr.lgMoonset}</span><span class="v full">${ml.set[i] == null ? '—' : clock(ml.set[i])}</span>`;
      }
      s += '</div>';
    }
    if (ld.planets && SolarSystem.PLANETS.some((k) => state.planetOn[k])) {
      s += '<div class="tip-planets tip-section">' +
        `<span class="ph"></span><span class="ph">${tr.colRise}</span><span class="ph">${tr.colTransit}</span><span class="ph">${tr.colSet}</span>`;
      for (const key of SolarSystem.PLANETS) {
        if (!state.planetOn[key]) continue;
        const p = ld.planets[key];
        const lists = EVENTS.map((e) => p.ev[e][i]);
        s += `<span class="k"><span class="tip-sym" style="color:var(--pl-${key})">${PLANET_SYMBOLS[key]}</span>${tr[key]}</span>`;
        if (lists.every((a) => a.length === 0)) {
          const st = p.status[i] || p.status[i - 1] || p.status[i + 1];
          s += `<span class="v span3">${st === 'up' ? tr.alwaysUp : tr.alwaysDown}</span>`;
        } else {
          s += lists.map((a) => `<span class="v">${a.length ? a.map(clock).join(', ') : '—'}</span>`).join('');
        }
      }
      s += '</div>';
    }
    return s;
  }

  /* ============================================================
     Chart
     ============================================================ */

  function bandPath(rows, k, X, Yt, Ym) {
    let out = '';
    let run = [];
    const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
    const flush = () => {
      if (!run.length) return;
      const first = run[0];
      const last = run[run.length - 1];
      const pts = [pt(X(first.iv[0]), Yt(first.i))];
      for (const r of run) pts.push(pt(X(r.iv[0]), Ym(r.i)));
      pts.push(pt(X(last.iv[0]), Yt(last.i + 1)));
      pts.push(pt(X(last.iv[1]), Yt(last.i + 1)));
      for (let j = run.length - 1; j >= 0; j--) pts.push(pt(X(run[j].iv[1]), Ym(run[j].i)));
      pts.push(pt(X(first.iv[1]), Yt(first.i)));
      out += 'M' + pts.join('L') + 'Z';
      run = [];
    };
    rows.forEach((r, i) => {
      const iv = r.bands[k];
      if (iv) run.push({ i, iv }); else flush();
    });
    flush();
    return out;
  }

  function curvePath(rows, key, X, Ym) {
    let out = '';
    let prev = null;
    rows.forEach((r, i) => {
      const v = r[key];
      if (v == null || v < 0 || v > 1440) { prev = null; return; }
      const jump = prev != null && Math.abs(v - prev) > 180;
      out += (prev == null || jump ? 'M' : 'L') + X(v).toFixed(1) + ',' + Ym(i).toFixed(1);
      prev = v;
    });
    return out;
  }

  function todayIndex() {
    const now = new Date();
    if (now.getFullYear() !== state.year) return null;
    return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(state.year, 0, 1)) / DAY_MS);
  }

  function renderChart() {
    const data = state.data;
    if (!data) return;
    const tr = t();
    const W = Math.max(280, els.chart.clientWidth);
    const H = Math.max(360, els.chart.clientHeight);
    const rows = data.rows;
    const n = rows.length;
    const offLabel = fmtOffset(data.std);

    const m = { top: 30, bottom: 30, right: 20 };
    m.left = Math.max(50, Math.ceil(offLabel.length * 6.4 + 30));
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;
    const rh = ph / n;
    const X = (min) => m.left + (min / 1440) * pw;
    const Yt = (i) => m.top + i * rh;
    const Ym = (i) => m.top + (i + 0.5) * rh;
    state.geom = { W, H, m, pw, ph, rh, X, Ym };

    const startLocalH = 12 + data.shiftH;
    const startUtcH = startLocalH - data.std / 60;
    const step = pw / 12 >= 44 ? 2 : (pw / 8 >= 44 ? 3 : 4);

    let s = '';
    s += '<defs>' +
      `<clipPath id="plotClip"><rect x="${m.left}" y="${m.top}" width="${pw}" height="${ph}" rx="8"/></clipPath>` +
      '<filter id="soften" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="1.2" edgeMode="duplicate"/></filter>' +
      '</defs>';

    // Background bands (day, then progressively darker layers).
    s += '<g clip-path="url(#plotClip)">';
    s += '<g filter="url(#soften)">';
    s += `<rect class="band-day" x="${m.left}" y="${m.top}" width="${pw}" height="${ph}"/>`;
    for (let k = 0; k < THRESHOLDS.length; k++) {
      s += `<path class="band-${k}" d="${bandPath(rows, k, X, Yt, Ym)}"/>`;
    }
    s += '</g>';
    s += layersMarkup(data, X, Yt, Ym, m, pw, ph);

    // Grid.
    s += '<g class="grid">';
    for (let mo = 1; mo < 12; mo++) {
      const y = Yt(Math.round((Date.UTC(state.year, mo, 1) - Date.UTC(state.year, 0, 1)) / DAY_MS)).toFixed(1);
      s += `<line x1="${m.left}" x2="${m.left + pw}" y1="${y}" y2="${y}"/>`;
    }
    for (let h = Math.ceil(startLocalH) + 1; h < startLocalH + 24; h++) {
      if (h % step !== 0 && h % 24 !== 0) continue;
      const x = X((h - startLocalH) * 60).toFixed(1);
      s += `<line class="${h % 24 === 0 ? 'midnight' : ''}" x1="${x}" x2="${x}" y1="${m.top}" y2="${m.top + ph}"/>`;
    }
    s += '</g>';

    // Moon and planet lines (optional layers).
    s += layerLinesMarkup(data, X, Yt, Ym);

    // Curves.
    const setD = curvePath(rows, 'set', X, Ym);
    const riseD = curvePath(rows, 'rise', X, Ym);
    s += `<path class="curve curve-halo" d="${setD}"/><path class="curve curve-halo" d="${riseD}"/>`;
    s += `<path class="curve curve-set" d="${setD}"/><path class="curve curve-rise" d="${riseD}"/>`;

    // Today line.
    const ti = todayIndex();
    if (ti != null && ti >= 0 && ti < n) {
      const y = Ym(ti).toFixed(1);
      s += `<line class="today-line" x1="${m.left}" x2="${m.left + pw}" y1="${y}" y2="${y}"/>`;
    }
    s += '</g>';

    // Today pill (outside clip so it is never cut).
    if (ti != null && ti >= 0 && ti < n) {
      const label = tr.today;
      const w = Math.ceil(label.length * 6.3 + 14);
      const x = m.left + pw - w - 6;
      const y = Ym(ti);
      s += `<g class="today-pill"><rect x="${x}" y="${(y - 9).toFixed(1)}" width="${w}" height="18" rx="9"/>` +
        `<text x="${x + w / 2}" y="${(y + 3.6).toFixed(1)}" text-anchor="middle">${escapeHtml(label)}</text></g>`;
    }

    s += phaseMarkersMarkup(m, pw, Ym);

    // DST strip.
    let dstRun = null;
    const dstRects = [];
    rows.forEach((r, i) => {
      if (r.dst && dstRun == null) dstRun = i;
      if ((!r.dst || i === n - 1) && dstRun != null) {
        const end = r.dst ? i + 1 : i;
        dstRects.push(`<rect class="dst-strip" x="${m.left - 6}" y="${Yt(dstRun).toFixed(1)}" width="3" height="${(Yt(end) - Yt(dstRun)).toFixed(1)}" rx="1.5"/>`);
        dstRun = null;
      }
    });
    s += dstRects.join('');

    // Month labels.
    for (let mo = 0; mo < 12; mo++) {
      const a = (Date.UTC(state.year, mo, 1) - Date.UTC(state.year, 0, 1)) / DAY_MS;
      const b = (Date.UTC(state.year, mo + 1, 1) - Date.UTC(state.year, 0, 1)) / DAY_MS;
      const y = (Yt(a) + Yt(b)) / 2 + 4;
      s += `<text class="month-label" x="${m.left - 12}" y="${y.toFixed(1)}" text-anchor="end">${tr.months[mo]}</text>`;
    }

    // Hour axes.
    const label = (h) => `${pad2(((h % 24) + 24) % 24)}:00`;
    for (let h = Math.ceil(startLocalH); h <= startLocalH + 24; h++) {
      if (((h % step) + step) % step !== 0) continue;
      const x = X((h - startLocalH) * 60).toFixed(1);
      s += `<text class="axis-label" x="${x}" y="${H - m.bottom + 18}" text-anchor="middle">${label(h)}</text>`;
    }
    for (let h = Math.ceil(startUtcH - 1e-9); h <= startUtcH + 24 + 1e-9; h++) {
      if (((h % step) + step) % step !== 0) continue;
      const x = X((h - startUtcH) * 60).toFixed(1);
      s += `<text class="axis-label" x="${x}" y="${m.top - 10}" text-anchor="middle">${label(h)}</text>`;
    }
    s += `<text class="axis-title" x="${m.left - 22}" y="${m.top - 10}" text-anchor="end">UTC</text>`;
    s += `<text class="axis-title" x="${m.left - 22}" y="${H - m.bottom + 18}" text-anchor="end">${offLabel}</text>`;

    s += '<g id="hoverLayer"></g>';

    const svg = els.chartSvg;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.innerHTML = s;
    svg.setAttribute('aria-label', tr.chartAria(currentPlaceName()));

    els.chartTitle.textContent = tr.chartTitle(state.year);
    els.chartSub.innerHTML = tr.chartSub(offLabel);

    if (state.hoverRow != null && !els.tooltip.hidden) drawHover(state.hoverRow, state.hoverX, state.hoverY);
  }

  /* ---------- Hover / tooltip ---------- */

  function hideHover() {
    state.hoverRow = null;
    els.tooltip.hidden = true;
    const layer = document.getElementById('hoverLayer');
    if (layer) layer.innerHTML = '';
  }

  function onChartPointer(e) {
    const g = state.geom;
    if (!g || !state.data) return;
    const rect = els.chartSvg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y < g.m.top || y > g.m.top + g.ph || x < 0 || x > g.W) { hideHover(); return; }
    const i = clamp(Math.floor((y - g.m.top) / g.rh), 0, state.data.rows.length - 1);
    drawHover(i, x, y);
  }

  function timeCell(event) {
    const tr = t();
    const data = state.data;
    if (event.t == null) {
      const txt = event.state === 'above' ? tr.polarDayShort : tr.polarNightShort;
      return `<span class="v full">${txt}</span>`;
    }
    let local = fmtClock(event.t, data.std);
    if (data.hasDst) {
      const civil = tzOffset(data.tz, event.t);
      if (civil !== data.std) local += ` <span class="u">(${tr.dstTime} ${fmtClock(event.t, civil)})</span>`;
    }
    return `<span class="v">${local}</span><span class="u">${fmtClock(event.t, 0)} UTC</span>`;
  }

  function darknessText(row) {
    const tr = t();
    const e = row.ev[3];
    const m = row.mo[3];
    const std = state.data.std;
    if (e.t != null && m.t != null) return `${fmtClock(e.t, std)}–${fmtClock(m.t, std)}`;
    if (e.state === 'below' && m.state === 'below') return tr.allDay;
    if (e.state === 'above' && m.state === 'above') return tr.none;
    if (e.t != null) return `${tr.from} ${fmtClock(e.t, std)}`;
    if (m.t != null) return `${tr.until} ${fmtClock(m.t, std)}`;
    return tr.none;
  }

  function drawHover(i, x, y) {
    const g = state.geom;
    const data = state.data;
    const row = data.rows[i];
    const tr = t();
    state.hoverRow = i;
    state.hoverX = x;
    state.hoverY = y;

    const layer = document.getElementById('hoverLayer');
    const yy = g.Ym(i).toFixed(1);
    let s = `<line class="hover-line" x1="${g.m.left}" x2="${g.m.left + g.pw}" y1="${yy}" y2="${yy}"/>`;
    if (row.set != null && row.set >= 0 && row.set <= 1440) {
      s += `<circle class="hover-dot" cx="${g.X(row.set).toFixed(1)}" cy="${yy}" r="4.5" fill="var(--c-set)"/>`;
    }
    if (row.rise != null && row.rise >= 0 && row.rise <= 1440) {
      s += `<circle class="hover-dot" cx="${g.X(row.rise).toFixed(1)}" cy="${yy}" r="4.5" fill="var(--c-rise)"/>`;
    }
    if (layer) layer.innerHTML = s;

    const tip = els.tooltip;
    tip.innerHTML =
      `<div class="tip-title">${tr.night} ${escapeHtml(nightLabel(row.d, 'long'))}</div>` +
      '<div class="tip-grid">' +
      `<span class="k"><i class="tip-dot" style="background:var(--c-set)"></i>${tr.sunset}</span>${timeCell(row.ev[0])}` +
      `<span class="k"><i class="tip-dot" style="background:var(--c-rise)"></i>${tr.sunrise}</span>${timeCell(row.mo[0])}` +
      '<span class="tip-sep"></span>' +
      `<span class="k">${tr.dayLength}</span><span class="v full">${fmtDuration(row.dayLen)}</span>` +
      `<span class="k">${tr.nightLength}</span><span class="v full">${fmtDuration(row.nightLen)}</span>` +
      `<span class="k">${tr.darkness}</span><span class="v full">${darknessText(row)}</span>` +
      '</div>' +
      layerTooltip(row, i);
    tip.hidden = false;

    // Position: above or below the hovered row, horizontally near the pointer.
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const rowY = g.Ym(i);
    let left = clamp(x - tw / 2, 4, g.W - tw - 4);
    const below = rowY + 14;
    const above = rowY - th - 14;
    const fitsBelow = below + th <= g.H - 4;
    const fitsAbove = above >= 4;
    let top = rowY > g.H / 2 ? (fitsAbove ? above : below) : (fitsBelow ? below : above);
    top = clamp(top, 4, g.H - th - 4);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  /* ============================================================
     Map
     ============================================================ */

  let nightCanvas = null;

  function initMap() {
    let s = '<rect class="ocean" x="0" y="0" width="360" height="180"/>';
    s += '<g class="graticule">';
    for (let lon = 30; lon < 360; lon += 30) s += `<line x1="${lon}" x2="${lon}" y1="0" y2="180"/>`;
    for (let lat = 30; lat < 180; lat += 30) s += `<line x1="0" x2="360" y1="${lat}" y2="${lat}"/>`;
    s += '</g>';
    s += `<path class="land" d="${window.WORLD_LAND_PATH || ''}"/>`;
    s += '<image id="nightImg" x="0" y="0" width="360" height="180" preserveAspectRatio="none"/>';
    s += '<g class="lat-lines">';
    MAP_LAT_LINES.forEach((l) => {
      const y = (90 - l.lat).toFixed(3);
      s += `<line class="lat-line ${l.cls || ''}" x1="0" x2="360" y1="${y}" y2="${y}"/>`;
      s += `<text class="lat-label" x="3" y="${y}" data-key="${l.key}"></text>`;
    });
    s += '</g>';
    s += '<g id="sunMark"><title id="sunTitle"></title><g id="sunBody"></g></g>';
    s += '<g id="moonMark"><title id="moonTitle"></title><g id="moonBody"></g></g>';
    s += '<g id="marker">' +
      '<line class="mk-cross" id="mkV" y1="0" y2="180"/>' +
      '<line class="mk-cross" id="mkH" x1="0" x2="360"/>' +
      '<circle class="mk-pulse" id="mkPulse"/>' +
      '<circle class="mk-dot" id="mkDot"/>' +
      '</g>';
    els.mapSvg.innerHTML = s;
  }

  /** Units of the map viewBox per CSS pixel. */
  function mapUnit() {
    const w = els.mapSvg.getBoundingClientRect().width || 360;
    return 360 / w;
  }

  function updateMapScale() {
    const u = mapUnit();
    els.mapSvg.querySelectorAll('.lat-label').forEach((el) => {
      el.setAttribute('font-size', (9.5 * u).toFixed(3));
      el.setAttribute('stroke-width', (3 * u).toFixed(3));
      el.setAttribute('dy', (-3 * u).toFixed(3));
    });
    $('mkDot').setAttribute('r', (5.5 * u).toFixed(3));
    $('mkPulse').setAttribute('r', (5.5 * u).toFixed(3));
    drawBodies();
    updateMarker();
  }

  function updateMarker() {
    const u = mapUnit();
    const x = state.lon + 180;
    const yTrue = 90 - state.lat;
    const y = clamp(yTrue, 6 * u, 180 - 6 * u);
    $('mkV').setAttribute('x1', x);
    $('mkV').setAttribute('x2', x);
    $('mkH').setAttribute('y1', yTrue);
    $('mkH').setAttribute('y2', yTrue);
    for (const id of ['mkDot', 'mkPulse']) {
      $(id).setAttribute('cx', x);
      $(id).setAttribute('cy', y);
    }
  }

  /**
   * Path of the lit part of a moon disc of radius r centred at (0, 0),
   * lit on the right (waxing). Mirror horizontally for a waning moon.
   */
  function moonLitPath(r, fraction) {
    const rx = Math.abs(1 - 2 * fraction) * r;
    const sweep = fraction < 0.5 ? 0 : 1;
    const f = (v) => v.toFixed(3);
    return `M0,${f(-r)}A${f(r)},${f(r)} 0 0 1 0,${f(r)}A${f(rx)},${f(r)} 0 0 ${sweep} 0,${f(-r)}Z`;
  }

  /** Moon disc markup (dark disc, lit part, rim) centred at (0, 0). */
  function moonDiscSvg(r, moon) {
    const mirror = moon.waxing ? '' : ' transform="scale(-1,1)"';
    return `<circle class="moon-dark" r="${r.toFixed(3)}"/>` +
      `<path class="moon-lit" d="${moonLitPath(r, moon.fraction)}"${mirror}/>` +
      `<circle class="moon-rim" r="${r.toFixed(3)}"/>`;
  }

  /** x positions for a symbol, duplicated across the antimeridian when near the map edge. */
  function wrappedX(x, margin) {
    const xs = [x];
    if (x < margin) xs.push(x + 360);
    if (x > 360 - margin) xs.push(x - 360);
    return xs;
  }

  /** Sun and Moon symbols on the map (sizes in screen pixels). */
  function drawBodies() {
    const sky = state.sky;
    if (!sky) return;
    const u = mapUnit();
    const glow = (10 * u).toFixed(3);
    const place = (pos, inner) => {
      const y = (90 - pos.lat).toFixed(2);
      return wrappedX(pos.lon + 180, 11 * u)
        .map((x) => `<g transform="translate(${x.toFixed(2)},${y})">${inner}</g>`).join('');
    };
    $('sunBody').innerHTML = place(sky.sun,
      `<circle class="sun-glow" r="${glow}"/><circle class="sun-dot" r="${(4 * u).toFixed(3)}"/>`);
    $('moonBody').innerHTML = place(sky.moon,
      `<circle class="moon-glow" r="${glow}"/>${moonDiscSvg(4.6 * u, sky.moon)}`);
  }

  const SUN_ICON = '<svg class="ml-ico" viewBox="-8 -8 16 16" aria-hidden="true">' +
    '<circle class="sun-glow" r="7.5"/><circle class="sun-dot" r="3.6"/></svg>';

  function moonIcon(moon) {
    return '<svg class="ml-ico" viewBox="-8 -8 16 16" aria-hidden="true">' +
      `<circle class="moon-glow" r="7.5"/>${moonDiscSvg(4.4, moon)}</svg>`;
  }

  function moonPhaseText(moon) {
    const tr = t();
    return `${Math.round(moon.fraction * 100)}% · ${moon.waxing ? tr.waxing : tr.waning}`;
  }

  /** Clock above the map, legend below it and hover titles for the Sun and Moon. */
  function renderSkyText() {
    const sky = state.sky;
    if (!sky) return;
    const tr = t();
    const time = new Date(sky.time);
    const deviceOffset = -time.getTimezoneOffset();
    const dateFmt = new Intl.DateTimeFormat(state.lang === 'pl' ? 'pl-PL' : 'en-US', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
    const local = `${dateFmt.format(time)}, ${pad2(time.getHours())}:${pad2(time.getMinutes())}`;
    const utc = `${pad2(time.getUTCHours())}:${pad2(time.getUTCMinutes())} UTC`;
    els.mapClock.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>' +
      `<span class="mc-label">${tr.skyAsOf}</span>` +
      `<time datetime="${time.toISOString()}">${escapeHtml(local)}` +
      (deviceOffset !== 0 ? ` <span class="mc-muted mc-offset">(${fmtOffset(deviceOffset)})</span>` : '') +
      '</time>' +
      (deviceOffset !== 0 ? `<span class="mc-muted">· ${utc}</span>` : '');

    els.mapLegend.innerHTML =
      `<li><span class="ml-marker" aria-hidden="true"></span>${tr.lgPlace}</li>` +
      `<li>${SUN_ICON}${tr.lgSun}</li>` +
      `<li>${moonIcon(sky.moon)}${tr.lgMoon} <span class="ml-muted">${moonPhaseText(sky.moon)}</span></li>`;

    $('sunTitle').textContent = tr.sunTitle;
    $('moonTitle').textContent = `${tr.moonTitle} · ${moonPhaseText(sky.moon)}`;
  }

  /** Night shading, Sun and Moon positions for the current moment. */
  function renderSky() {
    const now = Date.now();
    state.sky = { time: now, sun: SolarSystem.subsolarPoint(now), moon: SolarSystem.moonPosition(now) };
    renderNight(now);
    drawBodies();
    renderSkyText();
  }

  let skyTimer = 0;
  /** Refresh the sky at the start of every minute. */
  function scheduleSky() {
    clearTimeout(skyTimer);
    renderSky();
    skyTimer = setTimeout(scheduleSky, 60000 - (Date.now() % 60000) + 50);
  }

  function renderNight(now) {
    const W = 720;
    const H = 360;
    if (!nightCanvas) {
      nightCanvas = document.createElement('canvas');
      nightCanvas.width = W;
      nightCanvas.height = H;
    }
    const ctx = nightCanvas.getContext('2d');
    const img = ctx.createImageData(W, H);
    const css = getComputedStyle(root);
    const rgb = css.getPropertyValue('--map-night').split(',').map((v) => parseFloat(v) || 0);
    const maxA = parseFloat(css.getPropertyValue('--map-night-max')) || 0.45;
    const alt = SolarSystem.altitudeFactory(now);
    let p = 0;
    for (let j = 0; j < H; j++) {
      const lat = 90 - (j + 0.5) * 180 / H;
      for (let i = 0; i < W; i++) {
        const lon = (i + 0.5) * 360 / W - 180;
        const a = alt(lat, lon);
        let k;
        if (a >= 0.6) k = 0;
        else if (a >= 0) k = 0.35 * (1 - a / 0.6);
        else k = Math.min(1, 0.35 + 0.65 * (-a / 18));
        img.data[p++] = rgb[0];
        img.data[p++] = rgb[1];
        img.data[p++] = rgb[2];
        img.data[p++] = Math.round(k * maxA * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    $('nightImg').setAttribute('href', nightCanvas.toDataURL());
  }

  /* ---------- Map interaction ---------- */

  let dragging = false;
  let pending = null;
  let rafId = 0;

  function pickFromEvent(e) {
    const r = els.mapSvg.getBoundingClientRect();
    const lon = ((e.clientX - r.left) / r.width) * 360 - 180;
    const lat = 90 - ((e.clientY - r.top) / r.height) * 180;
    pending = { lat: Math.round(clamp(lat, -90, 90) * 100) / 100, lon: Math.round(clamp(lon, -180, 180) * 100) / 100 };
    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!pending) return;
        // While dragging, layers are hidden and recomputed once the pointer rests.
        setLocation(pending.lat, pending.lon, { hash: false, layers: false });
        scheduleLayers(150);
      });
    }
  }

  function bindMap() {
    const svg = els.mapSvg;
    svg.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      svg.setPointerCapture(e.pointerId);
      pickFromEvent(e);
    });
    svg.addEventListener('pointermove', (e) => { if (dragging) pickFromEvent(e); });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      requestAnimationFrame(() => {
        writeHash();
        scheduleLayers(0);
      });
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);

    els.map.addEventListener('keydown', (e) => {
      const stepDeg = e.shiftKey ? 10 : 1;
      let { lat, lon } = state;
      if (e.key === 'ArrowUp') lat += stepDeg;
      else if (e.key === 'ArrowDown') lat -= stepDeg;
      else if (e.key === 'ArrowLeft') lon -= stepDeg;
      else if (e.key === 'ArrowRight') lon += stepDeg;
      else return;
      e.preventDefault();
      setLocation(Math.round(clamp(lat, -90, 90) * 100) / 100, Math.round(wrapLon(lon) * 100) / 100);
    });
  }

  /* ============================================================
     Side panels
     ============================================================ */

  function activePlace() {
    return PLACES.find((p) =>
      Math.abs(state.lat - p.lat) < 1e-4 && (p.lon == null || Math.abs(state.lon - p.lon) < 1e-4)) || null;
  }

  function currentPlaceName() {
    const p = activePlace();
    return p ? t()[p.key] : t().customPoint;
  }

  function buildChips() {
    const tr = t();
    els.places.innerHTML = PLACES.map((p, i) => {
      const lat = fmtCoord(p.lat, 'N', 'S');
      return `<button type="button" class="chip" data-i="${i}" aria-pressed="false">` +
        `<span>${escapeHtml(tr[p.key])}</span><span class="chip-lat">${lat}</span></button>`;
    }).join('');
    updateChips();
  }

  function updateChips() {
    const active = activePlace();
    els.places.querySelectorAll('.chip').forEach((el) => {
      el.setAttribute('aria-pressed', PLACES[+el.dataset.i] === active ? 'true' : 'false');
    });
    els.placesValue.textContent = active ? t()[active.key] : '';
  }

  function buildLegend() {
    const tr = t();
    els.legend.innerHTML = LEGEND.map((l) => {
      const style = l.color ? ` style="background:${l.color}"` : '';
      const attrs = (l.id ? ` id="${l.id}"` : '') + (l.layer ? ` data-layer="${l.layer}"` : '') +
        (l.planet ? ` data-planet="${l.planet}"` : '');
      const sym = l.planet ? `<span class="lg-sym" style="color:var(--pl-${l.planet})">${PLANET_SYMBOLS[l.planet]}</span>` : '';
      return `<li${attrs}><span class="sw ${l.sw}"${style}></span>${sym}${escapeHtml(tr[l.key])}</li>`;
    }).join('');
    updateLegend();
  }

  /** Show legend entries of enabled layers only, and the DST entry only where DST exists. */
  function updateLegend() {
    const anyPlanet = SolarSystem.PLANETS.some((k) => state.planetOn[k]);
    els.legend.querySelectorAll('li[data-layer]').forEach((li) => {
      let show = state.layers[li.dataset.layer];
      if (li.dataset.layer === 'planets') show = show && (li.dataset.planet ? state.planetOn[li.dataset.planet] : anyPlanet);
      li.hidden = !show;
    });
    const dst = $('legendDst');
    if (dst) dst.hidden = !(state.data && state.data.hasDst);
  }

  function dstRangeText(data) {
    const tr = t();
    const rows = data.rows;
    const runs = [];
    let start = null;
    rows.forEach((r, i) => {
      if (r.dst && start == null) start = i;
      if ((!r.dst || i === rows.length - 1) && start != null) {
        runs.push([start, r.dst ? i : i - 1]);
        start = null;
      }
    });
    // Row i is flagged when day i + 1 runs on DST, so a run [a, b] means
    // DST starts on day a + 1 and ends (clocks go back) on day b + 2.
    if (runs.length === 1) {
      const [a, b] = runs[0];
      if (a === 0 && b === rows.length - 1) return '';
      if (a === 0) return `${tr.until} ${dayLabel(b + 2)}`;
      if (b === rows.length - 1) return `${tr.from} ${dayLabel(a + 1)}`;
      return `${dayLabel(a + 1)} – ${dayLabel(b + 2)}`;
    }
    if (runs.length === 2 && runs[0][0] === 0 && runs[1][1] === rows.length - 1) {
      return `${tr.until} ${dayLabel(runs[0][1] + 2)}, ${tr.from} ${dayLabel(runs[1][0] + 1)}`;
    }
    return tr.days(rows.filter((r) => r.dst).length);
  }

  function renderInfo() {
    const tr = t();
    const data = state.data;
    if (!data) return;
    const coords = `${fmtCoord(data.lat, 'N', 'S')}, ${fmtCoord(data.lon, 'E', 'W')}`;
    els.placeName.textContent = currentPlaceName();
    els.coords.textContent = coords;
    els.infoValue.textContent = activePlace() ? currentPlaceName() : coords;

    const facts = [];
    const zoneName = data.tz.startsWith('Etc/') ? tr.nauticalZone : data.tz.replace(/_/g, ' ');
    facts.push([tr.timeZone, escapeHtml(zoneName)]);
    facts.push([tr.chartTime, fmtOffset(data.std)]);
    if (data.hasDst) {
      const range = dstRangeText(data);
      facts.push([tr.dst, `${fmtOffset(data.dstOffset)}${range ? ` <small>· ${escapeHtml(range)}</small>` : ''}`]);
    } else {
      facts.push([tr.dst, `<small>${tr.none}</small>`]);
    }
    if (data.longest && data.polarNights === 0) {
      facts.push([tr.longestNight, `${fmtDuration(data.longest.nightLen)} <small>· ${escapeHtml(nightLabel(data.longest.d, 'short'))}</small>`]);
    }
    if (data.shortest && data.polarDays === 0) {
      facts.push([tr.shortestNight, `${fmtDuration(data.shortest.nightLen)} <small>· ${escapeHtml(nightLabel(data.shortest.d, 'short'))}</small>`]);
    }
    if (data.polarNights > 0) facts.push([tr.polarNight, tr.days(data.polarNights)]);
    if (data.polarDays > 0) facts.push([tr.polarDay, tr.days(data.polarDays)]);
    if (data.whiteNights > 0) facts.push([tr.whiteNights, tr.days(data.whiteNights)]);

    els.facts.innerHTML = facts.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${v}</dd>`).join('');
    updateLegend();
  }

  /* ============================================================
     Location, URL hash
     ============================================================ */

  const fmtHashNum = (v) => String(Math.round(v * 10000) / 10000);
  const hashFor = (lat, lon) => `#lat=${fmtHashNum(lat)}&lon=${fmtHashNum(lon)}`;

  function parseHash() {
    const h = location.hash.replace(/^#/, '');
    if (!h) return null;
    const params = new URLSearchParams(h);
    const lat = parseFloat(params.get('lat'));
    const lon = parseFloat(params.get('lon'));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    return { lat, lon };
  }

  function writeHash() {
    const hash = hashFor(state.lat, state.lon);
    if (location.hash === hash) return;
    try {
      history.replaceState(null, '', hash);
    } catch (e) {
      location.replace(hash);
    }
  }

  function setLocation(lat, lon, opts = {}) {
    state.lat = clamp(lat, -90, 90);
    state.lon = clamp(lon, -180, 180);
    state.data = computeData(state.lat, state.lon, state.year);
    state.layerData = { moon: null, planets: null };
    if (opts.layers === false) state.layersStale = true;
    else computeLayers();
    updateMarker();
    updateChips();
    renderInfo();
    renderChart();
    if (opts.hash !== false) writeHash();
  }

  /* ============================================================
     Language & theme
     ============================================================ */

  function applyLang() {
    const tr = t();
    root.setAttribute('lang', state.lang);
    document.title = `${tr.title} · ${tr.subtitle}`;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = tr[el.dataset.i18n];
      if (typeof v === 'string') el.textContent = v;
    });
    els.langSwitch.dataset.active = state.lang;
    els.langSwitch.setAttribute('aria-label', tr.langGroup);
    els.langSwitch.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.lang === state.lang ? 'true' : 'false');
    });
    els.map.setAttribute('aria-label', tr.mapLabel);
    els.saveChart.setAttribute('aria-label', tr.saveChart);
    els.saveChart.title = tr.saveChart;
    els.mapSvg.querySelectorAll('.lat-label').forEach((el) => { el.textContent = tr[el.dataset.key]; });
    updateThemeButton();
    renderSkyText();
    buildChips();
    buildLegend();
    renderInfo();
    renderChart();
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang;
    store('hg-lang', lang);
    hideHover();
    applyLang();
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function updateThemeButton() {
    const tr = t();
    const label = currentTheme() === 'dark' ? tr.themeToLight : tr.themeToDark;
    els.themeToggle.setAttribute('aria-label', label);
    els.themeToggle.title = label;
  }

  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) store('hg-theme', theme);
    updateThemeButton();
    if (state.sky) renderNight(state.sky.time);
    if (state.layerData.moon) renderChart(); // moonlight colours are baked into an image
  }

  /* ============================================================
     Foldable cards (small screens)
     ============================================================ */

  // Must match the small-screen breakpoint in style.css.
  const smallScreen = window.matchMedia('(max-width: 959px)');

  function setFold(fold, open) {
    fold.dataset.open = open ? 'true' : 'false';
    if (smallScreen.matches) fold.querySelector('.fold-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /** Desktop: cards always open, head is a plain title. Small screens: toggle buttons. */
  function syncFoldMode() {
    const small = smallScreen.matches;
    document.querySelectorAll('.fold').forEach((fold) => {
      const btn = fold.querySelector('.fold-btn');
      if (small) {
        btn.removeAttribute('tabindex');
        btn.setAttribute('aria-expanded', fold.dataset.open === 'true' ? 'true' : 'false');
      } else {
        btn.setAttribute('tabindex', '-1');
        btn.removeAttribute('aria-expanded');
      }
    });
  }

  function bindFolds() {
    document.querySelectorAll('.fold-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!smallScreen.matches) return;
        const fold = btn.closest('.fold');
        setFold(fold, fold.dataset.open !== 'true');
      });
    });
    if (smallScreen.addEventListener) smallScreen.addEventListener('change', syncFoldMode);
    syncFoldMode();
  }

  /* ============================================================
     Copy link
     ============================================================ */

  let copyTimer = 0;

  function copyLink() {
    writeHash();
    const url = location.href.split('#')[0] + hashFor(state.lat, state.lon);
    const done = () => {
      els.copyLink.classList.add('copied');
      els.copyLabel.textContent = t().copied;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        els.copyLink.classList.remove('copied');
        els.copyLabel.textContent = t().copyLink;
      }, 1600);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ============================================================
     Save chart as PNG
     ============================================================ */

  const PNG_MIN_WIDTH = 1600;
  const PNG_PAD = 18;
  // Presentation properties copied from computed styles, so the exported SVG
  // needs neither style.css nor the CSS variables of the current theme.
  const EXPORT_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width',
    'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap', 'opacity', 'paint-order',
    'shape-rendering', 'font-family', 'font-size', 'font-weight', 'font-variant-numeric',
    'letter-spacing'];

  /** Standalone SVG of the chart as currently shown (without the hover line), `k` times larger. */
  function chartSvgMarkup(k) {
    const src = els.chartSvg;
    const clone = src.cloneNode(true);
    const from = src.querySelectorAll('*');
    const to = clone.querySelectorAll('*');
    from.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const style = [];
      for (const prop of EXPORT_PROPS) {
        const v = cs.getPropertyValue(prop);
        if (v) style.push(`${prop}:${v}`);
      }
      to[i].setAttribute('style', style.join(';'));
    });
    const hover = clone.querySelector('#hoverLayer');
    if (hover) hover.innerHTML = '';
    // The PNG carries no current date, so the "today" marker is left out.
    clone.querySelectorAll('title, .today-line, .today-pill').forEach((el) => el.remove());
    clone.removeAttribute('id');
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', state.geom.W * k);
    clone.setAttribute('height', state.geom.H * k);
    return new XMLSerializer().serializeToString(clone);
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Chart image failed to load'));
      img.src = url;
    });
  }

  const cssFont = (cs) => `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;

  /** Corner radius in px from a computed border-radius (px or %). */
  function cssRadius(value, w, h) {
    const v = parseFloat(value) || 0;
    return value.trim().endsWith('%') ? Math.min(w, h) * v / 100 : v;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (w <= 0 || h <= 0) return;
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
    else ctx.rect(x, y, w, h);
  }

  /** Draw a legend swatch (.sw) from its computed style: a line, a box, a gradient box or a dot. */
  function drawSwatch(ctx, el, x, y, w, h) {
    const cs = getComputedStyle(el);
    const bw = parseFloat(cs.borderTopWidth) || 0;
    if (bw > 0 && !parseFloat(cs.borderBottomWidth)) {
      // Only a top border (on a zero-height element): a solid, dashed or dotted line.
      ctx.save();
      ctx.strokeStyle = cs.borderTopColor;
      ctx.lineWidth = bw;
      if (cs.borderTopStyle === 'dashed') ctx.setLineDash([bw * 2.5, bw * 1.75]);
      if (cs.borderTopStyle === 'dotted') { ctx.setLineDash([0.01, bw * 2]); ctx.lineCap = 'round'; }
      ctx.beginPath();
      ctx.moveTo(x, y + bw / 2);
      ctx.lineTo(x + w, y + bw / 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const r = cssRadius(cs.borderTopLeftRadius, w, h);
    const stops = cs.backgroundImage.startsWith('linear-gradient')
      ? [...cs.backgroundImage.matchAll(/(rgba?\([^)]*\))(?:\s+([\d.]+)%)?/g)] : [];
    if (stops.length > 1) {
      const grad = ctx.createLinearGradient(x, 0, x + w, 0);
      stops.forEach((m, i) => grad.addColorStop(m[2] != null ? m[2] / 100 : i / (stops.length - 1), m[1]));
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = cs.backgroundColor;
    }
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();
    if (bw > 0) {
      ctx.strokeStyle = cs.borderTopColor;
      ctx.lineWidth = bw;
      roundRectPath(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, r - bw / 2);
      ctx.stroke();
    }
    // Ring drawn with box-shadow: 0 0 0 <spread> <color>.
    const ring = cs.boxShadow.match(/(rgba?\([^)]*\)|#[0-9a-f]+)\s+0px\s+0px\s+0px\s+([\d.]+)px/i);
    if (ring) {
      const s = parseFloat(ring[2]);
      ctx.strokeStyle = ring[1];
      ctx.lineWidth = s;
      roundRectPath(ctx, x - s / 2, y - s / 2, w + s, h + s, r + s / 2);
      ctx.stroke();
    }
  }

  /** Legend below the chart, drawn at its on-screen layout. `ox`, `oy`: position of the chart's top-left corner. */
  function drawLegend(ctx, ox, oy, k) {
    const chartRect = els.chartSvg.getBoundingClientRect();
    const box = els.legend.getBoundingClientRect();
    const dx = ox - chartRect.left;
    const dy = oy - chartRect.top;
    const lcs = getComputedStyle(els.legend);
    const sep = parseFloat(lcs.borderTopWidth) || 0;
    if (sep) {
      ctx.fillStyle = lcs.borderTopColor;
      ctx.fillRect(box.left + dx, box.top + dy, box.width, sep);
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    els.legend.querySelectorAll('li').forEach((li) => {
      if (li.hidden) return;
      for (const node of li.childNodes) {
        if (node.nodeType === 3) {
          if (!node.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const rr = range.getBoundingClientRect();
          const cs = getComputedStyle(li);
          ctx.font = cssFont(cs);
          ctx.fillStyle = cs.color;
          ctx.fillText(node.textContent.trim(), rr.left + dx, rr.top + rr.height / 2 + dy);
        } else if (node.classList.contains('sw')) {
          const rr = node.getBoundingClientRect();
          drawSwatch(ctx, node, rr.left + dx, rr.top + dy, rr.width, rr.height);
        } else if (node.classList.contains('lg-sym')) {
          const rr = node.getBoundingClientRect();
          const cs = getComputedStyle(node);
          ctx.save();
          ctx.font = cssFont(cs);
          ctx.fillStyle = cs.color;
          const sh = cs.textShadow.match(/(rgba?\([^)]*\))\s+0px\s+0px\s+([\d.]+)px/);
          if (sh) { ctx.shadowColor = sh[1]; ctx.shadowBlur = parseFloat(sh[2]) * k; }
          ctx.fillText(node.textContent, rr.left + dx, rr.top + rr.height / 2 + dy);
          ctx.restore();
        }
      }
    });
  }

  /** Chart PNG: header (title, place, axis note), the chart as shown and its legend. */
  async function renderChartPng() {
    const g = state.geom;
    const data = state.data;
    const tr = t();
    const P = PNG_PAD;
    const W = g.W + 2 * P;
    const k = Math.max(2, PNG_MIN_WIDTH / W);
    const headH = 64;
    const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(chartSvgMarkup(k)));

    // Hide the "Today" legend entry while the legend is measured and drawn, so the
    // remaining entries close up. Everything up to the restore runs synchronously,
    // so the page never paints the change.
    const todayItem = els.legend.querySelector('.sw-today')?.closest('li');
    const todayHidden = todayItem ? todayItem.hidden : true;
    if (todayItem) todayItem.hidden = true;
    try {
      return drawChartPng(img, { g, data, tr, P, W, k, headH });
    } finally {
      if (todayItem) todayItem.hidden = todayHidden;
    }
  }

  /** Compose the chart PNG on a canvas (synchronous part of renderChartPng). */
  function drawChartPng(img, { g, data, tr, P, W, k, headH }) {
    const chartRect = els.chartSvg.getBoundingClientRect();
    const legendH = els.legend.getBoundingClientRect().bottom - chartRect.bottom;
    const H = P + headH + g.H + legendH + P;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    const ctx = canvas.getContext('2d');
    ctx.scale(k, k);
    const css = getComputedStyle(root);
    const color = (name) => css.getPropertyValue(name).trim();
    const font = getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = color('--surface');
    ctx.fillRect(0, 0, W, H);

    // Header: title; place name, coordinates and zone; note about the time axes.
    const x0 = P + 4;
    const maxW = W - 2 * x0;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = `650 18px ${font}`;
    ctx.fillStyle = color('--text');
    ctx.fillText(tr.chartTitle(state.year), x0, P + 17);

    const name = activePlace() ? currentPlaceName() : '';
    const coords = `${fmtCoord(data.lat, 'N', 'S')}, ${fmtCoord(data.lon, 'E', 'W')}`;
    const zone = data.tz.startsWith('Etc/') ? tr.nauticalZone : data.tz.replace(/_/g, ' ');
    let x = x0;
    const y2 = P + 39;
    ctx.font = `600 13.5px ${font}`;
    const nameW = name ? ctx.measureText(name + '  ').width : 0;
    ctx.font = `450 13.5px ${font}`;
    let rest = `${coords} · ${zone}`;
    if (nameW + ctx.measureText(rest).width > maxW) rest = coords;
    if (name) {
      ctx.font = `600 13.5px ${font}`;
      ctx.fillStyle = color('--text');
      ctx.fillText(name, x, y2);
      x += nameW;
    }
    ctx.font = `450 13.5px ${font}`;
    ctx.fillStyle = color('--muted');
    ctx.fillText(rest, x, y2);

    ctx.font = `450 12px ${font}`;
    let sub = els.chartSub.textContent.replace(/\s+/g, ' ').trim();
    if (ctx.measureText(sub).width > maxW) sub = els.chartSub.innerText.replace(/\s+/g, ' ').trim();
    ctx.fillText(sub, x0, P + 58);

    // Chart, then the legend in its on-screen layout.
    const cy = P + headH;
    ctx.drawImage(img, P, cy, g.W, g.H);
    drawLegend(ctx, P, cy, k);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))), 'image/png');
    });
  }

  let saveTimer = 0;

  async function saveChartPng() {
    const btn = els.saveChart;
    if (btn.disabled || !state.geom || !state.data) return;
    btn.disabled = true;
    try {
      const blob = await renderChartPng();
      const c = (v, pos, neg) => `${Math.abs(v).toFixed(2)}${v >= 0 ? pos : neg}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hourglass-chart-${state.year}-${c(state.lat, 'N', 'S')}-${c(state.lon, 'E', 'W')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      btn.classList.add('saved');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => btn.classList.remove('saved'), 1400);
    } catch (err) {
      console.error(err);
    } finally {
      btn.disabled = false;
    }
  }

  /* ============================================================
     Init
     ============================================================ */

  function init() {
    initMap();

    const fromHash = parseHash();
    if (fromHash) {
      state.lat = fromHash.lat;
      state.lon = fromHash.lon;
    }
    state.data = computeData(state.lat, state.lon, state.year);

    scheduleSky();
    applyLang();
    updateMapScale();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleSky();
    });

    els.langSwitch.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-lang]');
      if (b) setLang(b.dataset.lang);
    });
    els.themeToggle.addEventListener('click', () => {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
    if (window.matchMedia) {
      const mq = matchMedia('(prefers-color-scheme: dark)');
      const onChange = () => { if (!load('hg-theme')) setTheme(mq.matches ? 'dark' : 'light', false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
    }

    els.places.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      const p = PLACES[+b.dataset.i];
      setLocation(p.lat, p.lon != null ? p.lon : state.lon);
    });

    els.copyLink.addEventListener('click', copyLink);
    els.saveChart.addEventListener('click', saveChartPng);
    bindMap();
    bindFolds();
    els.layers.addEventListener('click', (e) => {
      const b = e.target.closest('.switch[data-layer]');
      if (b) toggleLayer(b.dataset.layer);
    });
    els.planetPicks.addEventListener('change', (e) => {
      const box = e.target.closest('input[data-planet]');
      if (!box) return;
      state.planetOn[box.dataset.planet] = box.checked;
      updateLegend();
      renderChart();
    });

    const svg = els.chartSvg;
    svg.addEventListener('pointermove', onChartPointer);
    svg.addEventListener('pointerdown', onChartPointer);
    svg.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hideHover(); });
    document.addEventListener('pointerdown', (e) => {
      if (!els.chart.contains(e.target)) hideHover();
    });

    window.addEventListener('hashchange', () => {
      const h = parseHash();
      if (h && (Math.abs(h.lat - state.lat) > 1e-6 || Math.abs(h.lon - state.lon) > 1e-6)) {
        setLocation(h.lat, h.lon, { hash: false });
      }
    });

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        renderChart();
        updateMapScale();
      });
    });
    ro.observe(els.chart);
    ro.observe(els.map);
  }

  init();
})();
