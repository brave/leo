import fs from 'fs'
import camelCase from 'lodash/camelCase'
import _template from 'lodash/template'
import StyleDictionary from 'style-dictionary'
import { snakeCaseCustom } from '../../utils.js'
import {
  durationToMs,
  easingToControlPoints,
  isDurationToken,
  isEasingToken,
  isSizeToken,
  tokenKey
} from '../common/nativeTokens.js'
import colorsets from './colorsets.js'
import fontStyles from './fontStyles.js'

const swiftKeywords = new Set(['in', 'default', 'case', 'is', 'as', 'for'])

/**
 * A Swift member name for a token, e.g. `inOutBack` for `easing.in-out-back`.
 * Identifiers cannot start with a digit, so `2xl` becomes `xl2`.
 * @param {any} token
 */
const swiftMemberName = (token) => {
  const key = tokenKey(token).replace(/^(\d+)(.+)$/, '$2$1')
  const name = camelCase(key)
  return swiftKeywords.has(name) ? `\`${name}\`` : name
}

const swiftNumber = (value) => {
  if (!Number.isFinite(value)) {
    throw new Error(`Unsupported number ${value}`)
  }
  return String(value)
}

const dimensionTypes = {
  spacing: 'Spacing',
  radius: 'Radius',
  icon: 'IconSize',
  elevation: 'Elevation'
}

export default {
  transform: {},
  format: {},
  action: {
    'ios/colorSets': colorsets,
    'ios/fontStyles': fontStyles
  }
}

StyleDictionary.registerFormat({
  name: 'ios/gradients',
  formatter: ({ dictionary, options, file }) => {
    const template = _template(
      fs.readFileSync(
        new URL('./templates/Gradients.swift.template', import.meta.url)
      )
    )

    const gradients = {
      linear: dictionary.allTokens
        .filter(
          (token) =>
            token.type === 'custom-gradient' &&
            token.value.gradientType === 'linear'
        )
        .map((token) => {
          token.name = camelCase(token.path.pop())
          return token
        })
    }

    return template({ gradients, options, file })
  }
})

StyleDictionary.registerFormat({
  name: 'ios/colorSetAccessors',
  formatter: ({ dictionary, options, file }) => {
    const template = _template(
      fs.readFileSync(
        new URL('./templates/ColorSetAccessors.swift.template', import.meta.url)
      )
    )

    const colors = {}
    dictionary.allTokens
      .filter((token) => token.type === 'color')
      .forEach((token) => {
        if (token.name === 'ColorBlack' || token.name === 'ColorWhite') {
          // The system already provides these and will conflict with the names
          return
        }
        const name = snakeCaseCustom(
          token.path
            .filter(
              (path) => path !== 'dark' && path !== 'light' && path !== 'color'
            )
            .join(' ')
        )
        colors[name] = camelCase(name).replace('_', '') // Xcode 15 accessors generate without underscores
      })
    return template({ colors, options, file })
  }
})

StyleDictionary.registerFormat({
  name: 'ios/nalaNamespace',
  formatter: ({ options, file }) => {
    const template = _template(
      fs.readFileSync(
        new URL('./templates/Nala.swift.template', import.meta.url)
      )
    )
    return template({ options, file })
  }
})

StyleDictionary.registerFormat({
  name: 'ios/dimensions',
  formatter: ({ dictionary, options, file }) => {
    const template = _template(
      fs.readFileSync(
        new URL('./templates/Dimensions.swift.template', import.meta.url)
      )
    )

    const groups = Object.entries(dimensionTypes).map(([group, typeName]) => ({
      typeName,
      tokens: dictionary.allTokens
        .filter((token) => isSizeToken(token, [group]))
        .map((token) => ({
          name: swiftMemberName(token),
          webName: token.path.join('-'),
          value: swiftNumber(token.value)
        }))
    }))

    return template({ groups, options, file })
  }
})

StyleDictionary.registerFormat({
  name: 'ios/motion',
  formatter: ({ dictionary, options, file }) => {
    const template = _template(
      fs.readFileSync(
        new URL('./templates/Motion.swift.template', import.meta.url)
      )
    )

    const durations = dictionary.allTokens
      .filter(isDurationToken)
      .map((token) => ({
        name: swiftMemberName(token),
        webName: token.path.join('-'),
        original: token.value,
        value: swiftNumber(durationToMs(token) / 1000)
      }))

    const easings = dictionary.allTokens.filter(isEasingToken).map((token) => ({
      name: swiftMemberName(token),
      webName: token.path.join('-'),
      original: token.value,
      points: easingToControlPoints(token).map(swiftNumber)
    }))

    return template({ durations, easings, options, file })
  }
})

StyleDictionary.registerAction({
  name: 'ios/colorSets',
  do: colorsets.do,
  undo: colorsets.undo
})
