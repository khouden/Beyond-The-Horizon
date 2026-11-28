/**
 * Formatting helpers that convert internal SI values into human-readable
 * displays for scientific measurement panels and annotations.
 */

export function formatLengthSI(meters: number, decimals = 2): string {
  if (!Number.isFinite(meters)) return "—";
  const abs = Math.abs(meters);
  const sign = meters < 0 ? "−" : "";

  if (abs === 0) return "0 m";
  if (abs < 0.01) {
    return `${sign}${(abs * 1000).toFixed(decimals)} mm`;
  }
  if (abs < 1) {
    return `${sign}${(abs * 100).toFixed(decimals)} cm`;
  }
  if (abs < 1000) {
    return `${sign}${abs.toFixed(abs >= 100 ? Math.min(1, decimals) : decimals)} m`;
  }
  const km = abs / 1000;
  if (km >= 1000) {
    return `${sign}${Math.round(km).toLocaleString("en-US")} km`;
  }
  return `${sign}${km.toFixed(km >= 100 ? 1 : decimals)} km`;
}

export function formatAngleDeg(degrees: number, decimals = 2): string {
  if (!Number.isFinite(degrees)) return "—";
  return `${degrees.toFixed(decimals)}°`;
}

export function formatCoordinates(latDeg: number, lonDeg: number, decimals = 2): string {
  if (!Number.isFinite(latDeg) || !Number.isFinite(lonDeg)) return "—";
  const latHem = latDeg >= 0 ? "N" : "S";
  const lonHem = lonDeg >= 0 ? "E" : "W";
  return `${Math.abs(latDeg).toFixed(decimals)}° ${latHem}, ${Math.abs(lonDeg).toFixed(decimals)}° ${lonHem}`;
}

export function formatHoursToClock(hours: number): string {
  if (!Number.isFinite(hours)) return "—";
  const normalized = ((hours % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60) % (24 * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatDurationHours(hours: number): string {
  if (!Number.isFinite(hours)) return "—";
  const clamped = Math.max(0, Math.min(24, hours));
  const h = Math.floor(clamped);
  const m = Math.round((clamped - h) * 60);
  if (m === 60) return `${h + 1}h 00m`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function formatAcceleration(mps2: number, decimals = 2): string {
  if (!Number.isFinite(mps2)) return "—";
  return `${mps2.toFixed(decimals)} m/s²`;
}

export function formatScientificRatio(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return "—";
  if (ratio < 1000) return `${ratio.toFixed(1)} : 1`;
  const exp = Math.floor(Math.log10(ratio));
  const mantissa = ratio / Math.pow(10, exp);
  return `${mantissa.toFixed(2)} × 10^${exp} : 1`;
}
