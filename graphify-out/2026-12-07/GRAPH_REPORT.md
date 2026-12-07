# Graph Report - Swords Control  (2026-12-04)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 873 nodes · 1114 edges · 66 communities (36 shown, 30 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ed15d647`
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
- QiAudioEngine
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

## God Nodes (most connected - your core abstractions)
1. `ModuleFactory()` - 119 edges
2. `compilerOptions` - 16 edges
3. `ExceptionInfo` - 13 edges
4. `ExceptionInfo` - 13 edges
5. `GestureMode` - 11 edges
6. `HudOverlay()` - 9 edges
7. `notifySwarmUI()` - 9 edges
8. `useHandTracking()` - 9 edges
9. `swarmState` - 9 edges
10. `GestureDebouncer` - 7 edges

## Surprising Connections (you probably didn't know these)
- `GestureDebouncer` --references--> `GestureMode`  [EXTRACTED]
  src/tracking/filters.ts → src/state/swarmStore.ts
- `ClassifiedHand` --references--> `GestureMode`  [EXTRACTED]
  src/tracking/gestureClassifier.ts → src/state/swarmStore.ts
- `ClassifiedHand` --references--> `LandmarkPoint`  [EXTRACTED]
  src/tracking/gestureClassifier.ts → src/state/swarmStore.ts
- `useHandTracking()` --calls--> `GestureDebouncer`  [EXTRACTED]
  src/tracking/useHandTracking.ts → src/tracking/filters.ts
- `useHandTracking()` --calls--> `OneEuroFilter`  [EXTRACTED]
  src/tracking/useHandTracking.ts → src/tracking/filters.ts

## Import Cycles
- None detected.

## Communities (66 total, 30 thin omitted)

### Community 0 - "vision_wasm_internal.js"
Cohesion: 0.01
Nodes (18): EmscriptenEH, EmscriptenSjLj, RFC-2279, RFC-3629, NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),, NOTE: This is also used as the process return code in shell environments, TODO: check for O_SEARCH? (== search for dir only), NOTE: None of the defaults here are true. We're just returning safe and (+10 more)

### Community 1 - "vision_wasm_nosimd_internal.js"
Cohesion: 0.01
Nodes (18): EmscriptenEH, EmscriptenSjLj, RFC-2279, RFC-3629, NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),, NOTE: This is also used as the process return code in shell environments, TODO: check for O_SEARCH? (== search for dir only), NOTE: None of the defaults here are true. We're just returning safe and (+10 more)

### Community 3 - "swarmStore.ts"
Cohesion: 0.07
Nodes (40): App(), qiAudio, HudOverlay(), HAND_CONNECTIONS, WebcamPipProps, GESTURE_LABELS, GestureMode, LandmarkPoint (+32 more)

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
- **55 isolated node(s):** `EmscriptenEH`, `EmscriptenSjLj`, `EmscriptenEH`, `EmscriptenSjLj`, `WebcamPipProps` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ModuleFactory()` connect `ModuleFactory` to `makeColorAttachments`, `vision_wasm_module_internal.js`, `createWasm`, `instantiateArrayBuffer`, `makeEntry`, `convertReturnValue`, `custom_emscripten_dbgn`, `doCallback`, `fullscreenChange`, `makeDepthStencilState`, `run`, `makeBlendState`, `makeVertexAttributes`, `registerType`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Why does `ExceptionInfo` connect `ExceptionInfo` to `vision_wasm_internal.js`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Why does `ExceptionInfo` connect `ExceptionInfo` to `vision_wasm_nosimd_internal.js`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Are the 61 inferred relationships involving `ModuleFactory()` (e.g. with `__asyncjs__mediapipe_map_buffer_jspi()` and `BeginGlQueryTiming()`) actually correct?**
  _`ModuleFactory()` has 61 INFERRED edges - model-reasoned connections that need verification._
- **What connects `EmscriptenEH`, `EmscriptenSjLj`, `EmscriptenEH` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `vision_wasm_internal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.010101010101010102 - nodes in this community are weakly interconnected._
- **Should `vision_wasm_nosimd_internal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01015228426395939 - nodes in this community are weakly interconnected._