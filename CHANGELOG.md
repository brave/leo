# Changelog

All notable changes to `@brave/nala` are documented here. Releases are
normally major-only (1.0.0, 2.0.0, ...); minor or patch releases are rare
exceptions.

## 8.0.0

- chore: Bump node to 26.15.1 ([#1517](https://github.com/brave/leo/pull/1517))
- [Button]: Pick readable text for filled buttons with a custom colour ([#1542](https://github.com/brave/leo/pull/1542))
- feat(tokens): add vertical tab tokens and update spacing scale ([#1545](https://github.com/brave/leo/pull/1545))
- ci: only audit deps when they change, plus a daily scheduled run ([#1540](https://github.com/brave/leo/pull/1540))
- fix: bump glob for GHSA-c6wh-w8c3-cv3g ([#1543](https://github.com/brave/leo/pull/1543))

## 7.0.0

- [Changelog]: Link PR numbers so they're clickable ([#1533](https://github.com/brave/leo/pull/1533))
- chore(deps-dev): bump vite in /examples/example-ui-react ([#1521](https://github.com/brave/leo/pull/1521))
- fix: bump ws and terser for GHSAs ([#1532](https://github.com/brave/leo/pull/1532))
- [Svelte]: Add typed short import paths for Svelte components ([#1531](https://github.com/brave/leo/pull/1531))
- chore(deps): bump cross-spawn from 7.0.6 to 7.1.2 ([#1529](https://github.com/brave/leo/pull/1529))
- Add typesVersions so TS reads Svelte component .d.ts files ([#1528](https://github.com/brave/leo/pull/1528))
- chore(deps): bump @babel/core in /examples/example-ui-react ([#1526](https://github.com/brave/leo/pull/1526))

## 6.0.0

- [Icons]: Update icons from Figma ([#1508](https://github.com/brave/leo/pull/1508))
- [Dialog]: Focus the slotted element with autofocus on open ([#1523](https://github.com/brave/leo/pull/1523))

## 5.0.0

- fix(ci): Only deploy Storybook builds of this repo's branches ([#1520](https://github.com/brave/leo/pull/1520))
- [Dialog]: Don't close on keyboard clicks ([#1519](https://github.com/brave/leo/pull/1519))
- [misc]: Use @brave/nala-devs team in CODEOWNERS ([#1515](https://github.com/brave/leo/pull/1515))

## 4.0.0

- Include AGENTS.md in package ([#1513](https://github.com/brave/leo/pull/1513))
- [icons]: Generate and publish iOS SF Symbols in the package ([#1512](https://github.com/brave/leo/pull/1512))

## 3.0.0

- npm publishing uses provenance ([#1510](https://github.com/brave/leo/pull/1510))

## 2.0.0

- React: fix types for package consumers
- Fix typed icon names in AlertCenter and NavigationItem
- include icons-skia in published package
- fix(ci): Remove pnpm format from prepare-release; ignore CHANGELOG ([#1505](https://github.com/brave/leo/pull/1505))
- ci(prepare-release): Format changes in release PR ([#1504](https://github.com/brave/leo/pull/1504))
- ci: Update PAT token for authoring PRs ([#1502](https://github.com/brave/leo/pull/1502))

## 1.0.0

Initial public release on npm.
