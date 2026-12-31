import React from 'react';
import { ImageBackground, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import type { ThemeId, ThemePalette } from '../../theme/colors';

interface ThemeArtworkBackdropProps {
  themeId: ThemeId;
  palette: ThemePalette;
}

/**
 * All 15 approved Digital Naam Jap theme backgrounds mapped to static local
 * photorealistic JPEG assets bundled inside `mobile/assets/images/devotional-themes/`.
 * Zero SVG fallbacks, zero remote runtime dependencies.
 */
const THEME_IMAGES: Record<ThemeId, ImageSourcePropType> = {
  vrindavan_ivory: require('../../../assets/images/devotional-themes/vrindavan-ivory.jpg'),
  radha_pink: require('../../../assets/images/devotional-themes/radha-pink.jpg'),
  krishna_blue: require('../../../assets/images/devotional-themes/krishna-blue.jpg'),
  temple_saffron: require('../../../assets/images/devotional-themes/temple-saffron.jpg'),
  vrindavan_green: require('../../../assets/images/devotional-themes/vrindavan-green.jpg'),
  radha_lavender: require('../../../assets/images/devotional-themes/radha-lavender.jpg'),
  sandhya_dark: require('../../../assets/images/devotional-themes/sandhya-dark.jpg'),
  golden_sunrise: require('../../../assets/images/devotional-themes/golden-sunrise.jpg'),
  lotus_white: require('../../../assets/images/devotional-themes/lotus-white.jpg'),
  rose_garden: require('../../../assets/images/devotional-themes/rose-garden.jpg'),
  sandalwood: require('../../../assets/images/devotional-themes/sandalwood.jpg'),
  royal_darshan: require('../../../assets/images/devotional-themes/royal-darshan.jpg'),
  monsoon_vrindavan: require('../../../assets/images/devotional-themes/monsoon-vrindavan.jpg'),
  peach_serenity: require('../../../assets/images/devotional-themes/peach-serenity.jpg'),
  shree_dham: require('../../../assets/images/devotional-themes/shree-dham.jpg'),
};

/**
 * Theme-specific translucent overlay opacity tuned so each photograph remains
 * clearly visible while keeping the central Jap counter, mala & controls readable.
 */
const PHOTO_OVERLAY: Record<ThemeId, string> = {
  vrindavan_ivory: 'rgba(255, 248, 231, 0.36)',
  radha_pink: 'rgba(253, 240, 244, 0.34)',
  krishna_blue: 'rgba(18, 52, 68, 0.36)',
  temple_saffron: 'rgba(255, 243, 224, 0.36)',
  vrindavan_green: 'rgba(239, 246, 240, 0.36)',
  radha_lavender: 'rgba(247, 243, 250, 0.34)',
  sandhya_dark: 'rgba(13, 21, 38, 0.44)',
  golden_sunrise: 'rgba(255, 244, 229, 0.32)',
  lotus_white: 'rgba(252, 251, 249, 0.32)',
  rose_garden: 'rgba(252, 241, 242, 0.34)',
  sandalwood: 'rgba(246, 237, 224, 0.34)',
  royal_darshan: 'rgba(34, 18, 46, 0.48)',
  monsoon_vrindavan: 'rgba(235, 244, 245, 0.34)',
  peach_serenity: 'rgba(255, 244, 237, 0.34)',
  shree_dham: 'rgba(54, 17, 24, 0.46)',
};

export const ThemeArtworkBackdrop = React.memo(function ThemeArtworkBackdrop({
  themeId,
  palette,
}: ThemeArtworkBackdropProps) {
  return (
    <ImageBackground
      source={THEME_IMAGES[themeId]}
      resizeMode="cover"
      style={StyleSheet.absoluteFill}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: PHOTO_OVERLAY[themeId] || palette.overlayColor },
        ]}
      />
    </ImageBackground>
  );
});
