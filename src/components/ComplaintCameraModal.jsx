import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import ScreenContainer from './ScreenContainer';
import ScreenHeader from './ScreenHeader';
import { colors, radius, spacing, typography } from '../theme/theme';

export default function ComplaintCameraModal({ visible, onClose, onPhotoTaken }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [error, setError] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const takePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;
    setIsCapturing(true);
    setError(null);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, skipProcessing: true });
      if (!photo?.uri) throw new Error('The photo could not be captured. Try again.');
      onPhotoTaken(photo.uri);
      onClose();
    } catch (captureError) {
      setError(captureError?.message || 'The camera could not capture this photo.');
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScreenContainer className="flex-1 bg-akeela-background">
        <ScreenHeader title="Attach a photo" onBack={onClose} />
        <View style={styles.content}>
          {!permission?.granted ? (
            <>
              <Text style={styles.message}>Camera access is needed to attach a photo to your complaint.</Text>
              <AppButton title="Allow camera access" onPress={requestPermission} />
            </>
          ) : (
            <>
              <View style={styles.preview}>
                {visible ? <CameraView ref={cameraRef} style={styles.camera} facing="back" /> : null}
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <AppButton title={isCapturing ? 'Capturing...' : 'Take photo'} onPress={takePhoto} disabled={isCapturing} />
            </>
          )}
          <AppButton title="Cancel" variant="secondary" onPress={onClose} />
        </View>
      </ScreenContainer>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, padding: spacing.md, gap: spacing.md },
  preview: { flex: 1, minHeight: 320, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.disabled },
  camera: { flex: 1 },
  message: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  error: { ...typography.label, color: colors.danger },
});
