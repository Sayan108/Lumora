import dayjs from 'dayjs';
import weekOfYear from 'dayjs/plugin/weekOfYear';
dayjs.extend(weekOfYear);

import CameraRoll, {
  PhotoIdentifier,
} from '@react-native-camera-roll/camera-roll';
import { Platform } from 'react-native';

import { GroupKey, MediaItem, Section, SortDir, SortKey } from './types';

export function sortItems(
  items: MediaItem[],
  key: SortKey,
  dir: SortDir,
): MediaItem[] {
  const m = [...items];
  m.sort((a, b) => {
    let av: number | string = 0;
    let bv: number | string = 0;
    if (key === 'date') {
      av = a.creationTime ?? 0;
      bv = b.creationTime ?? 0;
    } else if (key === 'name') {
      av = (a.filename || '').toLowerCase();
      bv = (b.filename || '').toLowerCase();
    } else if (key === 'size') {
      av = a.fileSize || 0;
      bv = b.fileSize || 0;
    }
    if (av < bv) return dir === 'asc' ? -1 : 1;
    if (av > bv) return dir === 'asc' ? 1 : -1;
    return 0;
  });
  return m;
}

export function groupItems(items: MediaItem[], key: GroupKey): Section[] {
  if (key === 'none') return [{ title: 'All', data: items }];
  const map = new Map<string, MediaItem[]>();
  const add = (k: string, it: MediaItem) => {
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(it);
  };
  items.forEach(it => {
    if (key === 'type') add(it.type === 'photo' ? 'Photos' : 'Videos', it);
    else if (key === 'week') {
      const d = dayjs(it.creationTime || 0);
      const label = `Week ${d.week()} — ${d
        .startOf('week')
        .format('DD MMM')}–${d.endOf('week').format('DD MMM YYYY')}`;
      add(label, it);
    } else if (key === 'month') {
      const d = dayjs(it.creationTime || 0);
      add(d.format('MMMM YYYY'), it);
    } else if (key === 'location') {
      if (it.location)
        add(
          `${it.location.latitude.toFixed(2)}, ${it.location.longitude.toFixed(
            2,
          )}`,
          it,
        );
    }
  });
  return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
}

export async function fetchAllMedia(after?: string) {
  // Pull both photos and videos. Include metadata we need for sort/group.
  const pageSize = 200; // large page for fewer paginations; tune per device
  const res = await CameraRoll.CameraRoll.getPhotos({
    first: pageSize,
    assetType: 'All',
    groupTypes: 'All',
    include: [
      'filename',
      'fileSize',
      'imageSize',
      'playableDuration',
      'location',
    ],
    after,
  });
  console.log('media types', res);
  const items: MediaItem[] = res.edges.map((edge: PhotoIdentifier) => {
    const n = edge.node;
    const isVideo = n.type?.startsWith('video') || n.type === 'video/mp4';
    return {
      id:
        Platform.OS === 'ios'
          ? n.image?.filename || n.image?.uri
          : n.image?.uri,
      uri: n.image?.uri,
      filename: n.image?.filename,
      type: isVideo ? 'video' : 'photo',
      fileSize: n.image?.fileSize,
      width: n.image?.width,
      height: n.image?.height,
      // playableDuration: n?.playableDuration,
      creationTime: n?.timestamp ? n.timestamp * 1000 : undefined,
      location: n?.location || null,
    } as MediaItem;
  });
  return { items, page_info: res.page_info };
}

export async function deleteMedia(uris: string[]) {
  await CameraRoll.CameraRoll.deletePhotos(uris);
}

import RNFS from 'react-native-fs';
export async function renameMediaFile(
  uri: string,
  newBaseName: string,
): Promise<string> {
  // Only works for file:// URIs with write permission
  if (!uri.startsWith('file://')) throw new Error('Cannot rename non-file URI');
  const ext = uri.split('.').pop() || '';
  const parent = uri.substring(0, uri.lastIndexOf('/'));
  const newPath = `${parent}/${newBaseName}.${ext}`;
  await RNFS.moveFile(
    uri.replace('file://', ''),
    newPath.replace('file://', ''),
  );
  return `file://${newPath.replace('file://', '')}`;
}
