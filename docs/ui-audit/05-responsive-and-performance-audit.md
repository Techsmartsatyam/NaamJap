# 05 — Responsive & Performance Audit

1. **Above-the-Fold Fit (`mobile/app/jap/index.tsx`)**:
   - Fixed `210px` `JapCounter` + `240px` `VirtualMala` + `JapProgress` + `CounterControls` exceeds `~580dp` vertical space, causing vertical scrolling on compact Android devices.
   - *Fix*: Use `useWindowDimensions()` to scale sizes responsively or embed `JapCounter` inside the `VirtualMala` ring.
2. **SVG Performance (`VirtualMala.tsx`)**:
   - 108 `<Circle>` elements are memoized via `useMemo` and wrapped in `React.memo`, which is good. Avoid re-creating `beads` array on every tap.
3. **ScrollView vs. FlatList**:
   - Current screens (`index.tsx`, `jap/index.tsx`) have small static lists, so `ScrollView` is appropriate. Future Granth/History lists must use `FlatList` for virtualization.
4. **Accessibility**:
   - `JapCounter.tsx` has `accessibilityRole="button"` and `accessibilityLabel`. Add `accessibilityState` and `accessibilityLabel` to `CounterControls` and mantra chips.
