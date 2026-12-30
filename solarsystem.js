/*
 * Solar position and rise/set calculations, plus low-precision Moon and planet positions.
 * Based on the NOAA Solar Calculator and Jean Meeus, "Astronomical Algorithms"
 * (Moon: main periodic terms of chapter 47, accuracy about 0.1 degree).
 * Planets: NASA/JPL "Approximate Positions of the Planets", Keplerian elements
 * valid 1800-2050 (E. M. Standish), accuracy better than one arcminute.
 * Accuracy: about one minute for latitudes within the polar circles,
 * lower close to polar day / polar night transitions.
 *
 * All times are JavaScript timestamps (ms since 1970-01-01 UTC).
 * Angles in degrees unless stated otherwise.
 */
(function (global) {
  'use strict';

  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;
  const DAY_MS = 86400000;
  const MIN_MS = 60000;

  /** Altitude thresholds (degrees) for sunrise/sunset and twilights. */
  const THRESHOLDS = [-0.833, -6, -12, -18];

  function julianCentury(ms) {
    const jd = ms / DAY_MS + 2440587.5;
    return (jd - 2451545) / 36525;
  }

  /**
   * Solar declination (radians) and equation of time (minutes) at a moment.
   */
  function solarParams(ms) {
    const T = julianCentury(ms);
    const L0 = ((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360 + 360) % 360;
    const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const Mr = M * RAD;
    const C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
      Math.sin(3 * Mr) * 0.000289;
    const trueLong = L0 + C;
    const omega = (125.04 - 1934.136 * T) * RAD;
    const lambda = (trueLong - 0.00569 - 0.00478 * Math.sin(omega)) * RAD;
    const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    const eps = (eps0 + 0.00256 * Math.cos(omega)) * RAD;
    const decl = Math.asin(Math.sin(eps) * Math.sin(lambda));

    const y = Math.tan(eps / 2) ** 2;
    const L0r = L0 * RAD;
    const eot = 4 * DEG * (
      y * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * y * y * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr)
    );
    return { decl, eot, eclLon: lambda * DEG };
  }

  /** Keep latitude away from the exact poles (cos(lat) = 0). */
  function safeLat(lat) {
    return Math.max(-89.9999, Math.min(89.9999, lat));
  }

  /** Subsolar point at a moment: { lat, lon } in degrees. */
  function subsolarPoint(ms) {
    const { decl, eot } = solarParams(ms);
    const utcMin = ((ms % DAY_MS) + DAY_MS) % DAY_MS / MIN_MS;
    let lon = (720 - utcMin - eot) / 4;
    lon = ((lon + 540) % 360) - 180;
    return { lat: decl * DEG, lon };
  }

  /** Solar noon (ms) at longitude `lon` nearest to the moment `ms`. */
  function solarNoonNear(ms, lon) {
    const day0 = Math.floor(ms / DAY_MS) * DAY_MS;
    let best = null;
    for (let k = -1; k <= 1; k++) {
      const dayStart = day0 + k * DAY_MS;
      let t = dayStart + (720 - 4 * lon) * MIN_MS;
      for (let i = 0; i < 2; i++) {
        t = dayStart + (720 - 4 * lon - solarParams(t).eot) * MIN_MS;
      }
      if (best === null || Math.abs(t - ms) < Math.abs(best - ms)) best = t;
    }
    return best;
  }

  /**
   * Time when the sun crosses altitude `h0` before (dir = -1) or after
   * (dir = +1) the given solar noon.
   * Returns { t } or { state: 'above' | 'below' } when the sun stays
   * above / below that altitude for the whole day.
   */
  function crossing(noonMs, lat, h0, dir) {
    const phi = safeLat(lat) * RAD;
    const sinH0 = Math.sin(h0 * RAD);
    let t = noonMs;
    let result = null;
    for (let i = 0; i < 3; i++) {
      const { decl } = solarParams(t);
      const cosH = (sinH0 - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
      if (cosH > 1) { result = { state: 'below' }; break; }
      if (cosH < -1) { result = { state: 'above' }; break; }
      const H = Math.acos(cosH) * DEG;
      t = noonMs + dir * H * 4 * MIN_MS;
      result = { t };
    }
    return result;
  }

  /** Sun altitude (degrees) at a place and moment; used for the map terminator. */
  function altitudeFactory(ms) {
    const sub = subsolarPoint(ms);
    const sd = Math.sin(sub.lat * RAD);
    const cd = Math.cos(sub.lat * RAD);
    return function (lat, lon) {
      const phi = lat * RAD;
      const H = (lon - sub.lon) * RAD;
      return Math.asin(Math.sin(phi) * sd + Math.cos(phi) * cd * Math.cos(H)) * DEG;
    };
  }

  const norm360 = (a) => ((a % 360) + 360) % 360;
  const norm180 = (a) => norm360(a + 180) - 180;

  /**
   * Moon at a moment: sublunar point { lat, lon } (degrees), illuminated
   * fraction (0..1) and whether it is waxing.
   */
  function moonPosition(ms) {
    const jd = ms / DAY_MS + 2440587.5;
    const T = (jd - 2451545) / 36525;
    const Lp = norm360(218.3164477 + 481267.88123421 * T);
    const D = norm360(297.8501921 + 445267.1114034 * T) * RAD;
    const M = norm360(357.5291092 + 35999.0502909 * T) * RAD;
    const Mp = norm360(134.9633964 + 477198.8675055 * T) * RAD;
    const F = norm360(93.2720950 + 483202.0175233 * T) * RAD;
    const sin = Math.sin;
    const cos = Math.cos;

    const lon = Lp +
      6.288774 * sin(Mp) +
      1.274027 * sin(2 * D - Mp) +
      0.658314 * sin(2 * D) +
      0.213618 * sin(2 * Mp) -
      0.185116 * sin(M) -
      0.114332 * sin(2 * F) +
      0.058793 * sin(2 * D - 2 * Mp) +
      0.057066 * sin(2 * D - M - Mp) +
      0.053322 * sin(2 * D + Mp) +
      0.045758 * sin(2 * D - M) -
      0.040923 * sin(M - Mp) -
      0.034720 * sin(D) -
      0.030383 * sin(M + Mp);
    const lat =
      5.128122 * sin(F) +
      0.280602 * sin(Mp + F) +
      0.277693 * sin(Mp - F) +
      0.173237 * sin(2 * D - F) +
      0.055413 * sin(2 * D - Mp + F) +
      0.046271 * sin(2 * D - Mp - F) +
      0.032573 * sin(2 * D + F);
    const distKm = 385000.56 - 20905.355 * cos(Mp) - 3699.111 * cos(2 * D - Mp) -
      2955.968 * cos(2 * D) - 569.925 * cos(2 * Mp);

    // Ecliptic -> equatorial.
    const eps = (23.4392911 - 0.0130042 * T) * RAD;
    const l = lon * RAD;
    const b = lat * RAD;
    const ra = Math.atan2(sin(l) * cos(eps) - Math.tan(b) * sin(eps), cos(l)) * DEG;
    const dec = Math.asin(sin(b) * cos(eps) + cos(b) * sin(eps) * sin(l)) * DEG;

    // Phase from the Sun-Moon elongation.
    const sunLon = solarParams(ms).eclLon;
    const dLon = (lon - sunLon) * RAD;
    const psi = Math.acos(cos(b) * cos(dLon));
    const sunKm = 149597870.7;
    const i = Math.atan2(sunKm * sin(psi), distKm - sunKm * cos(psi));
    const fraction = (1 + cos(i)) / 2;

    return {
      lat: dec,
      lon: norm180(ra - gmst(ms)),
      ra: norm360(ra),
      fraction,
      waxing: sin(dLon) > 0,
    };
  }

  /** Greenwich mean sidereal time (degrees) at a moment. */
  function gmst(ms) {
    const d = ms / DAY_MS + 2440587.5 - 2451545;
    const T = d / 36525;
    return norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - T * T * T / 38710000);
  }

  /* ---------- Planets ---------- */

  // [a (AU), e, I, L, long. perihelion, long. ascending node] at J2000 and their rates per century.
  const PLANET_ELEMENTS = {
    mercury: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593],
      [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
    venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255],
      [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
    earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0],
      [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0]],
    mars: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
      [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
    jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
      [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
    saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
      [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
  };
  const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];

  /** Heliocentric ecliptic (J2000) coordinates [x, y, z] in AU. */
  function heliocentric(key, T) {
    const [el, rate] = PLANET_ELEMENTS[key];
    const a = el[0] + rate[0] * T;
    const e = el[1] + rate[1] * T;
    const I = (el[2] + rate[2] * T) * RAD;
    const L = el[3] + rate[3] * T;
    const peri = el[4] + rate[4] * T;
    const node = el[5] + rate[5] * T;
    const w = (peri - node) * RAD;
    const O = node * RAD;
    const M = norm180(L - peri) * RAD;
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return [
      (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
      (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
      sw * sI * xp + cw * sI * yp,
    ];
  }

  /**
   * Geocentric positions of the naked-eye planets at a moment:
   * { mercury: { ra, dec, elong }, ... } in degrees (equinox of date).
   * `elong` is the angular distance from the Sun.
   */
  function planetPositions(ms) {
    const T = julianCentury(ms);
    const earth = heliocentric('earth', T);
    const eps = (23.4392911 - 0.0130042 * T) * RAD;
    const precession = 1.396971 * T; // general precession in longitude since J2000 (deg)
    const sunLon = norm360(Math.atan2(-earth[1], -earth[0]) * DEG + precession);
    const out = {};
    for (const key of PLANETS) {
      const p = heliocentric(key, T);
      const x = p[0] - earth[0];
      const y = p[1] - earth[1];
      const z = p[2] - earth[2];
      const lon = (Math.atan2(y, x) * DEG + precession) * RAD;
      const lat = Math.atan2(z, Math.hypot(x, y));
      const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)) * DEG;
      const dec = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon)) * DEG;
      const elong = Math.acos(Math.cos(lat) * Math.cos(lon - sunLon * RAD)) * DEG;
      out[key] = { ra: norm360(ra), dec, elong };
    }
    return out;
  }

  global.SolarSystem = {
    THRESHOLDS,
    DAY_MS,
    MIN_MS,
    solarParams,
    subsolarPoint,
    solarNoonNear,
    crossing,
    altitudeFactory,
    moonPosition,
    gmst,
    PLANETS,
    planetPositions,
  };
})(typeof window !== 'undefined' ? window : globalThis);
