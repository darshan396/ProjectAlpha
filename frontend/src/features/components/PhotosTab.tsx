import React, { useId } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS } from '../../theme/colors';
import { RADIUS, SPACING } from '../../theme/spacing';
import { FONT_WEIGHT } from '../../theme/typography';
import type { ArtworkVariant, ProfilePhoto } from '../profile/types';

export interface PhotosTabProps {
  photos: ProfilePhoto[];
  onPressPhoto?: (photo: ProfilePhoto) => void;
}

export function SceneArtwork({
  variant,
  height = 128,
}: {
  variant: ArtworkVariant;
  height?: number;
}) {
  const rawId = useId();
  const uid = `art-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const palettes: Record<ArtworkVariant, [string, string, string]> = {
    mountain: ['#111827', '#1E293B', COLORS.volt],
    gym: ['#0F1317', '#1D242C', COLORS.volt],
    trail: ['#0D1814', '#163026', '#4ADE80'],
    track: ['#13171F', '#212A36', COLORS.cyan],
    kettlebell: ['#151218', '#261D2E', COLORS.volt],
    sunrise: ['#18121E', '#312329', '#F59E0B'],
  };

  const [bgStart, bgEnd, accent] = palettes[variant];

  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 240 130"
      preserveAspectRatio="xMidYMid slice">
      <Defs>
        <SvgLinearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={bgStart} />
          <Stop offset="1" stopColor={bgEnd} />
        </SvgLinearGradient>
      </Defs>

      <Rect x="0" y="0" width="240" height="130" fill={`url(#${uid})`} />
      <Circle cx="188" cy="34" r="24" fill={accent} fillOpacity="0.18" />
      <Circle cx="188" cy="34" r="11" fill={accent} fillOpacity="0.55" />

      {variant === 'mountain' && (
        <>
          <Polygon points="0,130 68,54 134,130" fill="#0B0F14" />
          <Polygon points="84,130 156,42 240,130" fill="#141C24" />
          <Path
            d="M0 112 Q64 90 128 106 T240 94"
            stroke={accent}
            strokeWidth="2"
            fill="none"
            strokeOpacity="0.7"
          />
        </>
      )}

      {variant === 'gym' && (
        <>
          <Rect x="32" y="61" width="176" height="8" rx="4" fill="#9AA4B2" />
          <Rect x="44" y="36" width="14" height="58" rx="4" fill="#1E252D" stroke={accent} strokeWidth="2" />
          <Rect x="62" y="43" width="10" height="44" rx="3" fill="#2A323B" />
          <Rect x="182" y="36" width="14" height="58" rx="4" fill="#1E252D" stroke={accent} strokeWidth="2" />
          <Rect x="168" y="43" width="10" height="44" rx="3" fill="#2A323B" />
          <Rect x="0" y="106" width="240" height="24" fill="#090B0E" />
        </>
      )}

      {variant === 'trail' && (
        <>
          <Polygon points="0,130 48,70 110,130" fill="#0A1410" />
          <Polygon points="120,130 176,60 240,130" fill="#0F1E18" />
          <Path
            d="M90 130 C112 96 144 92 152 62"
            stroke={accent}
            strokeWidth="3"
            fill="none"
          />
        </>
      )}

      {variant === 'track' && (
        <>
          <Path d="M0 90 Q120 40 240 90" stroke={accent} strokeWidth="2.5" fill="none" strokeOpacity="0.65" />
          <Path d="M0 105 Q120 55 240 105" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.4" />
          <Path d="M0 120 Q120 70 240 120" stroke={accent} strokeWidth="1.5" fill="none" strokeOpacity="0.25" />
        </>
      )}

      {variant === 'kettlebell' && (
        <>
          <Circle cx="120" cy="48" r="18" fill="none" stroke={accent} strokeWidth="6" />
          <Circle cx="120" cy="84" r="30" fill="#14181E" stroke="#2D3640" strokeWidth="2" />
          <Rect x="108" y="79" width="24" height="6" rx="3" fill={accent} fillOpacity="0.85" />
        </>
      )}

      {variant === 'sunrise' && (
        <>
          <Polygon points="0,130 82,78 164,130" fill="#120E14" />
          <Polygon points="116,130 190,72 240,130" fill="#1B1318" />
          <Path
            d="M0 108 H240"
            stroke={accent}
            strokeWidth="2"
            strokeOpacity="0.65"
          />
        </>
      )}
    </Svg>
  );
}

export function PhotosTab({ photos, onPressPhoto }: PhotosTabProps) {
  return (
    <View style={styles.grid}>
      {photos.map((photo) => (
        <TouchableOpacity
          key={photo.id}
          activeOpacity={0.85}
          style={styles.tile}
          onPress={() => onPressPhoto?.(photo)}>
          <SceneArtwork variant={photo.artwork} height={122} />
          <View style={styles.overlay}>
            <Text style={styles.label} numberOfLines={1}>
              {photo.label}
            </Text>
            <View style={styles.statBadge}>
              <Text style={styles.statText}>{photo.stat}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.cardGap,
  },
  tile: {
    width: '48.4%',
    flexGrow: 1,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(11, 13, 15, 0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  label: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.textPrimary,
  },
  statBadge: {
    backgroundColor: COLORS.voltSoft,
    borderWidth: 1,
    borderColor: COLORS.volt,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  statText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.volt,
  },
});