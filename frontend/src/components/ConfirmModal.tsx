import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { ui } from '../theme/typography';

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  icon,
  singleAction = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  singleAction?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const iconName: React.ComponentProps<typeof Ionicons>['name'] =
    icon ?? (destructive ? 'alert-circle-outline' : 'help-circle-outline');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
          <View style={[styles.iconWrap, destructive ? styles.iconDanger : styles.iconVolt]}>
            <Ionicons
              name={iconName}
              size={24}
              color={destructive ? colors.danger : colors.volt}
            />
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
          </View>

          <View style={styles.actions}>
            {!singleAction && (
              <Pressable style={[ui.buttonSecondary, styles.btn]} onPress={onCancel}>
                <Text style={ui.buttonSecondaryText}>{cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable
              style={[
                styles.btn,
                styles.confirmBtn,
                destructive ? styles.confirmDanger : styles.confirmVolt,
              ]}
              onPress={onConfirm}
            >
              <Text style={destructive ? styles.confirmDangerText : ui.buttonText}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderBright,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDanger: {
    backgroundColor: colors.dangerDim,
    borderColor: 'rgba(255, 77, 94, 0.42)',
  },
  iconVolt: {
    backgroundColor: colors.voltDim,
    borderColor: colors.voltBorder,
  },
  textBlock: {
    gap: 6,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
    marginTop: 4,
  },
  btn: {
    flex: 1,
  },
  confirmBtn: {
    borderRadius: radius.sm,
    paddingVertical: 13,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmVolt: {
    backgroundColor: colors.volt,
  },
  confirmDanger: {
    backgroundColor: colors.danger,
  },
  confirmDangerText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
});
