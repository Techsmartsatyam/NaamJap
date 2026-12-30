# 02 — Screen-Wise UI Analysis (`mobile/`)

1. **Navigation (`mobile/app/_layout.tsx`)**
   - *Condition*: Functional 3-tab `Tabs` navigator.
   - *Problems*: No `tabBarIcon` configured (renders text-only tabs), no SafeArea padding customization for gesture-nav Android devices.
2. **Home Dashboard (`mobile/app/index.tsx`)**
   - *Condition*: Clean ivory `#FFF8E7` background, maroon `#803D45` hero card, `JapProgress` summary.
   - *Problems*: Static layout, no Daily Shlok preview, no quick-access cards for future Spiritual Knowledge, no subtle devotional lotus/mandala background motif.
3. **Naam Jap Counter (`mobile/app/jap/index.tsx`)**
   - *Condition*: Functional tap circle (`210x210`), horizontal mantra chips, `CounterControls`, `VirtualMala`.
   - *Problems*: Both `JapCounter` (210px) and `VirtualMala` (240px) are stacked vertically in a `ScrollView`, requiring scrolling on smaller Android screens (`< 700dp` height) to see the mala while tapping. No subtle tap ripple/pulse animation.
4. **Virtual 108-Bead Mala (`mobile/src/components/jap/VirtualMala.tsx`)**
   - *Condition*: Accurate 108-bead `react-native-svg` circle + Meru bead, memoized bead coordinates.
   - *Problems*: Static bead transitions (no subtle glow/scale on active bead or round-completion celebration).
5. **Settings (`mobile/app/settings/index.tsx`)**
   - *Condition*: Plain `View` (not `ScrollView`), 3 cards.
   - *Problems*: No theme selector (Light/Dark/Devotional palettes), no sound toggle, no about/version footer.
