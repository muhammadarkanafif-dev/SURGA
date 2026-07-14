// Stub untuk react-native-maps di platform web
// Maps tidak support web, diganti dengan placeholder kosong
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MapView = ({ style, children }) => (
  <View style={[styles.container, style]}>
    <Text style={styles.text}>Peta tidak tersedia di web</Text>
    {children}
  </View>
);

const Marker = () => null;
const Callout = () => null;
const Circle = () => null;
const Polygon = () => null;
const Polyline = () => null;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    borderRadius: 12,
  },
  text: {
    color: '#64748b',
    fontSize: 14,
  },
});

export default MapView;
export { Marker, Callout, Circle, Polygon, Polyline };
export const PROVIDER_GOOGLE = 'google';
export const PROVIDER_DEFAULT = null;
