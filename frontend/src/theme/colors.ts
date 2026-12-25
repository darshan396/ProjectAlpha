export const colors = {
  obsidian: '#050608',
  bg: '#0A0C10',
  surface: '#11151C',
  surfaceAlt: '#171C26',
  surfaceElevated: '#1E2532',
  border: '#232B3A',
  borderBright: '#334055',

  volt: '#C8FF00',
  voltDim: 'rgba(200, 255, 0, 0.14)',
  voltBorder: 'rgba(200, 255, 0, 0.42)',

  cyan: '#2CE6FF',
  cyanDim: 'rgba(44, 230, 255, 0.14)',

  slate: '#7E8C9E',
  slateDim: 'rgba(126, 140, 158, 0.16)',

  text: '#F4F7FA',
  textSecondary: '#A8B3C2',
  textMuted: '#657285',

  success: '#38F29C',
  warning: '#FFB800',
  danger: '#FF4D5E',
  dangerDim: 'rgba(255, 77, 94, 0.14)',

  gold: '#FFD166',
  silver: '#CBD5E1',
  bronze: '#D98E54',

  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.72)',

  tier: {
    bull: '#C77B30',
    lion: '#BFC3C9',
    tiger: '#F2C037',
    crocodile: '#2EC46D',
    gorilla: '#8593A3',
    bear: '#7DD3FC',
    mammoth: '#BFA27A',
    dragon: '#DC2626',
  },
} as const;

export type Colors = typeof colors;