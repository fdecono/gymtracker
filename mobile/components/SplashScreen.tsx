import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

/**
 * GymTracker Splash Screen
 * Animated launch splash with wordmark build animation
 *
 * Design spec: design_handoff_splash/README.md
 */

interface SplashScreenProps {
  onAnimationComplete?: () => void;
}

export function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  // Animation values
  const gOpacity = useRef(new Animated.Value(0)).current;
  const gTranslateX = useRef(new Animated.Value(154)).current;
  const gTranslateY = useRef(new Animated.Value(6)).current;

  const tOpacity = useRef(new Animated.Value(0)).current;
  const tTranslateX = useRef(new Animated.Value(28)).current;
  const tTranslateY = useRef(new Animated.Value(6)).current;

  const ymOpacity = useRef(new Animated.Value(0)).current;
  const ymTranslateY = useRef(new Animated.Value(4)).current;

  const rackerOpacity = useRef(new Animated.Value(0)).current;
  const rackerTranslateY = useRef(new Animated.Value(4)).current;

  const footerOpacity = useRef(new Animated.Value(0)).current;
  const footerTranslateY = useRef(new Animated.Value(4)).current;

  useEffect(() => {
    // G and T animation (starts at 150ms, duration 1600ms total)
    Animated.sequence([
      Animated.delay(150),
      // Fade in (280ms)
      Animated.parallel([
        Animated.parallel([
          Animated.timing(gOpacity, {
            toValue: 1,
            duration: 280,
            useNativeDriver: true,
          }),
          Animated.timing(gTranslateY, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(tOpacity, {
            toValue: 1,
            duration: 280,
            useNativeDriver: true,
          }),
          Animated.timing(tTranslateY, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
          }),
        ]),
      ]),
      // Hold (400ms)
      Animated.delay(400),
      // Slide to position (920ms)
      Animated.parallel([
        Animated.timing(gTranslateX, {
          toValue: 0,
          duration: 920,
          easing: (t: number) => {
            // cubic-bezier(0.7, 0, 0.25, 1) approximation
            return t * t * (3 - 2 * t);
          },
          useNativeDriver: true,
        }),
        Animated.timing(tTranslateX, {
          toValue: 0,
          duration: 920,
          easing: (t: number) => {
            return t * t * (3 - 2 * t);
          },
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // "ym" animation (starts at 1600ms)
    Animated.sequence([
      Animated.delay(1600),
      Animated.parallel([
        Animated.timing(ymOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(ymTranslateY, {
          toValue: 0,
          duration: 550,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // "racker" animation (starts at 1700ms, 100ms after ym)
    Animated.sequence([
      Animated.delay(1700),
      Animated.parallel([
        Animated.timing(rackerOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(rackerTranslateY, {
          toValue: 0,
          duration: 550,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Footer animation (starts at 2300ms)
    Animated.sequence([
      Animated.delay(2300),
      Animated.parallel([
        Animated.timing(footerOpacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(footerTranslateY, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // Animation complete at ~3000ms
      // Add a small buffer before calling completion
      setTimeout(() => {
        onAnimationComplete?.();
      }, 500);
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <LinearGradient
        colors={['#3A1E78', '#1F0D52', '#0B0420']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      >
        {/* Ambient glows */}
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={['rgba(167,139,250,0.18)', 'transparent']}
            locations={[0, 0.35]}
            start={{ x: 0.18, y: 0.75 }}
            end={{ x: 0.18 + 0.35, y: 0.75 + 0.35 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['rgba(167,139,250,0.12)', 'transparent']}
            locations={[0, 0.3]}
            start={{ x: 0.85, y: 0.22 }}
            end={{ x: 0.85 + 0.3, y: 0.22 + 0.3 }}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </LinearGradient>

      {/* Wordmark */}
      <View style={styles.wordmarkContainer}>
        {/* G */}
        <Animated.View
          style={[
            styles.letterContainer,
            {
              opacity: gOpacity,
              transform: [
                { translateX: gTranslateX },
                { translateY: gTranslateY },
              ],
            },
          ]}
        >
          <Text style={[styles.wordmark, styles.gymLetter]}>G</Text>
        </Animated.View>

        {/* ym */}
        <Animated.View
          style={[
            styles.letterContainer,
            {
              opacity: ymOpacity,
              transform: [{ translateY: ymTranslateY }],
            },
          ]}
        >
          <Text style={[styles.wordmark, styles.gymLetter]}>ym</Text>
        </Animated.View>

        {/* T */}
        <Animated.View
          style={[
            styles.letterContainer,
            {
              opacity: tOpacity,
              transform: [
                { translateX: tTranslateX },
                { translateY: tTranslateY },
              ],
            },
          ]}
        >
          <Text style={[styles.wordmark, styles.trackerLetter, styles.trackerT]}>
            T
          </Text>
        </Animated.View>

        {/* racker */}
        <Animated.View
          style={[
            styles.letterContainer,
            {
              opacity: rackerOpacity,
              transform: [{ translateY: rackerTranslateY }],
            },
          ]}
        >
          <Text style={[styles.wordmark, styles.trackerLetter]}>racker</Text>
        </Animated.View>
      </View>

      {/* Footer */}
      <Animated.View
        style={[
          styles.footer,
          {
            opacity: footerOpacity,
            transform: [{ translateY: footerTranslateY }],
          },
        ]}
      >
        <Text style={styles.footerText}>
          DEVELOPED BY <Text style={styles.footerEmphasis}>FEFI</Text>
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0420',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordmarkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterContainer: {
    // Letters are positioned inline
  },
  wordmark: {
    fontSize: 62,
    fontWeight: '800',
    letterSpacing: -1.8,
    lineHeight: 62,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
      android: {
        fontFamily: 'sans-serif',
      },
    }),
  },
  gymLetter: {
    color: '#000000',
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 22,
    // Note: React Native doesn't support text-stroke
    // We're using solid color for MVP; for production, consider react-native-svg
  },
  trackerLetter: {
    color: '#6B47C7',
  },
  trackerT: {
    textShadowColor: 'rgba(107,71,199,0.55)',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 24,
  },
  footer: {
    position: 'absolute',
    bottom: 56,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    fontWeight: '500',
    color: 'rgba(255,255,255,0.42)',
  },
  footerEmphasis: {
    fontWeight: '600',
    color: 'rgba(255,255,255,0.72)',
  },
});
