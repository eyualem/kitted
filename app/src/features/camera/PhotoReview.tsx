// Fit checks only. The camera unmounts while reviewing and the preview never sits behind actions.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONTROL_TEXT_MAX_SCALE, IconButton, KText, fixed, opacity, space } from '@/design-system';
import { demoPhoto } from '@/demo/demoPhotos';
import type { CheckMode } from '@/features/fitcheck/machine';
import { t } from '@/i18n/en';
import type { PhotoInput } from './startCheck';
import type { Issue } from './guidance';
import { issueTitle } from './guidanceCopy';

export interface Review {
  photo: PhotoInput;
  source: 'camera' | 'library';
  issue: Issue | null;
}

interface Props {
  review: Review;
  mode: CheckMode;
  checking: boolean;
  flash: boolean;
  onClose: () => void;
  onRetake: (withFlash: boolean) => void;
  onSend: () => void;
}

export function PhotoReview({ review, mode, checking, flash, onClose, onRetake, onSend }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { issue, photo, source } = review;
  const image = 'photoUri' in photo ? { uri: photo.photoUri } : demoPhoto(photo.photoId)?.source;
  const withFlash = source === 'camera' && issue?.reason === 'dark' && !flash;
  const retake = t(source === 'library' ? 'cam.retake.chooseAnother' : withFlash ? 'cam.retake.withFlash' : 'cam.retake.retake');
  const send = mode === 'shoeSnap' ? t(issue ? 'cam.review.anywaySnap' : 'cam.review.sendSnap')
    : mode === 'recheck' ? t(issue ? 'cam.review.anywayRecheck' : 'cam.review.sendRecheck')
    : t(issue ? 'cam.review.anyway' : 'cam.review.send');
  const title = checking ? t('cam.checking') : issue ? issueTitle(issue, 'fit') : t('cam.review.title');
  const canSend = !checking && (!issue || issue.allowUse);
  const body = !canSend ? t('cam.retake.noCount')
    : issue ? t('cam.review.anywayBody')
    : t(mode === 'shoeSnap' ? 'cam.review.snap' : mode === 'recheck' ? 'cam.review.recheck' : 'cam.review.body');
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility?.(title + ' ' + t('cam.review.original') + '. ' + t('cam.review.local'));
  }, [title]);
  // The first tap on Send locks both buttons at once, before the screen can leave, so a double tap sends one photo.
  const [sent, setSent] = useState(false);
  const sentRef = useRef(false);
  const lock = (press: () => void) => () => {
    if (sentRef.current) return;
    sentRef.current = true;
    setSent(true);
    press();
  };
  const action = (label: string, press: () => void, primary: boolean, locks = false) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: sent }}
      onPress={locks ? lock(press) : () => { if (!sentRef.current) press(); }}
      style={({ pressed }) => [styles.button, { backgroundColor: primary ? fixed.white : fixed.panelButton, opacity: sent ? opacity.disabled : pressed ? opacity.pressed : 1 }]}>
      <KText variant="headline" maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} color={primary ? fixed.indigo : fixed.white} style={styles.center}>{label}</KText>
    </Pressable>
  );
  const retry = action(retake, () => onRetake(withFlash), !!issue);
  return (
    <View style={{ flex: 1, backgroundColor: fixed.black, paddingTop: insets.top }}>
      <StatusBar style="light" />
      <View style={styles.bar}>
        <IconButton icon="close" variant="glass" diameter={44} label={t('cam.a11y.close')} onPress={onClose} />
        <KText variant="subheadline" color={fixed.white} style={[styles.center, { flex: 1 }]}>{t('cam.review.local')}</KText>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 12), gap: space.s }}>
        <Image source={image} cachePolicy="none" contentFit="contain" transition={0} style={{ height: height * 0.43, flexGrow: 1 }} />
        <KText variant="footnote" color={fixed.textDim} style={styles.center}>{t('cam.review.original')}</KText>
        <View style={styles.panel}>
          <KText variant="headline" color={fixed.white} accessibilityRole="header" style={styles.center}>{title}</KText>
          {!checking ? (
            <>
              <KText variant="subheadline" color={fixed.textDim} style={styles.center}>{body}</KText>
              {issue ? retry : null}
              {canSend ? action(send, onSend, !issue, true) : null}
              {!issue ? retry : null}
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.l, paddingVertical: space.xs },
  panel: { backgroundColor: fixed.panel, borderRadius: 28, marginHorizontal: space.s, padding: space.l, gap: space.m },
  button: { minHeight: 50, padding: space.m, borderRadius: 25, justifyContent: 'center' },
});
