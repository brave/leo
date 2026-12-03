<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { SvelteHTMLElements } from 'svelte/elements'
  import ProgressRing from '../progress/progressRing.svelte'

  type Href = $$Generic<string | undefined>

  interface CommonNalaLinkProps {
    // Default slot content. Declared so Astro, which checks children against
    // these props, accepts text and elements as children.
    children?: Snippet
    isDisabled?: boolean
    isLoading?: boolean
  }

  type ButtonHTMLAttributes = Pick<
    SvelteHTMLElements['button'],
    'id' | 'class' | 'style' | 'disabled' | 'type' | 'autofocus' | 'name' | 'title' |  'form' | 'formaction' | 'formmethod' | 'formenctype' | 'formtarget' | 'formnovalidate' | 'command' | 'commandfor' | 'popover' | 'popovertarget' | 'popovertargetaction'
  > & {
    [key: `data-${string}`]: string | number | boolean | undefined
    [key: `aria-${string}`]: string | number | boolean | undefined
  };
  type LinkHTMLAttributes = Pick<
    SvelteHTMLElements['a'],
    'id' | 'class' | 'style' | 'target' | 'rel' | 'autofocus' | 'title'
  > & {
    [key: `data-${string}`]: string | number | boolean | undefined
    [key: `aria-${string}`]: string | number | boolean | undefined
  };

  type ButtonProps = CommonNalaLinkProps & {
    href?: never
  } & Partial<ButtonHTMLAttributes>;

  type AnchorProps = CommonNalaLinkProps & {
    href: Href;
    isDisabled?: never;
    isLoading?: never;
  } & Partial<LinkHTMLAttributes>;

  type $$Props = AnchorProps | ButtonProps

  export let href: Href = undefined
  export let isDisabled: boolean = false
  export let isLoading: boolean = false
  export let onClick: (e: MouseEvent) => void = undefined

  /**
   * Where to display the linked URL, when rendering as an anchor (i.e. when
   * href is set). Declared as a prop, rather than being picked up from
   * $$restProps, so that it is forwarded when used as a web component.
   */
  export let target: string | undefined = undefined

  $: tag = href ? 'a' : ('button' as 'a' | 'button')
  $: disabled = !!(isDisabled || (isDisabled as any) === '')
  $: loading = !!(isLoading || (isLoading as any) === '')
</script>

<svelte:element
  this={tag}
  {...$$restProps}
  rel={href && 'noopener'}
  href={href || undefined}
  target={href ? target : undefined}
  class="leoLink"
  class:disabled
  class:loading
  class:hasIcon={loading || $$slots['icon-before'] || $$slots['icon-after']}
  aria-disabled={loading || disabled || undefined}
  on:click={onClick ||
    ((e) => {
      if (loading || disabled) e.preventDefault()
    })}
  disabled={disabled || undefined}
>
  {#if isLoading}
    {#if $$slots.loading}
      <slot name="loading" />
    {:else}
      <slot />
    {/if}
    <ProgressRing />
  {:else}
    <slot name="icon-before" />
    <slot />
    <slot name="icon-after" />
  {/if}
</svelte:element>

<style lang="scss">
  button:where(.leoLink) {
    all: unset;
  }

  a,
  .leoLink {
    --color: var(--leo-link-color, var(--leo-color-text-interactive));
    --hover-color: var(--leo-link-hover-color, var(--leo-color-primary-60));
    --visited-color: var(--leo-link-visited-color, var(--leo-color-pink-50));
    --disabled-color: var(
      --leo-link-disabled-color,
      var(--leo-color-text-disabled)
    );
    --focus-color: var(--leo-link-focus-color, var(--color));
    --focus-shadow: var(--leo-link-focus-shadow, var(--leo-effect-focus-state));
    --leo-icon-color: var(--leo-link-icon-color, currentColor);
    --leo-icon-size: var(--leo-link-icon-size, 1.3em);
    --leo-progressring-size: var(--leo-icon-size);
    --leo-progressring-color: var(--leo-icon-color);

    color: var(--color);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    text-decoration: underline;

    &:where(.hasIcon) {
      vertical-align: bottom;
      display: inline-flex;
      align-items: center;
      gap: var(--leo-link-icon-gap, 0.3em);
    }

    &:where(:hover) {
      color: var(--hover-color);
    }

    &:where(:visited:not(:hover)) {
      color: var(--visited-color);
    }

    &:where(:focus-visible:not(.disabled)) {
      color: var(--focus-color);
      outline: none;
      box-shadow: var(--focus-shadow);
      border-radius: var(--leo-radius-xs);
    }

    &:where(.disabled) {
      color: var(--disabled-color);
      pointer-events: none;
    }

    &:where(.loading) {
      opacity: 0.75;
      pointer-events: none;

      .content {
        display: contents;
      }
    }
  }
</style>
