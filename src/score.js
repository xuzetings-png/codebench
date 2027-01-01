// A ratio of 1 is parity. Each halving adds 10% of the problem's base value.
const positive = (n) => Number.isFinite(n) && n > 0
export function savings(actual, reference) {
  return positive(actual) && positive(reference) ? Math.max(0, 1 - actual / reference) : 0
}
export function score(p, rows, codeStats = null) {
  const passed = rows.filter((r) => r.ok).length
  const boundary = rows.filter((r) => r.group === 1 && r.ok).length
  const stress = rows.filter((r) => r.group === 2)
  const ms = rows.reduce((n, r) => n + (r.ms || 0), 0)
  const elapsed = stress.reduce((sum, r) => sum + r.ms, 0)
  const baseline = stress.reduce((sum, r) => sum + r.baseline, 0)
  const measured =
    passed === 24 &&
    stress.length === 4 &&
    stress.every(
      (r) => Number.isFinite(r.ms) && r.ms >= 0 && Number.isFinite(r.baseline) && r.baseline >= 0,
    ) &&
    elapsed > 0 &&
    baseline > 0
  const ratio = measured ? elapsed / baseline : null
  // A 23/24 submission can earn 86.875%. Keep full passes above that even
  // when both costs are very large. Missing measurements are neutral.
  const speedDelta =
    !measured || elapsed === baseline
      ? 0
      : elapsed < baseline
        ? 0.1 * (Math.log2(baseline) - Math.log2(elapsed))
        : -0.08 * savings(baseline, elapsed)
  const peak = (k) =>
    stress.length === 4 && stress.every((r) => positive(r[k])) ? Math.max(...stress.map((r) => r[k])) : null
  const peakBytes = peak('peakBytes')
  const referenceBytes = peak('referenceBytes')
  const eligible = passed === 24
  const rewards = {
    speed: p.points * speedDelta,
    memory: eligible
      ? p.points * (0.1 * savings(peakBytes, referenceBytes) - 0.05 * savings(referenceBytes, peakBytes))
      : 0,
    concise: eligible
      ? p.points * 0.05 * savings(codeStats?.measured?.units, codeStats?.reference?.units)
      : 0,
  }
  const parts = [
    (p.points * 0.75 * passed) / 24,
    (p.points * 0.15 * boundary) / 8,
    eligible ? p.points * 0.1 + rewards.speed : 0,
    rewards.memory,
    rewards.concise,
  ]
  const points = Math.round(parts.reduce((a, b) => a + b, 0))
  return {
    id: p.id,
    passed,
    boundary,
    ms,
    ratio,
    parts,
    points,
    rewards,
    codeStats,
    peakBytes,
    referenceBytes,
    bonus: eligible ? points - p.points : 0,
    rows,
  }
}
