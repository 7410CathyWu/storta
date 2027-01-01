# Storta

An interactive fiction engine for exploring shared scenes and character paths.

Two characters remember the same encounter. How many times should it appear on a map?

## From a scene to a map

```mermaid
flowchart TD
  A[Visible scenes and characters] --> B[Resolve shared scenes]
  B --> C{Layout}
  C --> D[Tree]
  C --> E[Web]
  D --> F[Graph camera]
  E --> F
  F --> G[Screen coordinates]
```

The host filters undiscovered scenes before layout. The public graph and camera modules receive only visible data. Timeline colour and ripple helpers can be tested independently of the author workspace.

## Follow a scene

[Story graph](src/storyGraph.ts) creates a single point for each shared fragment. Switch between tree and web layouts without changing what readers have discovered. The caller supplies only the fragments the reader may see.

[Graph camera](src/graphCamera.ts) converts between screen and world coordinates so the point under the cursor stays fixed during zoom.

[Timeline ink](src/timelineInk.ts) adjusts colours for readable labels. [Timeline water](src/timelineWater.ts) models a ripple triggered by hovering over a node.

The tests use fictional identifiers. Manuscripts, character records and the author workspace remain private.

## Run the tests

Use Node.js 24 or later. The JavaScript tests require no package installation.

```sh
node --test test.mjs
```

## Scope

Selected production modules from Storta, with independent tests written for this public edition. This repository does not contain the complete application or its development history.
