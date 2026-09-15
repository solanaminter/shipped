/**
 * Shipped — share-card capture + share (the growth loop).
 *
 * Native: captures the ShareCard view with react-native-view-shot and
 * opens the OS share sheet via expo-sharing. Web: opens the share card
 * screen; capture falls back to the system screenshot.
 */
import { Platform, Share } from 'react-native';
import { analytics } from './analytics';

function loadViewShot(): any | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-view-shot');
  } catch {
    return null;
  }
}

function loadSharing(): any | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-sharing');
  } catch {
    return null;
  }
}

export async function shareWeeklyCard(
  viewRef: React.RefObject<any>,
  shareText: string,
): Promise<boolean> {
  analytics.track('share_card_sent', {});
  const ViewShot = loadViewShot();
  const Sharing = loadSharing();

  if (ViewShot?.captureRef && Sharing) {
    try {
      const uri: string = await ViewShot.captureRef(viewRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, {
          dialogTitle: 'Share your week',
          mimeType: 'image/png',
        });
        return true;
      }
    } catch {
      // fall through to text share
    }
  }

  try {
    await Share.share({ message: shareText });
    return true;
  } catch {
    return false;
  }
}
