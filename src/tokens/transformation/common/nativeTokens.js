/**
 * Shared helpers for the number and motion tokens exported to the native
 * platforms (Android and iOS). Web has its own transforms for these.
 */

// Number groups that are platform-agnostic sizes, in dp/pt. The other `number`
// tokens are left out: typography sizes are covered by the font styles, and
// `color.*.material.blur-*` values change with the theme.
export const sizeGroups = ['spacing', 'radius', 'icon', 'elevation']

// Number groups that only make sense on a single platform.
export const platformSizeGroups = {
  android: ['android']
}

/**
 * @param {any} token
 * @param {string[]} groups
 */
export const isSizeToken = (token, groups = sizeGroups) =>
  token.type === 'number' && groups.includes(token.path[0])

export const isDurationToken = (token) => token.type === 'custom-duration'

export const isEasingToken = (token) => token.type === 'custom-easing'

/**
 * Parses a duration such as `100ms` or `0.1s` into whole milliseconds.
 * @param {any} token
 * @returns {number}
 */
export const durationToMs = (token) => {
  const match = /^\s*(\d+(?:\.\d+)?)\s*(ms|s)\s*$/.exec(String(token.value))
  if (!match) {
    throw new Error(
      `Unsupported duration "${token.value}" in ${token.path.join('.')}`
    )
  }
  const value = Number(match[1])
  return Math.round(match[2] === 's' ? value * 1000 : value)
}

/**
 * Parses `cubic-bezier(x1, y1, x2, y2)` into its four control points.
 * @param {any} token
 * @returns {[number, number, number, number]}
 */
export const easingToControlPoints = (token) => {
  const match = /^\s*cubic-bezier\(([^)]*)\)\s*$/.exec(String(token.value))
  const points = match?.[1].split(',').map((p) => Number(p.trim()))
  if (!points || points.length !== 4 || points.some(Number.isNaN)) {
    throw new Error(
      `Unsupported easing "${token.value}" in ${token.path.join('.')}`
    )
  }
  return points
}

/**
 * The token's name without its group, e.g. `2xl` for `spacing.2xl`.
 * @param {any} token
 */
export const tokenKey = (token) => token.path.slice(1).join('-')

/**
 * Android resource name, e.g. `spacing_2xl`, `easing_in_out_back`.
 * @param {any} token
 */
export const androidResourceName = (token) =>
  token.path.join('_').replace(/[-\s]/g, '_').toLowerCase()
