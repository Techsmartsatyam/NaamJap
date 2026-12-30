/**
 * Hardware Event Abstraction for Volume Button Counting (Feature 02).
 *
 * In the browser demo, this listens to a simulated UI button or optional keyboard shortcut.
 * In a future Capacitor Android build, a native plugin can bridge Android's
 * KeyEvent.KEYCODE_VOLUME_UP to this exact listener interface.
 */
export type HardwareVolumeListener = () => void;

class HardwareButtonBridge {
  private listeners = new Set<HardwareVolumeListener>();

  subscribe(listener: HardwareVolumeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emitSimulatedVolumeUp(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const hardwareBridge = new HardwareButtonBridge();
