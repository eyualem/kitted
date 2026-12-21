// S2 Camera (02 D5; mockup 5): full-screen, always dark. Propped (front camera, guide, auto
// 3-2-1) or Mirror (rear camera, manual shutter, optional 3 s timer). No live face blur: he sees himself as
// in any camera; faces are hidden after capture, in photo prep (DECISIONS-LOG #54). On a phone
// the preview and guide come from kitted-vision (KittedCameraView); on the Simulator a bundled photo stands
// in (SimulatedPreview) and the shutter "shoots" it. Guidance (DECISIONS-LOG #100): the tip pill
// follows guidance.ts (light, framing, distance, motion), offers the flash when it's dark and is
// spoken in Propped; after a capture or a library pick a quick check opens the S3 panel when the
// photo is too dark or blurry. Every frame waits for a decision, including clear photos.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Linking, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { discardTempPhoto } from '@/services/tempPhoto';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONTROL_TEXT_MAX_SCALE, Icon, IconButton, KButton, KText, Numeral, cameraScrims, fixed, opacity, size, space, useTheme } from '@/design-system';
import { store } from '@/data/db';
import { demoPhoto } from '@/demo/demoPhotos';
import type { CheckMode } from '@/features/fitcheck/machine';
import { t } from '@/i18n/en';
import {
  KittedCameraView, assess, hasCamera, requestCameraPermission, takePhotoFrom, type CameraHandle, type CameraReadyEvent, type GuideEvent,
  type ViewBox,
} from '../../../modules/kitted-vision';
import { createAutoCapture, type Phase } from './autoCapture';
import { CAMERA_BACKGROUND, cameraFrame, flashControls } from './cameraControls';
import { BodyOutline, LowerGuide } from './FramingOverlay';
import { createExposureClock, createTipFilter, fitIssue, fitTip, type FitTip } from './guidance';
import { fitTipCopy, isSpokenTip } from './guidanceCopy';
import { PhotoReview, type Review } from './PhotoReview';
import { assessLine, simFitEvent, simIssue } from './simGuide';
import { lensFromParams, lensQuery, startCheck, type PhotoInput } from './startCheck';
import { guideLog } from './devLog';
import { onLibraryPick } from './libraryInbox';
import { Asset } from 'expo-asset';

type Mode = 'propped' | 'mirror';
const MODE_KEY = 'camera.mode';
const SIM_PHOTO = 'p01b';

const FIT_TIPS: readonly FitTip[] = ['dark', 'darkFlash', 'noPerson', 'mirrorAim', 'backlit', 'tooClose', 'shortMirror', 'tooFar', 'moveLeft', 'moveRight', 'moving', 'good', 'goodFull'];
const isGoodTip = (tip: FitTip) => tip === 'good' || tip === 'goodFull' || tip === 'darkFlash';
/** Problem tips are spoken at most this often (Propped), and not in the first moment after opening. */
const SPEAK_GAP_MS = 4000;
const SPEAK_AFTER_OPEN_MS = 1200;

export function CameraScreen() {
  const { isAccessibilitySize } = useTheme();
  const p = useLocalSearchParams<{ mode?: string; parent?: string; freeze?: string; occasion?: string; style?: string; guide?: string; review?: string; camMode?: string; part?: string }>();
  // From the morning/evening card: the card's occasion and style (#61).
  const lens = lensFromParams(p);
  const checkMode: CheckMode = p.mode === 'recheck' || p.mode === 'shoeSnap' ? p.mode : 'check';
  const snap = checkMode === 'shoeSnap';
  // A top-only check's snap (02 S9 "Top-only partial", #313): his pants and shoes, looked down at.
  const bottomSnap = snap && p.part === 'bottom';
  // Re-check: one plain note (founder, Oct 14: naming one piece, "Re-check · pants", read as if the rest were ignored).
  // The whole photo is read again; the fixed pieces and any swapped piece count, the rest keeps its first reading.
  const recheckNote = checkMode === 'recheck' ? { title: t('cam.recheck.title'), body: t('cam.recheck.body') } : null;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [mode, setMode] = useState<Mode>('propped');
  const [facing, setFacing] = useState<'front' | 'back'>(snap ? 'back' : 'front');
  const [flash, setFlash] = useState(false);
  // The tip pill wraps freely at the accessibility sizes, so the top bar's height is measured: the offer pills and
  // the snap guide's label sit under it instead of on top of the tip (a fixed 52 pt overlapped it at AX5, #313).
  const [topBarH, setTopBarH] = useState(44);
  const [timer, setTimer] = useState(false);
  // Auto capture ran out of frame mid-count: say so, and whether it restarts (report 3.2).
  const [stopped, setStopped] = useState(false);
  const screenReader = useRef(false);
  const prevPhase = useRef<Phase['kind']>('waiting');
  const [permission, setPermission] = useState<'asking' | 'granted' | 'denied'>(hasCamera ? 'asking' : 'granted');
  // Simulator: a bundled photo stands in for the live preview.
  const sim = demoPhoto(SIM_PHOTO)!;
  const simBox = useMemo(() => simulatedBody(sim, width, height), [sim, width, height]);
  // Demo screen 5 (freeze=1): the mockup's moment, "good" and counting "3". Demo screens 41–44:
  // one tip held (?guide=) or the after-shot panel (?review=), on the Simulator only.
  const frozen = p.freeze === '1' && !KittedCameraView && !snap;
  const simTip = !KittedCameraView ? FIT_TIPS.find((x) => x === p.guide) : undefined;
  const [guide, setGuide] = useState<GuideEvent>(frozen ? { state: 'good', body: simBox, faces: [] } : { state: 'noPerson', faces: [] });
  const [tip, setTip] = useState<FitTip>(frozen ? 'good' : 'noPerson');
  const [offerFlash, setOfferFlash] = useState(false);
  const [phase, setPhase] = useState<Phase>(frozen ? { kind: 'counting', n: 3 } : { kind: 'waiting' });
  const [whiteout, setWhiteout] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [armed, setArmed] = useState(false);
  const [demoIssue, setDemoIssue] = useState(p.review);
  const [failed, setFailed] = useState(false);
  const [checking, setChecking] = useState(false);
  // Where the bottom controls start (measured), so the body guide ends above them.
  const [controlsTop, setControlsTop] = useState<number | null>(null);
  const cam = useRef<CameraHandle>(null);
  const busy = useRef(false);
  const filter = useRef(createTipFilter<FitTip>());
  const exposure = useRef(createExposureClock());
  const opened = useRef(0);
  const lastSpoken = useRef(0);
  // The guide handler runs from native events; it reads the current mode and flash from here.
  const live = useRef({ mode, flash, counting: false });
  useEffect(() => {
    live.current = { mode, flash, counting: phase.kind === 'counting' };
  }, [mode, flash, phase.kind]);

  // A flip starts the other camera's exposure from scratch (#380).
  useEffect(() => exposure.current.reset(), [facing]);
  useEffect(() => {
    opened.current = Date.now();
  }, []);
  useEffect(() => {
    void store.getKv(MODE_KEY).then((m) => {
      if (p.camMode === 'mirror' || p.camMode === 'propped') m = p.camMode;
      if ((m !== 'mirror' && m !== 'propped') || snap) return;
      setMode(m);
      setFacing(m === 'mirror' ? 'back' : 'front');
    });
    if (hasCamera) void requestCameraPermission().then(setPermission);
  }, [snap, p.camMode]);
  // The timer lives in this screen, which stays mounted under the review, so a retake keeps mode and timer.
  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled?.().then((v) => { screenReader.current = v; });
    const sub = AccessibilityInfo.addEventListener?.('screenReaderChanged', (v: boolean) => { screenReader.current = v; });
    return () => sub?.remove?.();
  }, []);
  // One spoken stream: a screen reader's announcement, or the speaker for someone 2-3 m from the phone, never both.
  const say = (text: string, rate = 1.0) => {
    if (screenReader.current) AccessibilityInfo.announceForAccessibility?.(text);
    else Speech.speak(text, { rate });
  };

  // Only the explicit send action transfers ownership of the original to startCheck.
  const pending = useRef<PhotoInput | null>(null);
  const mounted = useRef(true);
  const auto = useRef<ReturnType<typeof createAutoCapture> | null>(null);
  const autoOnRef = useRef(false);
  const stopCapture = () => {
    autoOnRef.current = false;
    auto.current?.reset();
    setArmed(false);
    setStopped(false);
    void Speech.stop();
  };
  const releasePhoto = () => {
    const photo = pending.current;
    pending.current = null;
    if (photo && 'photoUri' in photo) discardTempPhoto(photo.photoUri);
  };
  useEffect(() => {
    mounted.current = true;
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') stopCapture();
    });
    return () => {
      mounted.current = false;
      sub.remove();
      releasePhoto();
    };
  }, []);
  const close = () => {
    mounted.current = false;
    stopCapture();
    releasePhoto();
    router.back();
  };
  const finish = () => {
    if (!review || checking || (review.issue && !review.issue.allowUse) || pending.current !== review.photo) return;
    pending.current = null;
    router.back();
    void startCheck(checkMode, review.photo, p.parent, lens);
  };
  const reviewPhoto = async (photo: PhotoInput, source: Review['source']) => {
    if (!mounted.current || pending.current) {
      if ('photoUri' in photo) discardTempPhoto(photo.photoUri);
      return;
    }
    stopCapture();
    pending.current = photo;
    busy.current = true;
    if ('photoId' in photo) {
      setReview({ photo, source, issue: source === 'camera' ? simIssue(demoIssue) : null });
      return;
    }
    setChecking(true);
    setReview({ photo, source, issue: null });
    try {
      const a = await assess(photo.photoUri, 'fit');
      if (pending.current !== photo) return;
      const issue = fitIssue(a, { needsPerson: !snap });
      if (issue) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setReview({ photo, source, issue });
    } catch {
      if (pending.current === photo) setReview({ photo, source, issue: { reason: 'cantFrame', allowUse: false } });
    } finally {
      if (pending.current === photo) setChecking(false);
    }
  };
  const discard = () => {
    releasePhoto();
    setDemoIssue(undefined);
    setReview(null);
    busy.current = false;
    stopCapture();
  };

  const capture = async () => {
    if (busy.current || !mounted.current) return;
    stopCapture();
    setFailed(false);
    busy.current = true;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!KittedCameraView) {
      if (__DEV__ && !demoIssue) void simAssess(sim.source);
      return reviewPhoto({ photoId: SIM_PHOTO }, 'camera');
    }
    try {
      if (flash && facing === 'front') {
        setWhiteout(true); // the front "flash": a white screen lights his face and clothes
        await new Promise((r) => setTimeout(r, 250));
      }
      const shot = await takePhotoFrom(cam.current);
      setWhiteout(false);
      if (!shot) throw new Error('no photo');
      if (__DEV__) {
        const dims = shot.width ? ` · ${shot.width}×${shot.height} · ${(shot.bytes / 1e6).toFixed(1)} MB · ${shot.ms} ms` : '';
        console.log(`[camera] captured (${mode}, ${facing} camera${flash ? ', flash' : ''})${dims}`);
      }
      await reviewPhoto({ photoUri: shot.uri }, 'camera');
    } catch {
      setWhiteout(false);
      setFailed(true);
      busy.current = false;
    }
  };
  const sayRef = useRef(say);
  const captureRef = useRef(capture);
  useEffect(() => {
    captureRef.current = capture;
    sayRef.current = say;
  });

  useEffect(() => {
    const a = createAutoCapture({
        setTimer: (fn, ms) => setTimeout(fn, ms),
        clearTimer: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
        onPhase: (ph) => {
          const was = prevPhase.current;
          prevPhase.current = ph.kind;
          setPhase(ph);
          if (ph.kind === 'counting') {
            setStopped(false);
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            sayRef.current(String(ph.n), 1.1); // he's 2–3 m away: he can't feel the tick
          } else if (ph.kind === 'waiting' && was === 'counting' && autoOnRef.current) {
            // Leaving the frame stopped the count. Auto capture is still on and restarts by itself.
            setStopped(true);
            sayRef.current(t('cam.auto.stopped'));
          }
        },
        onCapture: () => void captureRef.current(),
    });
    auto.current = a;
    return () => {
      a.dispose();
      // Closing the camera stops anything it was saying (#276).
      void Speech.stop();
    };
  }, []);

  const autoOn = armed && mode === 'propped' && !snap && !review;
  useEffect(() => {
    autoOnRef.current = autoOn;
  }, [autoOn]);
  const lastLog = useRef(0);
  const onGuide = (g: GuideEvent) => {
    if (busy.current || !mounted.current) return;
    setGuide(g);
    const { mode: m, flash: f, counting } = live.current;
    const now = Date.now();
    const r = fitTip(g, { mode: m, flash: f, settling: exposure.current.settling(now) });
    const prev = filter.current.shown;
    const shown = filter.current.feed(r.tip, now);
    setOfferFlash(r.offerFlash);
    if (shown !== prev) {
      setTip(shown);
      const text = fitTipCopy(shown).text;
      AccessibilityInfo.announceForAccessibility?.(text);
      // He's 2–3 m away in Propped and can't read the pill (02 D5: "spoken once per change, throttled").
      if (m === 'propped' && !counting && isSpokenTip(shown) && now - opened.current > SPEAK_AFTER_OPEN_MS && now - lastSpoken.current > SPEAK_GAP_MS) {
        lastSpoken.current = now;
        Speech.speak(text, { rate: 1.0 });
      }
      if (__DEV__) guideLog(`[guide] ${shown}${g.faces.length ? ` · ${g.faces.length} face(s) seen` : ''}`);
    }
    // DEV: the raw measures every 2 s, to tune the thresholds from the phone (#100).
    if (__DEV__ && g.luma !== undefined && now - lastLog.current > 2000) {
      lastLog.current = now;
      const f3 = (v?: number) => (v === undefined ? '–' : v.toFixed(3));
      guideLog(`[guide] luma ${f3(g.luma)} · him ${f3(g.subjectLuma)} · clipped ${f3(g.clipped)} · iso ${Math.round(g.iso ?? 0)}/${Math.round(g.maxIso ?? 0)} · 1/${g.exposure ? Math.round(1 / g.exposure) : '?'} s · motion ${f3(g.motion)} · body ${f3(g.bodyShare)}`);
    }
    if (autoOnRef.current) auto.current?.feed(r.ready && isGoodTip(shown));
  };

  // Simulator: one tip held for a demo screen (?guide=<tip>), or the review panel (?review=).
  useEffect(() => {
    if (KittedCameraView || snap || frozen) return;
    if (simTip) {
      const h = setInterval(() => onGuide(simFitEvent(simTip, simBox)), 100);
      return () => clearInterval(h);
    }
    if (demoIssue) {
      const h = setTimeout(() => void capture(), 300);
      return () => clearTimeout(h);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simTip, demoIssue, simBox, snap, frozen]);

  // Simulator: a scripted guide over the bundled photo (no one → too close → good → 3-2-1).
  useEffect(() => {
    if (KittedCameraView || snap || simTip || demoIssue || (frozen && !autoOn)) return;
    const steps: [number, GuideEvent][] = [
      [600, { state: 'tooClose', body: { ...simBox, height: simBox.height * 0.55 }, faces: [] }],
      [1800, { state: 'good', body: simBox, faces: [] }],
    ];
    const hs = steps.map(([ms, g]) => setTimeout(() => onGuide(g), ms));
    // Then steady "good" frames, like the real detector's ~10 per second.
    let keep: ReturnType<typeof setInterval> | undefined;
    const startKeep = setTimeout(() => (keep = setInterval(() => onGuide({ state: 'good', body: simBox, faces: [] }), 100)), 1800);
    return () => {
      hs.forEach(clearTimeout);
      clearTimeout(startKeep);
      if (keep) clearInterval(keep);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simBox, snap, frozen, demoIssue, autoOn]);

  // Mirror uses the rear camera (it sees his reflection, and it's the better camera); Propped
  // faces him. A manual flip still overrides until the next mode change (DECISIONS-LOG #82).
  const switchMode = (m: Mode) => {
    stopCapture();
    setMode(m);
    setFacing(m === 'mirror' ? 'back' : 'front');
    void store.setKv(MODE_KEY, m);
  };
  const pickFromLibrary = async () => {
    stopCapture();
    if (!KittedCameraView) {
      // Simulator: the sample photos (they replay saved readings), with "Choose from your photos"
      // (that pick comes back here for the quick check, through libraryInbox).
      router.push(`/sheets/sample-photos?mode=${checkMode}${p.parent ? `&parent=${p.parent}` : ''}&from=camera${lensQuery(lens)}`);
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, exif: false });
    const uri = res.canceled ? null : res.assets[0]?.uri;
    if (!uri) return;
    busy.current = true;
    await reviewPhoto({ photoUri: uri }, 'library');
  };
  useEffect(() => onLibraryPick(photo => { void reviewPhoto(photo, 'library'); }),
    // Listener stays with this cover. Only its check mode affects library assessment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snap]);
  const shutter = () => {
    if (busy.current || phase.kind === 'counting') return;
    if (mode === 'mirror' && timer && !snap) auto.current?.startCount();
    else void capture();
  };

  // --- render ----------------------------------------------------------------------------
  if (review) return (
    <PhotoReview review={review} mode={checkMode} checking={checking} flash={flash} onClose={close} onSend={finish}
      onRetake={withFlash => {
        if (withFlash) setFlash(true);
        discard();
        if (review.source === 'library') void pickFromLibrary();
      }} />
  );
  const counting = phase.kind === 'counting';
  // Propped offers auto capture as the main action, so the manual shutter says what it is.
  const takeNowLabel = mode === 'propped' && !snap;
  const tipView = failed ? { icon: null, text: t('cam.review.failed') } : snap ? { icon: null, text: t(bottomSnap ? 'cam.bottom.tip' : 'cam.shoe.tip') } : fitTipCopy(tip);
  const timerSlot = mode === 'mirror' && !snap;
  const flashUi = flashControls({ offered: offerFlash, flash, canOffer: !review && !snap, timerSlot });
  // The free band for the body guide: under the top bar, above the mode switch and shutter.
  const guideTop = insets.top + 3 + Math.max(topBarH, size.navCircle) + space.s;
  const guideBottom = (controlsTop ?? height - insets.bottom - 190) - space.s;
  if (cameraFrame(true, permission) === 'off') return <CameraOff onPick={() => void pickFromLibrary()} />;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {KittedCameraView ? (
        permission === 'granted' ? (
          <KittedCameraView
            ref={cam}
            style={StyleSheet.absoluteFill}
            facing={facing}
            torch={flash && facing === 'back'}
            onGuide={(e) => onGuide(e.nativeEvent)}
            onReady={(e) => logReady(e.nativeEvent)}
          />
        ) : null
      ) : (
        <>
          <Image source={sim.source} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
          {/* DEMO: the bundled photo stays bright; the dark demo states dim it like a dark room would. */}
          {simTip === 'dark' || simTip === 'darkFlash' || demoIssue === 'dark' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: fixed.demoDim }]} /> : null}
        </>
      )}

      <View style={[StyleSheet.absoluteFill, { experimental_backgroundImage: cameraScrims.top }]} pointerEvents="none" />
      <View style={[StyleSheet.absoluteFill, { experimental_backgroundImage: cameraScrims.bottom }]} pointerEvents="none" />

      {snap ? (
        <LowerGuide share={bottomSnap ? 0.6 : 0.4} label={t(bottomSnap ? 'cam.bottom.guide' : 'cam.shoe.guide')} width={width} height={height} minLabelTop={insets.top + 3 + topBarH + 8} />
      ) : guide.body && !review ? (
        <BodyOutline box={guide.body} solid={isGoodTip(tip)} width={width} height={height} minY={guideTop} maxY={guideBottom} />
      ) : null}

      {/* Top bar */}
      <View style={[styles.topBar, { top: insets.top + 3 }]} onLayout={(e) => setTopBarH(e.nativeEvent.layout.height)}>
        <IconButton icon="close" variant="glass" diameter={44} label={t('cam.a11y.close')} onPress={close} />
          <View style={styles.tip} accessibilityLiveRegion="polite">
            {tipView.icon ? <Icon name={tipView.icon} size="small" color={tipView.icon === 'checkFilled' ? fixed.good : fixed.indigo} /> : null}
            <KText variant="subheadline" weight="600" color={fixed.indigo} style={{ flexShrink: 1 }} numberOfLines={isAccessibilitySize ? 0 : 2}>
              {tipView.text}
            </KText>
          </View>
        {counting || timerSlot ? <View style={styles.slot} /> : flashUi.toggle ? (
          <IconButton icon={flash ? 'flash' : 'flashOff'} variant="glass" diameter={44} label={t(flash ? 'cam.a11y.flashOn' : 'cam.a11y.flashOff')} onPress={() => setFlash(!flash)} />
        ) : (
          <View style={styles.slot} />
        )}
      </View>

      {!counting && tip === 'shortMirror' && mode === 'mirror' && !snap && !review && !flashUi.offer ? (
        <View style={[styles.offerWrap, { top: insets.top + 3 + topBarH + 8 }]}>
          <Pressable onPress={() => switchMode('propped')} accessibilityRole="button" style={({ pressed }) => [styles.offer, { opacity: pressed ? opacity.pressed : 1 }]}>
            <KText variant="subheadline" weight="600" color={fixed.white}>
              {t('cam.proppedOffer')}
            </KText>
          </Pressable>
        </View>
      ) : null}

      {!counting && flashUi.offer ? (
        <View style={[styles.offerWrap, { top: insets.top + 3 + topBarH + 8 }]}>
          <Pressable onPress={() => setFlash(true)} accessibilityRole="button" style={({ pressed }) => [styles.offer, { opacity: pressed ? opacity.pressed : 1 }]}>
            <Icon name="flash" size="small" color={fixed.white} />
            <KText variant="subheadline" weight="600" color={fixed.white}>
              {t('cam.flashOffer')}
            </KText>
          </Pressable>
        </View>
      ) : null}

      {phase.kind === 'counting' ? (
        <View style={[styles.countWrap, { top: height * 0.44 - 60 }]} pointerEvents="none">
          <View style={styles.countCircle}>
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={styles.countInner} />
            <Numeral size={76} color={fixed.white}>
              {String(phase.n)}
            </Numeral>
          </View>
          <View style={styles.holdTag}>
            <KText variant="callout" weight="600" color={fixed.white}>
              {t('cam.countdown.hold')}
            </KText>
          </View>
        </View>
      ) : null}

      {/* Bottom controls */}
      <View style={[styles.bottom, { bottom: insets.bottom + 5 }]} onLayout={(e) => setControlsTop(e.nativeEvent.layout.y)}>
        {recheckNote && !counting ? (
          <View style={styles.recheckNote} accessible accessibilityLabel={`${recheckNote.title}. ${recheckNote.body}`}>
            <KText variant="subheadline" weight="600" color={fixed.white}>
              {recheckNote.title}
            </KText>
            <KText variant="footnote" color={fixed.white} style={{ opacity: 0.85, textAlign: 'center' }}>
              {recheckNote.body}
            </KText>
          </View>
        ) : null}
        {/* The caption above the controls says what the selected mode will do. */}
        {!counting && !snap ? (
          <View style={styles.caption} accessibilityLiveRegion={armed ? 'polite' : undefined}>
            <KText variant="subheadline" weight="600" color={fixed.white} maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} style={{ textAlign: 'center' }}>
              {armed ? t(stopped ? 'cam.auto.stopped' : 'cam.auto.waiting')
                : mode === 'propped' ? t('cam.auto.ready')
                : t(facing === 'back' ? 'cam.mirror.cue' : 'cam.mirror.cueFront')}
            </KText>
          </View>
        ) : null}
        {!armed && !counting && !snap ? (
          <View style={styles.modeSwitch} accessibilityRole="tablist" accessibilityLabel={t('cam.a11y.mode')}>
            {(['propped', 'mirror'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => switchMode(m)}
                accessibilityRole="tab"
                accessibilityLabel={t(m === 'propped' ? 'cam.mode.propped' : 'cam.mode.mirror')}
                accessibilityState={{ selected: mode === m }}
                // 32 pt pill + the track's padding: the slop brings the target to 44 pt.
                hitSlop={{ top: 6, bottom: 6 }}
                style={[styles.modeSeg, mode === m && { backgroundColor: fixed.lightPill }]}
              >
                <KText variant="subheadline" weight="600" maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} color={mode === m ? fixed.indigo : fixed.modeSwitchLabel}>
                  {t(m === 'propped' ? 'cam.mode.propped' : 'cam.mode.mirror')}
                </KText>
              </Pressable>
            ))}
          </View>
        ) : null}
        {/* One slot, one main action: Start, Stop or Cancel in Propped (it never moves); the timer in Mirror. */}
        {counting || (!snap && mode === 'propped') ? (
          <Pressable
            accessibilityRole="button"
            style={styles.autoButton}
            onPress={counting || armed ? stopCapture : () => { setFailed(false); setStopped(false); setArmed(true); }}
          >
            {!counting && !armed ? <Icon name="timer" size={18} color={fixed.indigo} /> : null}
            <KText variant="headline" color={fixed.indigo} maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} style={{ flexShrink: 1, textAlign: 'center' }}>
              {t(counting ? 'cam.auto.cancel' : armed ? 'cam.auto.stop' : 'cam.auto.start')}
            </KText>
          </Pressable>
        ) : !snap ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(timer ? 'cam.timer.stateOn' : 'cam.timer.stateOff')}
            style={({ pressed }) => [styles.timerButton, { opacity: pressed ? opacity.pressed : 1 }]}
            onPress={() => setTimer(!timer)}
          >
            <Icon name="timer" size={18} color={fixed.white} />
            <KText variant="headline" color={fixed.white} maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} style={{ flexShrink: 1, textAlign: 'center' }}>
              {t(timer ? 'cam.timer.stateOn' : 'cam.timer.stateOff')}
            </KText>
          </Pressable>
        ) : null}
        {/* While counting the row keeps its space (so Cancel doesn't move) but can't be reached. */}
        <View
          style={[styles.controls, counting && { opacity: 0 }]}
          pointerEvents={counting ? 'none' : 'auto'}
          accessibilityElementsHidden={counting}
          importantForAccessibility={counting ? 'no-hide-descendants' : 'auto'}
        >
          {!snap ? <View style={takeNowLabel ? styles.sideUp : undefined}><IconButton icon="photo" variant="glass" diameter={52} label={t('cam.a11y.library')} onPress={() => void pickFromLibrary()} /></View> : <View style={{ width: 52 }} />}
          <Pressable
            onPress={shutter}
            accessibilityRole="button"
            accessibilityLabel={snap ? t(bottomSnap ? 'cam.bottom.a11yShutter' : 'cam.shoe.a11yShutter') : takeNowLabel ? t('cam.shutter.now') : t('cam.a11y.shutter')}
            style={({ pressed }) => [styles.shutterWrap, { opacity: pressed ? opacity.pressed : 1 }]}
          >
            <View style={styles.shutter}>
              <View style={styles.shutterDisc} />
            </View>
            {takeNowLabel ? (
              <KText variant="subheadline" weight="600" color={fixed.white} maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} style={styles.shutterLabel}>{t('cam.shutter.now')}</KText>
            ) : null}
          </Pressable>
          <View style={takeNowLabel ? styles.sideUp : undefined}><IconButton icon="flip" variant="glass" diameter={52} label={t('cam.a11y.flip')} onPress={() => setFacing(facing === 'front' ? 'back' : 'front')} /></View>
        </View>
      </View>

      {whiteout ? <View style={[StyleSheet.absoluteFill, { backgroundColor: fixed.white }]} pointerEvents="none" /> : null}
    </View>
  );
}

/** C7 (#287): the camera's dark background with its close button, while consent is read (camera.tsx), so opening the
 *  camera never shows an empty white or black frame. The close button sits where the camera's own does. */
export function CameraShell() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.topBar, { top: insets.top + 3 }]}>
        <IconButton icon="close" variant="glass" diameter={44} label={t('cam.a11y.close')} onPress={() => router.back()} />
      </View>
    </View>
  );
}

/** S18 inside the cover: the camera is off; he can still choose a photo. */
function CameraOff({ onPick }: { onPick: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { justifyContent: 'center', padding: 24, gap: 16 }]}>
      <StatusBar style="light" />
      <View style={{ position: 'absolute', top: insets.top + 3, left: 18 }}>
        <IconButton icon="close" variant="glass" diameter={44} label={t('cam.a11y.close')} onPress={() => router.back()} />
      </View>
      <Icon name="camera" size={44} color={fixed.white} />
      <KText variant="body" color={fixed.white}>
        {t('camOff.text')}
      </KText>
      <KButton title={t('camOff.choose')} onPress={onPick} />
      <KButton title={t('common.openSettings')} kind="secondary" onPress={() => void Linking.openSettings()} />
    </View>
  );
}

/** DEV, Simulator: the real quick check on the bundled photo, logged (it proves the native check
 *  runs here; the demo still scores the bundled photo's saved reading). */
async function simAssess(source: number | string | object) {
  try {
    const asset = typeof source === 'number' ? await Asset.fromModule(source).downloadAsync() : null;
    if (!asset?.localUri) return;
    const a = await assess(asset.localUri, 'fit');
    guideLog(`[guide] simulator check of the bundled photo → ${fitIssue(a)?.reason ?? 'fine'} · ${assessLine(a)}`);
  } catch (e) {
    guideLog(`[guide] simulator check failed: ${String(e)}`);
  }
}

function logReady(r: CameraReadyEvent) {
  if (!__DEV__) return;
  const extra = r.photo
    ? ` · photo ${r.photo} · frames ${r.frames ?? '?'} · zsl ${r.zsl ? 'on' : 'off'} · thermal ${r.thermal ?? '?'} · sizes ${(r.photoSizes ?? []).join(', ')}`
    : ' · (older native build: reinstall for 12 MP)';
  console.log(`[camera] ready · ${r.facing}${extra}`);
}

/** Where the body sits in the bundled photo under `cover` (the mockup's PH crop table). */
function simulatedBody(photo: NonNullable<ReturnType<typeof demoPhoto>>, W: number, H: number): ViewBox {
  const iw = photo.aspect, ih = 1;
  const s = Math.max(W / iw, H / ih);
  const dw = iw * s, dh = ih * s;
  const ox = (dw - W) / 2, oy = (dh - H) / 2;
  const top = Math.max(0, photo.crop.neck - 0.1) * dh - oy;
  const bottom = Math.min(1, photo.crop.foot + 0.02) * dh - oy;
  const cx = photo.crop.cx * dw - ox;
  const w = (bottom - top) * 0.34;
  return { x: cx - w / 2, y: top, width: w, height: bottom - top };
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CAMERA_BACKGROUND },
  topBar: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  tip: {
    flexShrink: 1, minHeight: size.button, borderRadius: size.button / 2, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: fixed.lightPill,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  tipSpacer: { flex: 1 },
  /** The right slot kept while the flash toggle steps aside, so the tip pill doesn't move. */
  slot: { width: 44, height: 44 },
  countWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 8 },
  countCircle: {
    width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: fixed.countdownRing, backgroundColor: fixed.countdownBacking,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  countInner: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: 60, borderWidth: 8, borderColor: fixed.countdownInnerRing },
  // "Hold still" on a photo tag (03 §2.3: a text shadow alone was 1.0 over white).
  holdTag: {
    minHeight: size.detectionTag, borderRadius: size.detectionTag / 2, paddingHorizontal: space.m, paddingVertical: space.xs, justifyContent: 'center',
    backgroundColor: fixed.photoTag, borderWidth: 1, borderColor: fixed.photoTagBorder,
  },
  offerWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  offer: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: size.button, paddingHorizontal: 14, borderRadius: size.button / 2, backgroundColor: fixed.offerPill,
    borderWidth: 1, borderColor: fixed.offerPillBorder,
  },
  bottom: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: space.s, paddingBottom: 12 },
  caption: { backgroundColor: fixed.photoTag, borderRadius: 18, paddingHorizontal: space.m, paddingVertical: space.s, maxWidth: '92%' },
  autoButton: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: space.s, backgroundColor: fixed.white, paddingHorizontal: space.l, paddingVertical: space.s, minHeight: 46, maxWidth: '92%', borderRadius: 24 },
  recheckNote: { alignItems: 'center', gap: 2, maxWidth: 320, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: 16, backgroundColor: fixed.modeSwitchBacking, marginBottom: 0 },
  modeSwitch: { maxWidth: '94%', flexDirection: 'row', padding: space.xs, borderRadius: 20, backgroundColor: fixed.modeSwitchBacking },
  modeSeg: { flexShrink: 1, paddingVertical: 6, paddingHorizontal: space.m, borderRadius: 16, minHeight: 32, justifyContent: 'center' },
  controls: { alignSelf: 'stretch', paddingHorizontal: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shutterWrap: { alignItems: 'center' },
  shutter: { width: 88, height: 88, borderRadius: 44, borderWidth: 4, borderColor: fixed.white, alignItems: 'center', justifyContent: 'center' },
  shutterLabel: { marginTop: space.xs, textAlign: 'center' },
  /** With the "Take now" label under the shutter, the side buttons stay level with the round shutter. */
  sideUp: { marginBottom: 26 },
  timerButton: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: space.s, backgroundColor: fixed.modeSwitchBacking, paddingHorizontal: space.l, paddingVertical: space.s, minHeight: 46, maxWidth: '92%', borderRadius: 24, borderWidth: 1, borderColor: fixed.offerPillBorder },
  shutterDisc: { width: 70, height: 70, borderRadius: 35, backgroundColor: fixed.white },
});
