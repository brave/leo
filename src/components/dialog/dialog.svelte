<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { scale } from 'svelte/transition'
  import Button from '../button/button.svelte'
  import Icon from '../icon/icon.svelte'
  import { prefersReducedMotion } from '../prefersReducedMotion'

  // `children` is the default slot's content, which svelte-package types as
  // `any`. The element's own `children` (a snippet) would make Astro reject text.
  type $$Props = Omit<
    Partial<SvelteHTMLElements['dialog']>,
    'open' | 'children'
  > & {
    isOpen?: boolean
    modal?: boolean
    showClose?: boolean
    showBack?: boolean
    escapeCloses?: boolean
    backdropClickCloses?: boolean
    animate?: boolean
    onClose?: () => void
    onBack?: () => void
  }

  export let isOpen = false
  export let modal = true
  export let showClose = false
  export let showBack = false
  export let escapeCloses = true
  export let backdropClickCloses = true
  export let animate = true

  export let onClose: () => void = undefined
  export let onBack: () => void = undefined

  let dialog: HTMLDialogElement

  // In the web component and React builds, `autofocus` on a slotted Nala
  // component sits on the custom element's host, which isn't focusable itself,
  // so showModal() skips it and focuses the close button or the first
  // focusable element instead.
  const collectAutofocus = (element: Element): Element[] => {
    if (element instanceof HTMLSlotElement) {
      const nodes =
        element.assignedNodes({ flatten: true }).length > 0
          ? element.assignedElements({ flatten: true })
          : Array.from(element.children)
      return nodes.flatMap(collectAutofocus)
    }
    return [
      ...(element.matches('[autofocus]') ? [element] : []),
      ...Array.from(element.children).flatMap(collectAutofocus)
    ]
  }

  const focusSlottedAutofocus = () => {
    const candidates = Array.from(dialog.querySelectorAll('slot')).flatMap(
      collectAutofocus
    )

    for (const candidate of candidates) {
      ;(candidate as HTMLElement).focus?.()
      // Not `:focus`, which matches nothing while the page itself is unfocused.
      const root = candidate.getRootNode() as Document | ShadowRoot
      if (root.activeElement === candidate) return
    }
  }

  $: {
    if (isOpen && !dialog?.open && dialog?.isConnected) {
      dialog.showModal()
      focusSlottedAutofocus()
    }
  }

  const hasHeader = showBack || $$slots.title || $$slots.subtitle

  const close = () => {
    isOpen = false
    onClose?.()
  }

  // Re-read on each open so OS preference changes mid-session are honored.
  $: dialogTransition = {
    duration: animate
      ? parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            prefersReducedMotion() ? '--leo-duration-xs' : '--leo-duration-s'
          )
        )
      : 0,
    start: prefersReducedMotion() ? 1 : 0.95,
    opacity: 0
  }
</script>

{#if isOpen}
  <dialog
    transition:scale={dialogTransition}
    {...$$restProps}
    class="leo-dialog"
    class:modal
    class:hasHeader
    class:hasActions={$$slots.actions}
    bind:this={dialog}
    on:close={close}
    on:cancel={(e) => {
      // We handle the modal being opened by adding/removing from the DOM - this
      // let's the animations work properly.
      e.preventDefault()

      if (escapeCloses) close()
    }}
  >
    {#if hasHeader}
      <header>
        {#if showClose}
          <div class="close-button">
            <Button kind="plain-faint" fab onClick={close}>
              <Icon name="close" />
            </Button>
          </div>
        {/if}
        {#if showBack || $$slots.title}
          <div class="title-row">
            {#if showBack}
              <div class="back-button">
                <Button kind="plain-faint" fab onClick={onBack}>
                  <Icon name="arrow-left" />
                </Button>
              </div>
            {/if}
            <div class="title">
              <slot name="title" />
            </div>
          </div>
        {/if}
        {#if $$slots.subtitle}
          <div class="subtitle">
            <slot name="subtitle" />
          </div>
        {/if}
      </header>
    {:else if showClose}
      <div class="close-button">
        <Button kind="plain-faint" fab onClick={close}>
          <Icon name="close" />
        </Button>
      </div>
    {/if}
    <div class="body">
      <slot />
    </div>
    {#if $$slots.actions}
      <div class="actions">
        <slot name="actions" />
      </div>
    {/if}
  </dialog>
{/if}

<svelte:window
  on:click|capture={(e) => {
    if (!dialog || !isOpen || !backdropClickCloses || !dialog.checkVisibility()) return

    // Only a pointer can click the backdrop. Keyboard and programmatic clicks
    // (detail 0) report clientX and clientY as 0, which the bounds check below
    // would read as outside the dialog.
    if (e.detail === 0) return

    const rect = dialog.getBoundingClientRect()
    const clickedOutside =
      e.clientX < rect.x ||
      e.clientY < rect.y ||
      e.clientX > rect.x + rect.width ||
      e.clientY > rect.y + rect.height
    if (clickedOutside) {
      close()
    }
  }}
/>

<style lang="scss">
  .leo-dialog {
    --padding: var(--leo-dialog-padding, var(--leo-spacing-2xl));
    --border-radius: var(--leo-dialog-border-radius, var(--leo-radius-xl));
    --background: var(
      --leo-dialog-background,
      var(--leo-color-container-background)
    );
    --color: var(--leo-dialog-color, var(--leo-color-text-primary));

    --backdrop-background: var(
      --leo-dialog-backdrop-background,
      var(--leo-color-dialogs-scrim-background)
    );
    --backdrop-filter: var(--leo-dialog-backdrop-filter);

    position: fixed;
    margin: auto;
    border: none;
    display: grid;
    align-content: start;

    width: calc(100% - var(--leo-spacing-m) * 2);
    max-width: var(--leo-dialog-width, 374px);

    border-radius: var(--border-radius);
    outline: none;

    color: var(--color);

    padding: 0;
    background: transparent;
    box-shadow: var(--leo-effect-elevation-05);

    &::backdrop {
      background: var(--backdrop-background);
      backdrop-filter: var(--backdrop-filter);
      transition: opacity var(--leo-duration-xs) var(--leo-easing-out),
                  backdrop-filter var(--leo-duration-xs) var(--leo-easing-out);
    }
  }

  .leo-dialog.hasHeader {
    grid-template-rows: auto auto;
  }

  /** Since Svelte 4 doesn't support conditional slots in the consumer,
   * we only want to account for actions if there's actually content in the slot
   * however for webcomponents, we don't need to check for this, so we special
   * case the selector with :host. */
  :host .leo-dialog.hasActions,
  .leo-dialog.hasActions:has(:global([slot=actions]:not(:empty))) {
    grid-template-rows: auto auto;
  }

  :host .leo-dialog.hasHeader.hasActions,
  .leo-dialog.hasHeader.hasActions:has(.actions :global([slot=actions]:not(:empty))) {
    grid-template-rows: auto auto auto;
  }

  .leo-dialog:not(.modal) {
    box-shadow: var(--leo-effect-elevation-04);
    border: 1px solid var(--leo-color-divider-subtle);
    &::backdrop {
      display: none;
    }
  }

  .leo-dialog header {
    background: var(--background);
    padding: var(--padding);
    position: sticky;
    top: 0;
    z-index: 1;

    border-bottom: 1px solid transparent;

    @supports (animation-timeline: scroll()) {
      animation-timeline: scroll();
      animation-range: 0px var(--leo-spacing-6xl);
      animation-name: header-scroll-border;
      animation-duration: 1ms;
      animation-fill-mode: forwards;
    }
  }

  @keyframes header-scroll-border {
    from {
      border-bottom-color: transparent;
    }
    to {
      border-bottom-color: var(--leo-color-divider-subtle);
    }
  }

  .leo-dialog .title {
    font: var(--leo-font-heading-h2);
  }

  .leo-dialog .close-button {
    position: absolute;
    inset-inline-end: var(--leo-spacing-xl);
    top: var(--leo-spacing-xl);
  }

  /* No header: keep the close control pinned while the dialog scrolls. */
  .leo-dialog > .close-button {
    position: sticky;
    z-index: 2;
    justify-self: end;
    margin-inline-end: var(--leo-spacing-xl);
    height: 0;
    overflow: visible;
  }

  .leo-dialog {
    .close-button,
    .back-button {
      --leo-button-padding: var(--leo-spacing-s);

      flex: 0;
      z-index: 2;
    }
  }

  .leo-dialog .subtitle {
    font: var(--leo-font-heading-h4);
  }

  .leo-dialog .body {
    background: var(--background);
    color: var(--leo-color-text-secondary);
    font: var(--leo-font-default-regular);
    padding: var(--padding);
  }

  .leo-dialog.hasHeader .body {
    padding-top: 0;
  }

  :host .leo-dialog .actions .body,
  // The `:has()` is moved onto `.body` (rather than `.leo-dialog`) so that no descendant
  // selector follows the `:has()`. jsdom's nwsapi selector engine fails to parse selectors
  // of the form `<X>:has(...) <Y>:where(...)` that Svelte 5 generates for scoped CSS.
  .leo-dialog.hasActions .body:has(~ .actions :global([slot=actions]:not(:empty))) {
    padding-bottom: 0;
  }

  :host .leo-dialog .actions,
  .leo-dialog .actions:has(:global([slot=actions]:not(:empty))) {
    background: var(--background);
    padding: var(--padding);
    position: sticky;
    bottom: 0;
    z-index: 1;

    border-top: 1px solid transparent;

    @supports (animation-timeline: scroll()) {
      animation-timeline: scroll();
      animation-range: 0% 100%;
      animation-name: actions-scroll-border;
      animation-duration: 1ms;
      animation-fill-mode: none;
    }
  }

  @keyframes actions-scroll-border {
    from {
      border-top-color: var(--leo-color-divider-subtle);
    }
    to {
      border-top-color: transparent;
    }
  }

  /** The below :global selectors are so that Svelte doesn't remove the classes
    * at compile time (as the slotted content is put in via the parent).
    * Note: We have to handle the case where we're in a web component (via the
    * ::slotted selector) and the case where we're in a Svelte component (via
    * the [slot='actions'] selector).
    *
    * The :global selector doesn't seem to be able to handle nesting, so we have
    * two separate selectors for mobile & non-mobile layouts */
  .leo-dialog .actions :global(::slotted(*)),
  .leo-dialog .actions :global([slot='actions']:not(:empty)) {
    display: flex;
    gap: var(--leo-spacing-m);
    flex-direction: column;
    align-items: stretch;
    justify-content: end;
  }

  @media (orientation: portrait) {
    :global(.leo-dialog .actions ::slotted(*)),
    :global(.leo-dialog .actions div[slot='actions']) {
      flex-direction: column;
      align-items: stretch;
    }
  }

  .leo-dialog .title-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: stretch;
    gap: var(--leo-spacing-l);
  }

  @media (min-width: 480px) and (min-height: 480px) {
    .leo-dialog {
      --padding: var(--leo-dialog-padding, var(--leo-spacing-3xl));
      max-width: var(--leo-dialog-width, 500px);
    }

    :global(.leo-dialog .actions ::slotted(*)),
    :global(.leo-dialog [slot='actions']:not(:empty)) {
      flex-direction: row;
      align-items: center;
      justify-content: end;
    }
  }

  @media (orientation: landscape) {
    .leo-dialog {
      max-width: var(--leo-dialog-width, 520px);
    }
  }
</style>
