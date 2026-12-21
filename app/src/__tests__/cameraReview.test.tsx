// The real screen and countdown over the simulator's bundled frame. Nothing leaves Jest.
// The only submission boundary is startCheck. The demo photo id stands in for the image.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { CameraScreen } from '@/features/camera/CameraScreen';
import { handLibraryPick } from '@/features/camera/libraryInbox';
import { discardTempPhoto } from '@/services/tempPhoto';
import { startCheck } from '@/features/camera/startCheck';

const mockParams: { review?: string; mode?: string; parent?: string } = {};
jest.mock('expo-router', () => ({ useLocalSearchParams: () => mockParams, router: { back: jest.fn() } }));
jest.mock('@/features/camera/startCheck', () => ({ startCheck: jest.fn(), lensFromParams: () => ({}) }));
jest.mock('@/data/db', () => ({ store: { getKv: async () => null, setKv: jest.fn() } }));
jest.mock('@/services/tempPhoto', () => ({ discardTempPhoto: jest.fn() }));
jest.mock('../../modules/kitted-vision', () => ({ assess: async () => null, hasCamera: false, KittedCameraView: null }));
jest.mock('@/demo/demoPhotos', () => ({ demoPhoto: () => ({ source: {}, aspect: 0.7, crop: { neck: 0.2, foot: 1, cx: 0.5 } }) }));
jest.mock('@/features/camera/FramingOverlay', () => ({ BodyOutline: () => null, LowerGuide: () => null }));
jest.mock('expo-image', () => ({ Image: () => null }));
jest.mock('expo-blur', () => ({ BlurView: () => null }));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(), ImpactFeedbackStyle: {}, notificationAsync: jest.fn(), NotificationFeedbackType: {} }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('react-native-reanimated', () => {
  const transition = { duration: () => undefined };
  return { View: jest.requireActual('react-native').View, FadeIn: transition, FadeInDown: transition, FadeOut: transition, FadeOutDown: transition };
});
jest.mock('@/design-system', () => {
  const { Text, Pressable } = jest.requireActual('react-native');
  const Button = ({ label, title, onPress }: {label?: string; title?: string; onPress: () => void}) =>
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress}><Text>{title}</Text></Pressable>;
  return {
    ...jest.requireActual('@/design-system/tokens'),
    KButton: Button, IconButton: Button, KText: Text, Numeral: Text, Icon: () => null,
    useTheme: () => ({ a11y: { reduceMotion: true }, isAccessibilitySize: false }),
  };
});

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  delete mockParams.review;
  delete mockParams.mode;
  delete mockParams.parent;
});
afterEach(() => { jest.useRealTimers(); });

async function advance(ms: number) {
  await act(async () => { jest.advanceTimersByTime(ms); });
}
async function tap(name: string | RegExp) {
  await fireEvent.press(screen.queryByLabelText(name) ?? screen.getByText(name));
}

it('keeps a good frame idle until armed, and cancellation stays cancelled', async () => {
  await render(<CameraScreen />);
  await advance(10000);
  expect(startCheck).not.toHaveBeenCalled();
  await tap('Start auto capture');
  await advance(2700);
  await tap('Cancel countdown');
  await advance(10000);
  expect(startCheck).not.toHaveBeenCalled();
  await tap('Start auto capture');
  await advance(8000);
  expect(screen.getByText('Send for score')).toBeTruthy();
  expect(startCheck).not.toHaveBeenCalled();
});

it('a manual capture can be discarded and only Send starts scoring', async () => {
  await render(<CameraScreen />);
  await tap(/^Take photo/);
  expect(startCheck).not.toHaveBeenCalled();
  await tap('Retake');
  expect(screen.queryByText('Send for score')).toBeNull();
  await tap(/^Take photo/);
  expect(startCheck).not.toHaveBeenCalled();
  await tap('Send for score');
  expect(startCheck).toHaveBeenCalledTimes(1);
  expect((startCheck as jest.Mock).mock.calls[0].slice(0, 2)).toEqual(['check', { photoId: 'p01b' }]);
});

it('Mirror shows the timer state and waits for confirmation after the count', async () => {
  await render(<CameraScreen />);
  await tap('Mirror');
  await tap('Timer off');
  expect(screen.getByText(/Timer 3s/)).toBeTruthy();
  await tap(/^(Take photo|Start 3s timer)/);
  await advance(1000);
  expect(screen.queryByText('Send for score')).toBeNull();
  await advance(2500);
  expect(screen.getByText('Send for score')).toBeTruthy();
  expect(startCheck).not.toHaveBeenCalled();
});

it('a missing person blocks sending including any override', async () => {
  mockParams.review = 'noPerson';
  await render(<CameraScreen />);
  await advance(500);
  expect(screen.getByText('Retake')).toBeTruthy();
  expect(screen.queryByText(/Send for score|Use anyway/i)).toBeNull();
  expect(startCheck).not.toHaveBeenCalled();
});

it('only the first forced dark frame warns and a clean retake can be sent', async () => {
  mockParams.review = 'dark';
  await render(<CameraScreen />);
  await advance(500);
  expect(screen.getByText('Send for score anyway')).toBeTruthy();
  await tap('Retake with flash');
  await tap('Take photo');
  expect(screen.getByText('Send for score')).toBeTruthy();
  expect(startCheck).not.toHaveBeenCalled();
});

it('closing a library preview discards its temporary file without sending', async () => {
  await render(<CameraScreen />);
  const photoUri = 'file:///tmp/review.jpg';
  await act(async () => { expect(handLibraryPick({ photoUri })).toBe(true); });
  expect(screen.getByText('Choose another')).toBeTruthy();
  await tap('Close camera');
  expect(discardTempPhoto).toHaveBeenCalledWith(photoUri);
  expect(startCheck).not.toHaveBeenCalled();
});

it.each([['recheck', 'Send for re-check'], ['shoeSnap', 'Send to complete check']])('keeps %s attached to the original check', async (mode, send) => {
  mockParams.mode = mode;
  mockParams.parent = 'original';
  await render(<CameraScreen />);
  await tap(/^Take/);
  expect(startCheck).not.toHaveBeenCalled();
  await tap(send);
  expect(startCheck).toHaveBeenCalledWith(mode, { photoId: 'p01b' }, 'original', {});
});
