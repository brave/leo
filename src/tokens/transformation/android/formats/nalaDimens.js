import fileHeader from '../../web/fileHeader'
import {
  androidResourceName,
  isSizeToken,
  platformSizeGroups,
  sizeGroups
} from '../../common/nativeTokens'

export default ({ dictionary, file }) => {
  const groups = [...sizeGroups, ...platformSizeGroups.android]
  const dimens = dictionary.allTokens
    .filter((token) => isSizeToken(token, groups))
    .map(
      (token) =>
        `  <dimen name="${androidResourceName(token)}" tools:ignore="UnusedResources">${token.value}dp</dimen>`
    )
  return `<?xml version="1.0" encoding="utf-8" ?>
${fileHeader({ file, commentStyle: 'xml' })}
<resources xmlns:tools="http://schemas.android.com/tools">
${dimens.join('\n')}
</resources>
`
}
