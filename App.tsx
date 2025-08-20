import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
  Share,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import ShareLib from 'react-native-share';
import { useMedia } from './src/hooks/useMedia';
import { GroupKey, MediaItem, SortDir, SortKey } from './src/types';
import { deleteMedia, renameMediaFile } from './src/utils';
import { TopBar } from './src/components/topBar';
import { MediaGrid } from './src/components/mediaGrid';
import { ViewerModal } from './src/components/viewerModal';
import { requestGalleryPermissions } from './src/hooks/usePermission';

const App: React.FC = () => {
  const [permissn, setpermissn] = useState(false);
  useEffect(() => {
    (async () => {
      const granted = await requestGalleryPermissions();
      setpermissn(true);
      console.log('All gallery permissions granted:', granted);
    })();
  }, []);
  const {
    sections,
    loading,
    loadMore,
    hasNextPage,
    sortKey,
    sortDir,
    groupKey,
    setSortKey,
    setSortDir,
    setGroupKey,
  } = useMedia();

  const [fastScroll, setFastScroll] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewerItem, setViewerItem] = useState<MediaItem | undefined>(
    undefined,
  );
  const selectedItems = useMemo(
    () => sections.flatMap(s => s.data).filter(i => selectedIds.includes(i.id)),
    [sections, selectedIds],
  );

  console.log(permissn, 'permission');

  if (!permissn) {
    return (
      <SafeAreaView
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <StatusBar barStyle="dark-content" />
        <Text>Grant Photos permission to continue.</Text>
      </SafeAreaView>
    );
  }

  const onShare = async () => {
    try {
      if (selectedItems.length === 0) return;
      await ShareLib.open({ urls: selectedItems.map(i => i.uri) });
    } catch (e) {}
  };

  const onDelete = async () => {
    if (selectedItems.length === 0) return;
    Alert.alert('Delete', `Delete ${selectedItems.length} item(s)?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMedia(selectedItems.map(i => i.uri));
            Alert.alert('Deleted');
          } catch (e: any) {
            Alert.alert('Delete failed', e?.message || 'Error');
          }
        },
      },
    ]);
  };

  const onRename = async () => {
    if (selectedItems.length !== 1)
      return Alert.alert('Rename', 'Select exactly one item');
    const it = selectedItems[0];
    let newName = it.filename?.replace(/\.[^.]+$/, '') || 'renamed';
    // Quick prompt replacement (simple). In real app, use a custom modal with TextInput.
    newName = '';
    try {
      const newUri = await renameMediaFile(it.uri, newName);
      Alert.alert('Renamed', newUri);
    } catch (e: any) {
      Alert.alert('Rename failed', e?.message || 'Error');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <StatusBar barStyle="dark-content" />
      <TopBar
        sortKey={sortKey}
        sortDir={sortDir}
        groupKey={groupKey}
        setSortKey={setSortKey as (k: SortKey) => void}
        setSortDir={setSortDir as (d: SortDir) => void}
        setGroupKey={setGroupKey as (g: GroupKey) => void}
        fastScroll={fastScroll}
        setFastScroll={setFastScroll}
      />

      <MediaGrid
        sections={sections}
        loading={loading}
        loadMore={loadMore}
        fastScroll={fastScroll}
        onSelectChanged={setSelectedIds}
        onOpen={it => setViewerItem(it)}
      />

      {/* Bottom Action Bar */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: 10,
          backgroundColor: 'rgba(255,255,255,0.95)',
          flexDirection: 'row',
          gap: 10,
          justifyContent: 'space-between',
          borderTopWidth: 1,
          borderTopColor: '#eee',
        }}
      >
        <Text style={{ fontWeight: '700' }}>{selectedIds.length} selected</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Text
            onPress={onShare}
            style={{ fontWeight: '700', color: '#1d4ed8' }}
          >
            Share
          </Text>
          <Text
            onPress={onRename}
            style={{ fontWeight: '700', color: '#1d4ed8' }}
          >
            Rename
          </Text>
          <Text
            onPress={onDelete}
            style={{ fontWeight: '700', color: '#ef4444' }}
          >
            Delete
          </Text>
        </View>
      </View>

      <ViewerModal
        visible={!!viewerItem}
        item={viewerItem}
        onClose={() => setViewerItem(undefined)}
      />
    </SafeAreaView>
  );
};

export default App;
