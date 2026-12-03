/**
 * A semver subset, deliberately small.
 *
 * The only range this plugin must evaluate is upstream REA's own engine
 * declaration (`^22.23.4 || ^24.22.1 || >=26.12.1`) plus whatever a future
 * release puts in the same field. That needs `||`, `^`, `~`, comparators and
 * exact versions — not the rest of semver. Rollup-style "22.x" is accepted too,
 * because people paste those into config files.
 */

/** @param {string} text - a dotted version, possibly with a prerelease tag. */
export function parseVersion(text) {
  const match = String(text).trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:[-+]([0-9A-Za-z.-]+))?$/)
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: match[2] === undefined ? 0 : Number(match[2]),
    patch: match[3] === undefined ? 0 : Number(match[3]),
    prerelease: match[4] ?? '',
    text: String(text).trim(),
  }
}

function compare(left, right) {
  for (const key of ['major', 'minor', 'patch']) {
    if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1
  }
  // A prerelease sorts before the release it precedes.
  if (left.prerelease === right.prerelease) return 0
  if (left.prerelease === '') return 1
  if (right.prerelease === '') return -1
  return left.prerelease < right.prerelease ? -1 : 1
}

function upperBoundFor(base, operator) {
  if (operator === '^') {
    if (base.major > 0) return { major: base.major + 1, minor: 0, patch: 0, prerelease: '', text: '' }
    if (base.minor > 0) return { major: 0, minor: base.minor + 1, patch: 0, prerelease: '', text: '' }
    return { major: 0, minor: 0, patch: base.patch + 1, prerelease: '', text: '' }
  }
  return { major: base.major, minor: base.minor + 1, patch: 0, prerelease: '', text: '' }
}

function satisfiesComparator(version, token) {
  const text = token.trim()
  if (text === '' || text === '*') return true

  const match = text.match(/^(\^|~|>=|<=|>|<|=)?\s*v?(.+)$/)
  if (!match) return false
  const operator = match[1] ?? '='
  const raw = match[2]
  // Wildcards: 22.x / 22.23.x / 22.*
  if (/[xX*]/.test(raw)) {
    const parts = raw.split('.')
    const lower = {
      major: Number(parts[0]) || 0,
      minor: parts[1] === undefined || /[xX*]/.test(parts[1]) ? null : Number(parts[1]),
      patch: 0,
      prerelease: '',
      text: '',
    }
    if (version.major !== lower.major) return false
    if (lower.minor === null) return true
    return version.minor === lower.minor
  }

  const base = parseVersion(raw)
  if (!base) return false

  switch (operator) {
    case '^':
    case '~': {
      if (compare(version, base) < 0) return false
      return compare(version, upperBoundFor(base, operator)) < 0
    }
    case '>=':
      return compare(version, base) >= 0
    case '<=':
      return compare(version, base) <= 0
    case '>':
      return compare(version, base) > 0
    case '<':
      return compare(version, base) < 0
    case '=':
    default:
      return compare(version, base) === 0
  }
}

/**
 * Test a version against a `||`-joined range.
 *
 * @param {string} version - the version under test.
 * @param {string} range - a range such as `^22.23.4 || >=26.12.1`.
 * @returns {{ok: boolean, reason: string}} verdict plus a human sentence.
 */
export function satisfies(version, range) {
  const parsed = parseVersion(version)
  if (!parsed) return { ok: false, reason: `"${version}" is not a version` }
  const alternatives = String(range).split('||').map((part) => part.trim()).filter(Boolean)
  if (alternatives.length === 0) return { ok: true, reason: 'no constraint declared' }

  for (const alternative of alternatives) {
    const comparators = alternative.split(/\s+/).filter(Boolean)
    if (comparators.every((token) => satisfiesComparator(parsed, token))) {
      return { ok: true, reason: `${parsed.text} satisfies ${alternative}` }
    }
  }
  return { ok: false, reason: `${parsed.text} does not satisfy ${range}` }
}

/** Compare two versions; -1, 0 or 1. Useful for "is this REA newer than that". */
export function compareVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (!a || !b) return 0
  return compare(a, b)
}
