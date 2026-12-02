<div align="center">

# StacklyUI

### Distinctive React interfaces, without rebuilding the details.

50+ thoughtfully designed components for polished products: expressive motion, practical developer tools, accessible interactions, and a cohesive light-and-dark theme.

[Explore the website](https://www.stacklyui.in) · [Browse components](https://www.stacklyui.in/components) · [Read the docs](https://www.stacklyui.in/docs) · [Install](https://www.stacklyui.in/docs/installation)

![React 18+](https://img.shields.io/badge/React-18%2B-61DAFB?logo=react&logoColor=111827) ![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178C6?logo=typescript&logoColor=white) [![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed.svg)](packages/ui/LICENSE)

</div>

## See it in action

Real screenshots from the [StacklyUI website](https://www.stacklyui.in): browse the component collection, then open a live playground to explore and edit a component.

<p align="center">
  <a href="https://www.stacklyui.in/components">
    <img src="README-assets/components.png" alt="StacklyUI components gallery showing buttons, inputs, checkboxes, switches, and radio groups in a dark theme" width="100%" />
  </a>
</p>

<p align="center"><sub>Browse the gallery and preview components in context.</sub></p>

<p align="center">
  <a href="https://www.stacklyui.in/docs/components/data-table">
    <img src="README-assets/data-table-docs.png" alt="StacklyUI Data Table documentation with editable code and a live interactive table preview" width="100%" />
  </a>
</p>

<p align="center"><sub>Each component page pairs practical examples with an editable playground.</sub></p>

## Why developers reach for StacklyUI

- **Two ways to build.** Install the maintained React package, or use the shadcn registry to copy source into your app and make it your own.
- **More than the usual primitives.** Build with signature motion components, then reach for developer-focused tools like `DataTable`, `JsonViewer`, `CodeDiff`, and `ContrastChecker`.
- **A cohesive look, ready to adapt.** Shared theme tokens support light and dark palettes; customize the design instead of stitching together unrelated component styles.
- **Motion with user preferences in mind.** Components that animate respect reduced-motion settings, and interactive controls are built with keyboard and focus states in view.
- **Easy to add to an existing app.** The package ships its own stylesheet, so you can use StacklyUI without configuring Tailwind in the consuming project.
- **Useful and a little playful.** Add small moments of delight with `DiceRoller`, `CoinFlip`, `MemoryMatch`, and `ScratchCard`.

## Find your building blocks

| Motion & visual effects | Product UI & workflows | Developer tools | Playful interactions |
| --- | --- | --- | --- |
| Aurora Background | Dialogs, menus, popovers | Data Table | Dice Roller |
| Spotlight Card | Inputs, selectors, date pickers | JSON Viewer | Coin Flip |
| Gradient Text | Async Button, File Dropzone | Code Diff | Memory Match |
| Bento Grid, Marquee | Sync Status, Shortcut Recorder | Contrast Checker | Scratch Card |

See the [full component gallery](https://www.stacklyui.in/components) for previews and the [documentation](https://www.stacklyui.in/docs) for props, examples, and usage guidance.

## Get started

### Option 1: Install the package

```bash
npm install @stacklyui/ui motion
```

React and React DOM are peer dependencies. Import the stylesheet once near your app root:

```tsx
import { Button, GradientText, SpotlightCard } from "@stacklyui/ui";
import "@stacklyui/ui/styles.css";

export function WelcomeCard() {
  return (
    <SpotlightCard className="space-y-4 p-6">
      <GradientText as="h2" className="text-3xl font-bold">
        Make it memorable.
      </GradientText>
      <Button>Explore StacklyUI</Button>
    </SpotlightCard>
  );
}
```

### Option 2: Copy components into your project

Add the StacklyUI registry to your `components.json`:

```json
{
  "registries": {
    "@stacklyui": "https://www.stacklyui.in/r/{name}.json"
  }
}
```

Then add only the component you need:

```bash
npx shadcn@latest add @stacklyui/spotlight-card
```

With the registry option, the component source lives in your codebase and you can change it freely. Explore [installation details](https://www.stacklyui.in/docs/installation) for more package managers and setup options.

## Built for real product work

Use StacklyUI for marketing sites, SaaS dashboards, internal tools, and customer-facing workflows. Combine familiar essentials—buttons, forms, overlays, navigation, and data display—with components made for richer product moments.

```tsx
import { CodeDiff, DataTable, JsonViewer } from "@stacklyui/ui";

// Inspect payloads, review changes, or give a data-heavy screen
// search, sorting, filtering, selection, and pagination.
```

Every component page includes its API, examples, and an editable playground so you can see the code and preview together.

## Develop StacklyUI

```bash
pnpm install
pnpm dev          # Build and run the site with its Cloudflare Pages Function
pnpm dev:next     # Fast Next.js UI server; Pages Functions are unavailable here
pnpm typecheck    # Type-check the workspace
pnpm build        # Build the UI package and documentation site
```

This repository is organized as a pnpm monorepo:

```text
packages/ui/   React component source and package exports
apps/docs/     Documentation, live playgrounds, and component registry
```

## Community

Have a component idea? [Send a suggestion](https://www.stacklyui.in) from the site. For bugs and implementation discussions, open an issue in the [GitHub repository](https://github.com/soumyajiitt/stacklyui/issues).

## License

StacklyUI is available under the [MIT License](packages/ui/LICENSE).
