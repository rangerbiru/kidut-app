import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { copy } from '@/copy/id';
import { alpha, dismiss, duration, floating, palettes, radius, size, space, spring, useTheme, withAlpha } from '@/theme';
import { Txt } from './Txt';

export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Sheet({ visible, onClose, title, children }: SheetProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(height);
  const fade = useSharedValue(0);
  const sheetHeight = useSharedValue(height);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      y.set(reduced ? 0 : withSpring(0, spring.sheet));
      fade.set(withTiming(1, { duration: reduced ? duration.fast : duration.base }));
      return;
    }
    if (!reduced) y.set(withTiming(height, { duration: duration.base }));
    fade.set(withTiming(0, { duration: reduced ? duration.fast : duration.base }, (done) => {
      if (done) scheduleOnRN(setMounted, false);
    }));
  }, [visible, mounted, reduced, height, y, fade]);

  const drag = Gesture.Pan()
    .onUpdate((e) => { y.set(Math.max(0, e.translationY)); })
    .onEnd((e) => {
      if (e.translationY > sheetHeight.value * dismiss.ratio || e.velocityY > dismiss.velocity) scheduleOnRN(onClose);
      else y.set(withSpring(0, spring.snap));
    });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }], opacity: reduced ? fade.value : 1 }));
  const scrim = useAnimatedStyle(() => ({ opacity: fade.value }));

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: withAlpha(palettes.light.ink, alpha.scrim) }, scrim]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.common.close} />
        </Animated.View>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
          <Animated.View
            onLayout={(e) => { sheetHeight.set(e.nativeEvent.layout.height); }}
            style={[
              { maxHeight: '90%', backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: insets.bottom + space.x4 },
              floating(),
              panel,
            ]}
          >
            <GestureDetector gesture={drag}>
              <View style={{ alignItems: 'center', paddingTop: space.x3, paddingBottom: space.x3, gap: space.x3 }}>
                <View style={{ width: size.sheetHandleWidth, height: size.sheetHandleHeight, borderRadius: radius.full, backgroundColor: colors.line }} />
                {title ? <Txt variant="heading" accessibilityRole="header">{title}</Txt> : null}
              </View>
            </GestureDetector>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space.x5, gap: space.x3 }}>
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
