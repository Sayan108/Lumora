import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  SectionList,
  SectionListRenderItemInfo,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MediaTile } from './mediaTiles';
import { Section, MediaItem } from '../types';

// Utility: chunk array into rows for grid rendering
const chunkArray = <T,>(arr: T[], size: number): T[][] => {
  return arr.reduce<T[][]>((acc, _, i) => {
    if (i % size === 0) acc.push(arr.slice(i, i + size));
    return acc;
  }, []);
};

export const MediaGrid: React.FC<{
  sections: Section[];
  loading: boolean;
  loadMore: () => void;
  fastScroll: boolean;
  onSelectChanged: (ids: string[]) => void;
  onOpen: (item: MediaItem) => void;
}> = ({ sections, loading, loadMore, fastScroll, onSelectChanged, onOpen }) => {
  const [tileSize, setTileSize] = useState(120);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const listRef = useRef<SectionList<MediaItem[]>>(null);

  // how many columns can fit
  const numColumns = useMemo(
    () => Math.max(3, Math.floor(380 / tileSize)),
    [tileSize],
  );

  // prepare data: each section's data is chunked into rows
  const dataSections = useMemo(
    () =>
      sections.map(s => ({
        ...s,
        data: chunkArray(s.data, numColumns),
      })),
    [sections, numColumns],
  );

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = { ...prev, [id]: !prev[id] };
      onSelectChanged(Object.keys(next).filter(k => next[k]));
      return next;
    });
  };

  // item is now a row (MediaItem[])
  const renderItem = ({ item }: SectionListRenderItemInfo<MediaItem[]>) => (
    <View style={styles.row}>
      {item.map(media => (
        <MediaTile
          key={media.id}
          item={media}
          size={tileSize}
          selected={!!selected[media.id]}
          onPress={() =>
            Object.values(selected).some(Boolean)
              ? toggle(media.id)
              : onOpen(media)
          }
          onLongPress={() => toggle(media.id)}
        />
      ))}
    </View>
  );

  const renderSectionHeader = ({ section }: any) => (
    <View style={styles.header}>
      <Text style={styles.headerText}>{section.title}</Text>
    </View>
  );

  return (
    <SectionList
      ref={listRef}
      sections={dataSections}
      keyExtractor={(row, index) =>
        row.map(m => m.id).join('-') + index.toString()
      }
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      contentContainerStyle={styles.content}
      onEndReachedThreshold={0.5}
      onEndReached={loadMore}
      ListFooterComponent={
        loading ? <ActivityIndicator style={{ marginVertical: 20 }} /> : null
      }
      windowSize={fastScroll ? 5 : 21}
      removeClippedSubviews
    />
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 80,
    gap: 6,
    backgroundColor: 'white',
  },
  row: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    justifyContent: 'flex-start',
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
  },
  headerText: {
    fontWeight: '800',
    color: '#333',
  },
});
