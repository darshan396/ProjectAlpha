import { StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';

export default StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  unitText: { color: colors.volt, fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  discardBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.dangerDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  templatesSection: { gap: spacing.sm },
  templateGrid: { gap: spacing.sm },
  templateCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  templateInfo: { flex: 1, gap: 2 },
  templateIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.voltDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.45 },
});
