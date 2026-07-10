import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/theme';

const CategoryBadge = ({ name, active }) => (
  <TouchableOpacity style={[styles.badge, active && styles.activeBadge]}>
    <Text style={[styles.text, active && styles.activeText]}>{name}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  activeBadge: { backgroundColor: COLORS.primary },
  text: { color: '#666', fontSize: 14 },
  activeText: { color: '#FFF', fontWeight: '600' },
});

export default CategoryBadge;