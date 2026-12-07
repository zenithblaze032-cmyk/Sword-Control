# Graph Report - Swords-Control  (2026-12-07)

## Corpus Check
- 28 files · ~120,781 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 912 nodes · 1156 edges · 68 communities (36 shown, 31 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `870a232d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- vision_wasm_internal.js
- vision_wasm_nosimd_internal.js
- ModuleFactory
- swarmStore.ts
- dependencies
- compilerOptions
- vision_wasm_module_internal.js
- abort
- abort
- ExceptionInfo
- ExceptionInfo
- createLazyFile
- createLazyFile
- createWasm
- makeEntry
- instantiateArrayBuffer
- makeEntry
- makeEntry
- Hand Tracking & Gesture Recognition
- init
- run
- makeBlendState
- makeVertexAttributes
- run
- makeBlendState
- makeVertexAttributes
- init
- run
- makeBlendState
- makeVertexAttributes
- getFullscreenElement
- ___syscall_ioctl
- makeColorAttachments
- makeColorAttachments
- getFullscreenElement
- ___syscall_ioctl
- makeColorAttachments
- write
- syncfs
- write
- syncfs
- close
- convertReturnValue
- custom_emscripten_dbgn
- ExitStatus
- fromWireType
- lookupPath
- makeDepthStencilState
- registerType
- statfs
- convertReturnValue
- custom_emscripten_dbgn
- doCallback
- fullscreenChange
- makeDepthStencilState
- registerType
- close
- convertReturnValue
- custom_emscripten_dbgn
- ExitStatus
- fromWireType
- lookupPath
- makeDepthStencilState
- registerType
- statfs
- EmscriptenEH
- EmscriptenEH

## God Nodes (most connected - your core abstractions)
1. `ModuleFactory()` - 119 edges
2. `compilerOptions` - 16 edges
3. `ExceptionInfo` - 13 edges
4. `ExceptionInfo` - 13 edges
5. `GestureMode` - 11 edges
6. `HudOverlay()` - 9 edges
7. `swarmState` - 9 edges
8. `notifySwarmUI()` - 9 edges
9. `useHandTracking()` - 9 edges
10. `Hand Tracking & Gesture Recognition` - 8 edges

## Surprising Connections (you probably didn't know these)
- `HudOverlay()` --calls--> `setSwarmMode()`  [EXTRACTED]
  src/components/HudOverlay.tsx → src/state/swarmStore.ts
- `HudOverlay()` --calls--> `setSwordCount()`  [EXTRACTED]
  src/components/HudOverlay.tsx → src/state/swarmStore.ts
- `HudOverlay()` --calls--> `subscribeSwarmUI()`  [EXTRACTED]
  src/components/HudOverlay.tsx → src/state/swarmStore.ts
- `HudOverlay()` --calls--> `toggleDoubleHandMode()`  [EXTRACTED]
  src/components/HudOverlay.tsx → src/state/swarmStore.ts
- `HudOverlay()` --calls--> `toggleLockMode()`  [EXTRACTED]
  src/components/HudOverlay.tsx → src/state/swarmStore.ts

## Import Cycles
- None detected.

## Communities (68 total, 31 thin omitted)

### Community 0 - "vision_wasm_internal.js"
Cohesion: 0.01
Nodes (16): RFC-2279, RFC-3629, NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),, NOTE: This is also used as the process return code in shell environments, TODO: check for O_SEARCH? (== search for dir only), NOTE: None of the defaults here are true. We're just returning safe and, TODO: Use mozResponseArrayBuffer, responseStream, etc. if available., TODO: in theory we should write to the winsize struct that gets (+8 more)

### Community 1 - "vision_wasm_nosimd_internal.js"
Cohesion: 0.01
Nodes (16): RFC-2279, RFC-3629, NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),, NOTE: This is also used as the process return code in shell environments, TODO: check for O_SEARCH? (== search for dir only), NOTE: None of the defaults here are true. We're just returning safe and, TODO: Use mozResponseArrayBuffer, responseStream, etc. if available., TODO: in theory we should write to the winsize struct that gets (+8 more)

### Community 3 - "swarmStore.ts"
Cohesion: 0.06
Nodes (42): App(), qiAudio, QiAudioEngine, HudOverlay(), HAND_CONNECTIONS, WebcamPip(), WebcamPipProps, GESTURE_LABELS (+34 more)

### Community 4 - "dependencies"
Cohesion: 0.05
Nodes (38): @mediapipe/tasks-vision, dependencies, @mediapipe/tasks-vision, postprocessing, react, react-dom, @react-three/drei, @react-three/fiber (+30 more)

### Community 5 - "compilerOptions"
Cohesion: 0.09
Nodes (21): DOM, DOM.Iterable, ES2022, src, compilerOptions, allowImportingTsExtensions, isolatedModules, jsx (+13 more)

### Community 6 - "vision_wasm_module_internal.js"
Cohesion: 0.11
Nodes (16): RFC-2279, RFC-3629, NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),, NOTE: This is also used as the process return code in shell environments, TODO: check for O_SEARCH? (== search for dir only), NOTE: None of the defaults here are true. We're just returning safe and, TODO: Use mozResponseArrayBuffer, responseStream, etc. if available., TODO: in theory we should write to the winsize struct that gets (+8 more)

### Community 7 - "abort"
Cohesion: 0.12
Nodes (17): abort(), assert(), assignWasmExports(), createWasm(), receiveInstance(), receiveInstantiationResult(), findWasmBinary(), forceLoadFile() (+9 more)

### Community 8 - "abort"
Cohesion: 0.12
Nodes (17): abort(), assert(), assignWasmExports(), createWasm(), receiveInstance(), receiveInstantiationResult(), findWasmBinary(), forceLoadFile() (+9 more)

### Community 11 - "createLazyFile"
Cohesion: 0.31
Nodes (7): createLazyFile(), stream_ops, writeChunks(), get_char(), mmap(), position(), read()

### Community 12 - "createLazyFile"
Cohesion: 0.31
Nodes (7): createLazyFile(), stream_ops, writeChunks(), get_char(), mmap(), position(), read()

### Community 13 - "createWasm"
Cohesion: 0.29
Nodes (8): assignWasmExports(), createWasm(), receiveInstance(), receiveInstantiationResult(), findWasmBinary(), getWasmImports(), locateFile(), updateMemoryViews()

### Community 14 - "makeEntry"
Cohesion: 0.33
Nodes (6): makeBufferEntry(), makeEntries(), makeEntry(), makeSamplerEntry(), makeStorageTextureEntry(), makeTextureEntry()

### Community 15 - "instantiateArrayBuffer"
Cohesion: 0.33
Nodes (6): abort(), assert(), getBinarySync(), getWasmBinary(), instantiateArrayBuffer(), instantiateAsync()

### Community 16 - "makeEntry"
Cohesion: 0.33
Nodes (6): makeBufferEntry(), makeEntries(), makeEntry(), makeSamplerEntry(), makeStorageTextureEntry(), makeTextureEntry()

### Community 17 - "makeEntry"
Cohesion: 0.33
Nodes (6): makeBufferEntry(), makeEntries(), makeEntry(), makeSamplerEntry(), makeStorageTextureEntry(), makeTextureEntry()

### Community 18 - "Hand Tracking & Gesture Recognition"
Cohesion: 0.05
Nodes (35): 1. High-Level Pipeline, 2. Key Architectural Rules, 3. Target Frame Budget (60 FPS = 16.67 ms), 4. Proposed Folder Structure, Architecture Overview, Decouple Tracking from React Re-renders, Single Draw Call for All Swords, Zero-Allocation Hot Loop (+27 more)

### Community 20 - "run"
Cohesion: 0.40
Nodes (5): initRuntime(), postRun(), preRun(), run(), doRun()

### Community 21 - "makeBlendState"
Cohesion: 0.40
Nodes (5): makeBlendComponent(), makeBlendState(), makeColorState(), makeColorStates(), makeFragmentState()

### Community 22 - "makeVertexAttributes"
Cohesion: 0.40
Nodes (5): makeVertexAttribute(), makeVertexAttributes(), makeVertexBuffer(), makeVertexBuffers(), makeVertexState()

### Community 23 - "run"
Cohesion: 0.40
Nodes (5): initRuntime(), postRun(), preRun(), run(), doRun()

### Community 24 - "makeBlendState"
Cohesion: 0.40
Nodes (5): makeBlendComponent(), makeBlendState(), makeColorState(), makeColorStates(), makeFragmentState()

### Community 25 - "makeVertexAttributes"
Cohesion: 0.40
Nodes (5): makeVertexAttribute(), makeVertexAttributes(), makeVertexBuffer(), makeVertexBuffers(), makeVertexState()

### Community 27 - "run"
Cohesion: 0.40
Nodes (5): initRuntime(), postRun(), preRun(), run(), doRun()

### Community 28 - "makeBlendState"
Cohesion: 0.40
Nodes (5): makeBlendComponent(), makeBlendState(), makeColorState(), makeColorStates(), makeFragmentState()

### Community 29 - "makeVertexAttributes"
Cohesion: 0.40
Nodes (5): makeVertexAttribute(), makeVertexAttributes(), makeVertexBuffer(), makeVertexBuffers(), makeVertexState()

### Community 30 - "getFullscreenElement"
Cohesion: 0.50
Nodes (4): getFullscreenElement(), requestFullscreen(), fullscreenChange(), updateCanvasDimensions()

### Community 31 - "___syscall_ioctl"
Cohesion: 0.50
Nodes (4): ioctl_tcgets(), ioctl_tcsets(), ioctl_tiocgwinsz(), ___syscall_ioctl()

### Community 32 - "makeColorAttachments"
Cohesion: 0.50
Nodes (4): makeColorAttachment(), makeColorAttachments(), makeDepthStencilAttachment(), makeRenderPassDescriptor()

### Community 33 - "makeColorAttachments"
Cohesion: 0.50
Nodes (4): makeColorAttachment(), makeColorAttachments(), makeDepthStencilAttachment(), makeRenderPassDescriptor()

### Community 34 - "getFullscreenElement"
Cohesion: 0.50
Nodes (4): getFullscreenElement(), requestFullscreen(), fullscreenChange(), updateCanvasDimensions()

### Community 35 - "___syscall_ioctl"
Cohesion: 0.50
Nodes (4): ioctl_tcgets(), ioctl_tcsets(), ioctl_tiocgwinsz(), ___syscall_ioctl()

### Community 36 - "makeColorAttachments"
Cohesion: 0.50
Nodes (4): makeColorAttachment(), makeColorAttachments(), makeDepthStencilAttachment(), makeRenderPassDescriptor()

### Community 37 - "write"
Cohesion: 0.67
Nodes (3): msync(), put_char(), write()

### Community 38 - "syncfs"
Cohesion: 1.00
Nodes (3): syncfs(), doCallback(), done()

### Community 39 - "write"
Cohesion: 0.67
Nodes (3): msync(), put_char(), write()

### Community 40 - "syncfs"
Cohesion: 1.00
Nodes (3): syncfs(), doCallback(), done()

## Knowledge Gaps
- **77 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+72 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 581 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ModuleFactory()` connect `ModuleFactory` to `makeColorAttachments`, `vision_wasm_module_internal.js`, `createWasm`, `instantiateArrayBuffer`, `makeEntry`, `convertReturnValue`, `custom_emscripten_dbgn`, `doCallback`, `fullscreenChange`, `makeDepthStencilState`, `run`, `makeBlendState`, `makeVertexAttributes`, `registerType`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Why does `ExceptionInfo` connect `ExceptionInfo` to `vision_wasm_internal.js`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Why does `ExceptionInfo` connect `ExceptionInfo` to `vision_wasm_nosimd_internal.js`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Are the 61 inferred relationships involving `ModuleFactory()` (e.g. with `__asyncjs__mediapipe_map_buffer_jspi()` and `BeginGlQueryTiming()`) actually correct?**
  _`ModuleFactory()` has 61 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _77 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `vision_wasm_internal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01020408163265306 - nodes in this community are weakly interconnected._
- **Should `vision_wasm_nosimd_internal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.010256410256410256 - nodes in this community are weakly interconnected._