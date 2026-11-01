import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui';
import { Button } from './controls';
import { colors, radii, spacing } from '@/theme/tokens';
import type { ConfirmationDialogProps } from './confirmation-dialog.types';

export function ConfirmationDialog({
  visible,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmationDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onCancel}
    >
      <SafeAreaView style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content}>
            <AppText variant="heading" accessibilityRole="header">
              {title}
            </AppText>
            <AppText>{description}</AppText>
            <View style={styles.actions}>
              <Button variant="secondary" onPress={onCancel}>
                Cancel
              </Button>
              <Button
                variant={destructive ? 'danger' : 'primary'}
                onPress={onConfirm}
              >
                {confirmLabel}
              </Button>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(32,39,35,0.48)',
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  sheet: {
    maxHeight: '85%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    borderRadius: radii.surface,
    backgroundColor: colors.canvas,
  },
  content: { padding: spacing.lg, gap: spacing.md },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
});
