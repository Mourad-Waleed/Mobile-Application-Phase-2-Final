import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppButton from '../components/AppButton';
import ComplaintCameraModal from '../components/ComplaintCameraModal';
import FormMessage from '../components/FormMessage';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { colors, radius, spacing, typography } from '../theme/theme';
import useComplaintViewModel from '../viewmodels/useComplaintViewModel';
import { useState } from 'react';

export default function ComplaintsScreen({ user, onBack }) {
  const { state, actions } = useComplaintViewModel({ user });
  const [cameraVisible, setCameraVisible] = useState(false);

  return (
    <ScreenContainer className="flex-1 bg-akeela-background">
      <ScreenHeader title="Complaints and feedback" onBack={onBack} />
      <ScrollView className="flex-1" contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text className="text-sm text-akeela-muted">Tell us what happened. Your message is saved on this device first and sent when a connection is available.</Text>
        <View style={styles.card}>
          <TextField label="Subject" value={state.subject} onChangeText={actions.setSubject} error={state.errors.subject} placeholder="What is the issue about?" maxLength={80} />
          <TextField label="Complaint details" value={state.message} onChangeText={actions.setMessage} error={state.errors.message} placeholder="Describe the issue and include any useful details." multiline numberOfLines={6} textAlignVertical="top" maxLength={2000} />
          <TouchableOpacity style={styles.attachButton} onPress={() => setCameraVisible(true)}>
            <Text style={styles.attachText}>{state.imageUri ? 'Retake or replace photo' : 'Attach a photo'}</Text>
          </TouchableOpacity>
          {state.imageUri ? (
            <View style={styles.photoRow}>
              <Image source={{ uri: state.imageUri }} style={styles.photo} />
              <TouchableOpacity onPress={actions.removeImage}><Text style={styles.remove}>Remove photo</Text></TouchableOpacity>
            </View>
          ) : null}
          <FormMessage message={state.formError} />
          <FormMessage message={state.successMessage} />
          <Text style={styles.counter}>{state.message.length}/2000 characters</Text>
        </View>
        <AppButton title={state.isSubmitting ? 'Sending...' : 'Send complaint'} onPress={actions.send} disabled={state.isSubmitting} />
      </ScrollView>
      <ComplaintCameraModal visible={cameraVisible} onClose={() => setCameraVisible(false)} onPhotoTaken={actions.setImageUri} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, gap: spacing.md },
  attachButton: { borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  attachText: { ...typography.label, color: colors.primary },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  photo: { width: 76, height: 76, borderRadius: radius.sm },
  remove: { ...typography.label, color: colors.danger },
  counter: { ...typography.label, color: colors.textMuted, textAlign: 'right' },
});
