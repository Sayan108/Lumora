import React from 'react';
import { Modal, View, Image, StyleSheet, Pressable, Text } from 'react-native';
import Video from 'react-native-video';
import { MediaItem } from '../types';

export const ViewerModal: React.FC<{
  visible: boolean;
  item?: MediaItem;
  onClose: () => void;
}> = ({ visible, item, onClose }) => {
  if (!item) return null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {item.type === 'photo' ? (
          <Image
            source={{ uri: item.uri }}
            style={styles.media}
            resizeMode="contain"
          />
        ) : (
          <Video
            source={{ uri: item.uri }}
            style={styles.media}
            controls
            resizeMode="contain"
          />
        )}
        <Pressable style={styles.close} onPress={onClose}>
          <Text style={styles.closeTxt}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  media: { flex: 1 },
  close: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  closeTxt: { color: 'white', fontWeight: '700' },
});
