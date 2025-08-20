import React from 'react';
import { Image, Pressable, StyleSheet, View, Text } from 'react-native';
import Video from 'react-native-video';
import { MediaItem } from '../types';

type MediaTileProps = {
  item: MediaItem;
  size: number;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

export const MediaTile: React.FC<MediaTileProps> = ({
  item,
  size,
  selected,
  onPress,
  onLongPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{ width: size, height: size }}
    >
      <View style={[styles.tile, selected && styles.sel]}>
        {item.type === 'photo' ? (
          <Image
            source={{ uri: item.uri }}
            style={styles.media}
            resizeMode="cover"
          />
        ) : (
          <View style={{ flex: 1 }}>
            <Video
              source={{ uri: item.uri }}
              style={styles.media}
              muted
              paused
            />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>▶</Text>
            </View>
          </View>
        )}
        {selected && (
          <View style={styles.check}>
            <Text style={styles.checkTxt}>✓</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#eee' },
  sel: { borderWidth: 2, borderColor: '#4a90e2' },
  media: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  badgeText: { color: '#fff', fontWeight: '700' },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#4a90e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkTxt: { color: 'white', fontWeight: '700' },
});
