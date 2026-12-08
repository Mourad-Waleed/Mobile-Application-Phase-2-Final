import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Icon from '../components/Icon';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import { icons } from '../constants/images';
import { colors, radius, spacing, typography } from '../theme/theme';
import useOrderTrackingViewModel from '../viewmodels/useOrderTrackingViewModel';

export default function OrderTrackingScreen({ onBack, order, address, onFinish, onOrderUpdate }) {
  const { state } = useOrderTrackingViewModel({ order, address, onOrderUpdate });

  return (
    <ScreenContainer className="flex-1">
      <ScreenHeader title="Order tracking" onBack={onBack} />
      <ScrollView className="flex-1" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.successIcon}><Image source={icons.check} style={styles.successImage} /></View>
          <Text style={styles.title}>{state.title}</Text>
          <Text style={styles.subtitle}>Reference #{state.reference}</Text>
          <View style={styles.statusCard}>
            <Text style={styles.etaLabel}>CURRENT STATUS</Text>
            <Text style={styles.statusValue}>{state.status}</Text>
            {state.createdAt ? <Text style={styles.createdAt}>Placed {state.createdAt}</Text> : null}
            {state.updatedAt ? <Text style={styles.createdAt}>Updated {state.updatedAt}</Text> : null}
          </View>
        </View>

        {state.isCancelled ? (
          <View style={styles.cancelledBanner}><Text style={styles.cancelledText}>This order has been cancelled. Contact support if you need help.</Text></View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Order progress</Text>
            {state.steps.map((status, index) => {
              const complete = index < state.step;
              const current = index === state.step;
              return (
                <View key={status.title} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    <View style={[styles.dot, complete && styles.dotComplete, current && styles.dotCurrent]}>
                      {complete ? <Icon name="check" size={12} color="#FFFFFF" strokeWidth={2.5} /> : null}
                    </View>
                    {index < state.steps.length - 1 ? <View style={[styles.line, index < state.step && styles.lineComplete]} /> : null}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={[styles.statusTitle, !complete && !current && styles.pending]}>{status.title}</Text>
                    <Text style={styles.statusDetail}>{status.detail}</Text>
                    {current ? <Text style={styles.currentLabel}>Current step</Text> : null}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery destination</Text>
          <Text style={styles.addressName}>{state.recipient}</Text>
          <Text style={styles.addressText}>{state.addressLine}</Text>
          {state.phone ? <Text style={styles.addressText}>{state.phone}</Text> : null}
        </View>
        <Text style={styles.note}>Order status is provided by the saved order record. Live courier location is not available in the current coursework backend.</Text>
        <AppButton title="Back to home" onPress={onFinish} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  hero: { alignItems: 'center', paddingVertical: spacing.md },
  successIcon: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.successTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  successImage: { width: 34, height: 34 },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xs },
  statusCard: { marginTop: spacing.md, width: '100%', backgroundColor: colors.primaryTint, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  etaLabel: { ...typography.eyebrow, color: colors.primary },
  statusValue: { ...typography.title, color: colors.primary, marginTop: spacing.xs },
  createdAt: { ...typography.label, color: colors.textMuted, marginTop: spacing.xs },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  sectionTitle: { ...typography.heading, color: colors.text, marginBottom: spacing.md },
  timelineRow: { flexDirection: 'row', minHeight: 64 },
  timelineRail: { alignItems: 'center', width: 28, marginRight: spacing.sm },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  dotComplete: { backgroundColor: colors.success, borderColor: colors.success },
  dotCurrent: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  lineComplete: { backgroundColor: colors.success },
  timelineContent: { flex: 1, paddingBottom: spacing.md },
  statusTitle: { ...typography.body, color: colors.text, fontWeight: '700' },
  pending: { color: colors.textMuted, fontWeight: '400' },
  statusDetail: { ...typography.label, color: colors.textMuted, lineHeight: 18, marginTop: 3 },
  currentLabel: { ...typography.label, color: colors.primary, marginTop: 3 },
  addressName: { ...typography.body, color: colors.text, fontWeight: '700' },
  addressText: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs, lineHeight: 21 },
  note: { ...typography.label, color: colors.textMuted, lineHeight: 19 },
  cancelledBanner: { backgroundColor: colors.dangerTint, padding: spacing.md, borderRadius: radius.md },
  cancelledText: { ...typography.body, color: colors.danger },
});
