import StyleDictionary from 'style-dictionary'
import colorName from './colorName'
import fontSizeToSp from './fontSizeToSp'
import fontStyleFormatter from './formats/fontStyle'
import colorStyleFormatter from './formats/colorStyle'
import dimenStyleFormatter from './formats/dimenStyle'
import nalaDimensFormatter from './formats/nalaDimens'
import nalaIntegersFormatter from './formats/nalaIntegers'
import fontStyleFilter from './filters/fontStyle'
import darkColorFilter from './filters/darkColor'
import lightColorFilter from './filters/lightColor'
import composedColors from './composedColors'
import interpolators from './interpolators'
import sourcesGni from './sourcesGni'

// Transforms
StyleDictionary.registerTransform({
  name: 'android/transformColorName',
  ...colorName
})

StyleDictionary.registerTransform({
  name: 'android/transformFontSizeToSp',
  ...fontSizeToSp
})

// Formats
StyleDictionary.registerFormat({
  name: 'android/formatFontStyle',
  formatter: fontStyleFormatter
})

StyleDictionary.registerFormat({
  name: 'android/formatColorStyle',
  formatter: colorStyleFormatter
})

StyleDictionary.registerFormat({
  name: 'android/formatDimenStyle',
  formatter: dimenStyleFormatter
})

StyleDictionary.registerFormat({
  name: 'android/formatNalaDimens',
  formatter: nalaDimensFormatter
})

StyleDictionary.registerFormat({
  name: 'android/formatNalaIntegers',
  formatter: nalaIntegersFormatter
})

// Filters
StyleDictionary.registerFilter({
  name: 'android/filterFontStyle',
  matcher: fontStyleFilter
})

StyleDictionary.registerFilter({
  name: 'android/filterDarkColor',
  matcher: darkColorFilter
})

StyleDictionary.registerFilter({
  name: 'android/filterLightColor',
  matcher: lightColorFilter
})

StyleDictionary.registerAction({
  name: 'android/composedColors',
  do: composedColors.do,
  undo: composedColors.undo
})

StyleDictionary.registerAction({
  name: 'android/interpolators',
  do: interpolators.do,
  undo: interpolators.undo
})

StyleDictionary.registerAction({
  name: 'android/sourcesGni',
  do: sourcesGni.do,
  undo: sourcesGni.undo
})

// TransformGroup
StyleDictionary.registerTransformGroup({
  name: 'android',
  transforms: StyleDictionary.transformGroup.android.concat([
    'android/transformColorName',
    'android/transformFontSizeToSp'
  ])
})
