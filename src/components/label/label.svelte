<script context="module" lang="ts">
  import {
    colorPalettes,
    type ColorPalette
  } from '../../../tokens/css/colorPalettes'

  // Generated from the tokens, so every palette with a `--leo-color-<color>-*`
  // variable is a valid color.
  export const colors = colorPalettes
  export type Color = ColorPalette

  export const modes = ['default', 'loud', 'outline'] as const
  export type Mode = (typeof modes)[number]
</script>

<script lang="ts">
  export let mode: Mode = 'default'
  export let color: Color = 'neutral'

  $: background =
    mode === 'default'
      ? `var(--leo-color-${color}-10)`
      : mode === 'loud'
        ? `var(--leo-color-${color}-40)`
        : 'transparent'

  // Matches Figma, where the secondary outline label uses a darker step.
  $: outline = `var(--leo-color-${color}-${color === 'secondary' ? 60 : 50})`

  $: text =
    mode === 'default'
      ? `var(--leo-color-${color}-60)`
      : mode === 'loud'
        ? `var(--leo-color-white)`
        : outline

  $: border = mode === 'outline' ? outline : `transparent`
</script>

<div
  class="leo-label"
  style:background
  style:color={text}
  style:border="1px solid {border}"
>
  <slot name="icon-before" />
  <div class="content">
    <slot>Label</slot>
  </div>
  <slot name="icon-after" />
</div>

<style lang="scss">
  :host {
    display: inline-block;
  }

  .leo-label {
    --icon-size: var(--leo-label-icon-size, 14px);
    --font-text: var(--leo-label-font-text, var(--leo-font-components-label));
    --padding: var(--leo-label-padding, 0 var(--leo-spacing-s));
    --radius: var(--leo-label-radius, 6px);

    --leo-icon-size: var(--icon-size);

    display: inline-flex;
    flex-direction: row;
    gap: var(--leo-spacing-xs);
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;
    border-radius: var(--radius);
    padding: var(--padding);
    font: var(--font-text);
    height: var(--leo-icon-m);
    text-transform: var(--leo-label-capitalization, none);
  }

  .content {
    padding: 0 var(--leo-spacing-xs);
  }
</style>
