const { withMainActivity, withDangerousMod } = require('@expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

const VOLUME_MODULE_KT = `package com.radhanaam.volume

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class VolumeButtonModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  companion object {
    @Volatile
    var isListening: Boolean = false
    private var instance: VolumeButtonModule? = null

    fun emitVolumeUp(): Boolean {
      val mod = instance ?: return false
      if (!isListening || !mod.reactContext.hasActiveReactInstance()) return false
      mod.reactContext
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit("onVolumeUpPress", null)
      return true
    }
  }

  init {
    instance = this
  }

  override fun getName(): String = "VolumeButtonModule"

  @ReactMethod
  fun setListening(enabled: Boolean) {
    isListening = enabled
  }

  @ReactMethod
  fun addListener(eventName: String) {}

  @ReactMethod
  fun removeListeners(count: Int) {}
}
`;

const VOLUME_PACKAGE_KT = `package com.radhanaam.volume

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class VolumeButtonPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(VolumeButtonModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}
`;

function withVolumeButton(config) {
  config = withDangerousMod(config, [
    'android',
    async (cfg) => {
      const targetDir = path.join(
        cfg.modRequest.platformProjectRoot,
        'app/src/main/java/com/radhanaam/volume'
      );
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'VolumeButtonModule.kt'), VOLUME_MODULE_KT, 'utf8');
      fs.writeFileSync(path.join(targetDir, 'VolumeButtonPackage.kt'), VOLUME_PACKAGE_KT, 'utf8');
      return cfg;
    },
  ]);

  config = withMainActivity(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('com.radhanaam.volume.VolumeButtonModule')) {
      contents = contents.replace(
        'import android.os.Bundle',
        'import android.os.Bundle\nimport android.view.KeyEvent\nimport com.radhanaam.volume.VolumeButtonModule'
      );
    }
    if (!contents.includes('override fun dispatchKeyEvent')) {
      contents = contents.replace(
        /class MainActivity[^{]*\{/,
        (match) => `${match}
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.keyCode == KeyEvent.KEYCODE_VOLUME_UP &&
        event.action == KeyEvent.ACTION_DOWN &&
        event.repeatCount == 0) {
      if (VolumeButtonModule.emitVolumeUp()) {
        return true
      }
    }
    return super.dispatchKeyEvent(event)
  }
`
      );
    }
    cfg.modResults.contents = contents;
    return cfg;
  });

  return config;
}

module.exports = withVolumeButton;
