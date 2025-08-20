import { Platform } from 'react-native';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';

/**
 * Checks + requests Android gallery/storage permissions in series.
 * Returns true if all permissions are granted (or limited).
 */
export async function requestGalleryPermissions(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true; // Only Android handled
  }

  const androidPerms = [
    PERMISSIONS.ANDROID.READ_MEDIA_IMAGES, // Android 13+
    PERMISSIONS.ANDROID.READ_MEDIA_VIDEO, // Android 13+
    PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE, // Android 12 and below
  ];

  for (const perm of androidPerms) {
    try {
      // Step 1: Check if permission already granted
      let status = await check(perm);

      // Step 2: If not granted → request
      if (status !== RESULTS.GRANTED && status !== RESULTS.LIMITED) {
        status = await request(perm);
      }

      // Step 3: If still not granted → fail
      if (status !== RESULTS.GRANTED && status !== RESULTS.LIMITED) {
        return false;
      }
    } catch (e) {
      console.warn('Permission error:', perm, e);
    }
  }

  return true;
}
