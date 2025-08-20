export type SortKey = 'date' | 'name' | 'size';
export type SortDir = 'asc' | 'desc';
export type GroupKey = 'none' | 'type' | 'week' | 'month' | 'location';

export type MediaItem = {
  id: string; // localIdentifier/uri as stable id
  uri: string;
  filename?: string;
  type: 'photo' | 'video';
  fileSize?: number; // bytes
  width?: number;
  height?: number;
  playableDuration?: number; // seconds for videos
  creationTime?: number; // epoch ms
  location?: { latitude: number; longitude: number } | null;
};

export type Section = { title: string; data: MediaItem[] };
