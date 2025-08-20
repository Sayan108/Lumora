import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { GroupKey, SortDir, SortKey } from '../types';

export const TopBar: React.FC<{
  sortKey: SortKey;
  sortDir: SortDir;
  groupKey: GroupKey;
  setSortKey: (k: SortKey) => void;
  setSortDir: (d: SortDir) => void;
  setGroupKey: (g: GroupKey) => void;
  fastScroll: boolean;
  setFastScroll: (b: boolean) => void;
}> = ({
  sortKey,
  sortDir,
  groupKey,
  setSortKey,
  setSortDir,
  setGroupKey,
  fastScroll,
  setFastScroll,
}) => {
  const pill = (label: string, onPress: () => void, active = false) => (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active && styles.pillActive]}
    >
      <Text style={[styles.pillTxt, active && styles.pillTxtActive]}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <Text style={styles.title}>Library</Text>
        {pill(
          fastScroll ? 'Fast' : 'Fine',
          () => setFastScroll(!fastScroll),
          fastScroll,
        )}
      </View>
      <View style={styles.row}>
        <Text style={styles.lbl}>Sort</Text>
        {pill('Date', () => setSortKey('date'), sortKey === 'date')}
        {pill('Name', () => setSortKey('name'), sortKey === 'name')}
        {pill('Size', () => setSortKey('size'), sortKey === 'size')}
        {pill(sortDir === 'asc' ? 'Asc' : 'Desc', () =>
          setSortDir(sortDir === 'asc' ? 'desc' : 'asc'),
        )}
      </View>
      <View style={styles.row}>
        <Text style={styles.lbl}>Group</Text>
        {(['none', 'type', 'week', 'month', 'location'] as GroupKey[]).map(g =>
          pill(g, () => setGroupKey(g), groupKey === g),
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: 'white',
  },
  title: { fontSize: 22, fontWeight: '800', marginRight: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginVertical: 6,
    gap: 8,
  },
  lbl: { fontWeight: '700', marginRight: 8 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#f1f1f1',
  },
  pillActive: { backgroundColor: '#e1effe' },
  pillTxt: { fontWeight: '600', color: '#333' },
  pillTxtActive: { color: '#1d4ed8' },
});
