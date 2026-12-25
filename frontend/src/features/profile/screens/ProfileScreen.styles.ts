import { StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';

export default StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 36 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  tabItemActive: { backgroundColor: colors.volt },
  tabLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  tabLabelActive: { color: colors.black, fontWeight: '800' },
});
