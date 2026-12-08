import { ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import FormMessage from '../components/FormMessage';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { colors, radius, spacing, typography } from '../theme/theme';
import useDeliveryAddressViewModel from '../viewmodels/useDeliveryAddressViewModel';

export default function DeliveryAddressScreen({ initialAddress, mode = 'checkout', onBack, onConfirm }) {
  const { state, actions } = useDeliveryAddressViewModel({ initialAddress, onConfirm });
  const field = (key) => ({
    value: state.form[key],
    onChangeText: (value) => actions.update(key, value),
    error: state.errors[key],
  });

  return (
    <ScreenContainer className="flex-1">
      <ScreenHeader title={mode === 'saved' ? "Saved delivery address" : "Delivery address"} onBack={onBack} />
      <ScrollView className="flex-1" contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={styles.title}>{mode === 'saved' ? "Your saved address" : "Where should we deliver?"}</Text>
          <Text style={styles.subtitle}>Use an Egyptian mobile number so the delivery contact can reach you.</Text>
        </View>
        <View style={styles.formCard}>
          <TextField label="Recipient name *" placeholder="Your name" autoCapitalize="words" {...field('recipient')} />
          <TextField label="Egyptian mobile number *" placeholder="010 1234 5678" keyboardType="phone-pad" {...field('phone')} />
          <TextField label="Street and area *" placeholder="Street, district, city" {...field('street')} />
          <View style={styles.row}>
            <View style={styles.half}><TextField label="Building *" placeholder="Building no." {...field('building')} /></View>
            <View style={styles.half}><TextField label="Apartment" placeholder="Floor / unit" {...field('apartment')} /></View>
          </View>
          <TextField label="Delivery instructions (optional)" placeholder="Landmark, gate code, etc." multiline numberOfLines={3} textAlignVertical="top" {...field('instructions')} />
          {mode !== 'saved' ? (
            <>
              <AppButton title={state.saveAddress ? 'Saved address will be updated' : 'Save address for next time'} variant="secondary" onPress={() => actions.setSaveAddress(!state.saveAddress)} />
              <Text style={styles.saveHint}>{state.saveAddress ? 'This address will be saved to your profile.' : 'This address will only be used for this order.'}</Text>
            </>
          ) : null}
        </View>
        <FormMessage message={state.formError} />
        <AppButton title={state.isSubmitting ? 'Saving...' : mode === 'saved' ? 'Save address' : 'Confirm address'} onPress={actions.submit} disabled={state.isSubmitting} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  intro: { marginBottom: spacing.xs },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, lineHeight: 22, marginTop: spacing.xs },
  formCard: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  saveHint: { ...typography.label, color: colors.textMuted },
});
