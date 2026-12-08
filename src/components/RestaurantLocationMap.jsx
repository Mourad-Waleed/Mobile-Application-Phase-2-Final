import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/theme';










export default function RestaurantLocationMap({ maps, coordinate, title, approximate = false }) {
  if (!maps || !coordinate) return null;

  const { default: MapView, Marker, PROVIDER_GOOGLE } = maps;

  return (
    <View style={styles.container}>
      <View style={styles.mapWrap}>
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={{ ...coordinate, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          toolbarEnabled={false}
          accessibilityLabel={`Map showing ${title}`}
        >
          <Marker coordinate={coordinate} title={title} pinColor={colors.primary} />
        </MapView>
      </View>
      {approximate ? (
        <Text style={styles.note}>Approximate area location (demo data), not the exact address.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  mapWrap: {
    height: 180,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: {
    flex: 1,
  },
  note: {
    ...typography.label,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
