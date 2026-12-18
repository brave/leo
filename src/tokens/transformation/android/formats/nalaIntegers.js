import fileHeader from '../../web/fileHeader'
import {
  androidResourceName,
  durationToMs,
  isDurationToken
} from '../../common/nativeTokens'

// Durations are in milliseconds, which is what `android:duration` and
// `Animator.setDuration` expect.
export default ({ dictionary, file }) => {
  const integers = dictionary.allTokens
    .filter(isDurationToken)
    .map(
      (token) =>
        `  <integer name="${androidResourceName(token)}" tools:ignore="UnusedResources">${durationToMs(token)}</integer>`
    )
  return `<?xml version="1.0" encoding="utf-8" ?>
${fileHeader({ file, commentStyle: 'xml' })}
<resources xmlns:tools="http://schemas.android.com/tools">
${integers.join('\n')}
</resources>
`
}
