import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  androidResourceName,
  easingToControlPoints,
  isEasingToken
} from '../common/nativeTokens'

const outputDirectory = 'interpolator'

const pathInterpolator = (
  token,
  [x1, y1, x2, y2]
) => `<?xml version="1.0" encoding="utf-8"?>
<!--
  Do not edit directly
  ${token.path.join('-')}: ${token.value}
-->
<pathInterpolator xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools"
    tools:ignore="UnusedResources"
    android:controlX1="${x1}"
    android:controlY1="${y1}"
    android:controlX2="${x2}"
    android:controlY2="${y2}" />
`

/**
 * An interpolator's filename is its resource name, so each easing needs a
 * file of its own.
 * @param {any} dictionary
 * @returns {string[]}
 */
export const interpolatorFileNames = (dictionary) =>
  dictionary.allTokens
    .filter(isEasingToken)
    .map((token) => `${androidResourceName(token)}.xml`)
    .sort()

const clearOutputDirectory = (config) => {
  rmSync(path.join(config.buildPath, outputDirectory), {
    recursive: true,
    force: true
  })
}

export default {
  do(dictionary, config) {
    clearOutputDirectory(config)
    mkdirSync(path.join(config.buildPath, outputDirectory), {
      recursive: true
    })

    for (const token of dictionary.allTokens.filter(isEasingToken)) {
      writeFileSync(
        path.join(
          config.buildPath,
          outputDirectory,
          `${androidResourceName(token)}.xml`
        ),
        pathInterpolator(token, easingToControlPoints(token))
      )
    }
  },

  undo(dictionary, config) {
    clearOutputDirectory(config)
  }
}
