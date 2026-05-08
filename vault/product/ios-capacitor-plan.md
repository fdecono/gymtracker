---
title: iOS Deployment Plan (Capacitor)
type: implementation-plan
status: ready
created: 2026-05-08
priority: medium
estimated-time: 3-5 days
---

# iOS Deployment Plan — Capacitor Wrapper

## Overview

Convert our Next.js PWA into a native iOS app using Capacitor, enabling:
- TestFlight distribution for beta testing
- Native iOS features (haptics, status bar, push notifications)
- Single codebase for web + iOS
- App Store deployment readiness

**Strategy**: Set up infrastructure now, distribute to TestFlight after Phase 1 (design implementation) is complete.

---

## Prerequisites

### Required Accounts
- [ ] **Apple Developer Program** membership ($99/year)
  - Sign up at: https://developer.apple.com/programs/
  - Approval time: 24-48 hours
  - Required for: TestFlight, App Store distribution

- [ ] **Apple ID** with 2FA enabled
  - Required for: App Store Connect, Xcode signing

### Required Software
- [ ] **Xcode 15+** (Mac only)
  - Download from App Store
  - Includes iOS Simulator
  - Size: ~15 GB

- [ ] **Physical iPhone** (for testing native features)
  - iOS 14.0+ required
  - USB cable for debugging
  - Haptics don't work in Simulator

### Required Knowledge
- Basic Xcode navigation (we'll guide you)
- Git branching (we'll create `ios-setup` branch)
- NPM/package management (already have this)

---

## Implementation Phases

### Phase 1: Capacitor Setup (Day 1 — 4 hours)

#### 1.1 Install Dependencies

```bash
cd /Users/fefi/Documents/Dev/Projects/gymtracker/frontend

# Core Capacitor
npm install @capacitor/core@6.0.0
npm install --save-dev @capacitor/cli@6.0.0

# iOS platform
npm install @capacitor/ios@6.0.0

# Native feature plugins
npm install @capacitor/haptics@6.0.0
npm install @capacitor/status-bar@6.0.0
npm install @capacitor/splash-screen@6.0.0
npm install @capacitor/app@6.0.0
```

**Verification**:
```bash
npx cap --version  # Should show 6.0.0
```

---

#### 1.2 Initialize Capacitor

```bash
npx cap init
```

**Prompts & Answers**:
```
? App name: GymTracker
? App Package ID: com.gymtracker.app
? Web asset directory: out
```

**What this creates**:
- `capacitor.config.ts` — Central config file
- `capacitor.config.json` — Auto-generated (don't edit)

---

#### 1.3 Configure Next.js for Static Export

**File**: `frontend/next.config.ts`

**Current**:
```typescript
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",  // ← For Docker
  turbopack: {},
};
```

**Change to**:
```typescript
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: process.env.BUILD_TARGET === 'ios' ? 'export' : 'standalone',
  trailingSlash: true,  // Required for iOS routing
  images: {
    unoptimized: true,  // Required for static export
  },
  turbopack: {},
};
```

**Why**:
- `output: 'export'` — Generates static HTML (Capacitor needs this)
- `trailingSlash: true` — Ensures `/plans/` works correctly on iOS
- `images: { unoptimized: true }` — Next.js Image optimization doesn't work with static export

**Note**: This change is backwards compatible with Docker deployment.

---

#### 1.4 Create Capacitor Config

**File**: `frontend/capacitor.config.ts` (new)

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gymtracker.app',
  appName: 'GymTracker',
  webDir: 'out',
  bundledWebRuntime: false,

  ios: {
    // Configure content insets for safe area (notch/home indicator)
    contentInset: 'automatic',

    // Disable scroll bounce for app-like feel
    scrollEnabled: false,

    // iOS deployment target
    minVersion: '14.0',
  },

  server: {
    // Use capacitor:// scheme for iOS (recommended)
    iosScheme: 'capacitor',

    // Allow navigation to external URLs
    allowNavigation: [
      'localhost',
      '*.gymtracker.app',  // Future production domain
    ],
  },

  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#121212',  // Match app background
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },

    StatusBar: {
      style: 'DARK',  // Dark mode always
      backgroundColor: '#121212',
      overlaysWebView: false,
    },
  },
};

export default config;
```

---

#### 1.5 Build and Add iOS Platform

```bash
# Build Next.js static export
BUILD_TARGET=ios npm run build

# Verify 'out' directory was created
ls -la out/  # Should see index.html, _next/, etc.

# Add iOS platform (generates /ios directory)
npx cap add ios

# Sync web assets to iOS project
npx cap sync ios
```

**What this creates**:
```
frontend/
  ios/                        ← New iOS project directory
    App/
      App/
        public/               ← Your web app files (synced)
        Assets.xcassets/      ← App icons, splash screens
        Info.plist            ← iOS app configuration
      App.xcodeproj/          ← Xcode project file
      App.xcworkspace/        ← Open this in Xcode
      Podfile                 ← iOS dependencies (CocoaPods)
```

**⚠️ IMPORTANT**: Never manually edit files in `ios/App/App/public/` — they are auto-generated by `npx cap sync`.

---

#### 1.6 Install iOS Dependencies

```bash
cd ios/App
pod install
cd ../..
```

**What this does**:
- Installs Capacitor iOS runtime
- Installs plugin dependencies
- Generates `.xcworkspace` file

**Verification**:
```bash
ls ios/App/App.xcworkspace  # Should exist
```

---

#### 1.7 Verify Setup

```bash
# Open Xcode project
npx cap open ios
```

**Xcode should open** with the GymTracker project.

**Initial checks**:
1. Select target: "App" (not "Pods")
2. Select scheme: "App"
3. Select device: "iPhone 15 Pro" (simulator)
4. Click ▶️ (Run) — app should build and launch in simulator

**Expected result**: Your PWA loads in simulator (though many features won't work until we add native code).

---

### Phase 2: Native Features Integration (Day 1-2 — 6 hours)

#### 2.1 Add Capacitor Initialization

**File**: `frontend/app/layout.tsx`

**Add at top**:
```typescript
'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
```

**Add inside RootLayout component** (after other hooks):
```typescript
// Initialize Capacitor plugins
useEffect(() => {
  if (Capacitor.isNativePlatform()) {
    // Configure status bar
    StatusBar.setStyle({ style: Style.Dark });
    StatusBar.setBackgroundColor({ color: '#121212' });

    // Hide splash screen after app loads
    SplashScreen.hide();
  }
}, []);
```

**Platform detection helper** (add to `frontend/lib/utils.ts`):
```typescript
import { Capacitor } from '@capacitor/core';

export const isIOS = () => Capacitor.getPlatform() === 'ios';
export const isWeb = () => Capacitor.getPlatform() === 'web';
export const isNative = () => Capacitor.isNativePlatform();
```

---

#### 2.2 Add Haptic Feedback

**Create**: `frontend/lib/haptics.ts` (new file)

```typescript
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNative } from './utils';

/**
 * Light haptic feedback for subtle interactions
 * Use for: navigation, button taps, toggles
 */
export const hapticsLight = async () => {
  if (!isNative()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Medium haptic feedback for standard interactions
 * Use for: set completion, timer buttons
 */
export const hapticsMedium = async () => {
  if (!isNative()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Heavy haptic feedback for important interactions
 * Use for: workout finish, PR achievement
 */
export const hapticsHeavy = async () => {
  if (!isNative()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Success notification haptic
 * Use for: workout saved, sync complete
 */
export const hapticsSuccess = async () => {
  if (!isNative()) return;

  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Warning notification haptic
 * Use for: rest timer warning
 */
export const hapticsWarning = async () => {
  if (!isNative()) return;

  try {
    await Haptics.notification({ type: NotificationType.Warning });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Error notification haptic
 * Use for: failed save, sync error
 */
export const hapticsError = async () => {
  if (!isNative()) return;

  try {
    await Haptics.notification({ type: NotificationType.Error });
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};

/**
 * Selection haptic (subtle tick)
 * Use for: slider, picker, scrolling through list
 */
export const hapticsSelection = async () => {
  if (!isNative()) return;

  try {
    await Haptics.selectionStart();
    await Haptics.selectionChanged();
    await Haptics.selectionEnd();
  } catch (error) {
    console.warn('Haptics not available:', error);
  }
};
```

---

#### 2.3 Integrate Haptics into Components

**File**: `frontend/components/SetRow.tsx`

**Import**:
```typescript
import { hapticsMedium } from '@/lib/haptics';
```

**Add to checkbox onChange**:
```typescript
onChange={(e) => {
  hapticsMedium();  // ← Add this
  onToggle(e.target.checked);
}}
```

---

**File**: `frontend/components/RestTimer.tsx`

**Import**:
```typescript
import { hapticsWarning, hapticsSuccess } from '@/lib/haptics';
```

**Add when timer completes**:
```typescript
useEffect(() => {
  if (timeLeft === 0 && !isPaused) {
    hapticsSuccess();  // ← Add this
    onComplete?.();
  }
}, [timeLeft, isPaused, onComplete]);
```

**Add when 10 seconds remaining**:
```typescript
useEffect(() => {
  if (timeLeft === 10 && !isPaused) {
    hapticsWarning();  // ← Add this
  }
}, [timeLeft, isPaused]);
```

---

**File**: `frontend/components/BottomNav.tsx`

**Import**:
```typescript
import { hapticsLight } from '@/lib/haptics';
```

**Add to Link onClick**:
```typescript
onClick={() => {
  hapticsLight();  // ← Add this
}}
```

---

#### 2.4 Configure Status Bar Behavior

**File**: `frontend/app/workout/page.tsx` (or active workout page)

**Import**:
```typescript
import { StatusBar } from '@capacitor/status-bar';
import { isNative } from '@/lib/utils';
```

**Hide status bar when in active workout**:
```typescript
useEffect(() => {
  if (isNative() && isActiveWorkout) {
    StatusBar.hide();
  }

  return () => {
    if (isNative()) {
      StatusBar.show();
    }
  };
}, [isActiveWorkout]);
```

---

### Phase 3: Assets & Branding (Day 2 — 4 hours)

#### 3.1 Create App Icon

**Design requirements**:
- **Master size**: 1024×1024 px
- **Background**: #121212 (dark gray, matching app)
- **Icon**: Purple dumbbell or "GT" monogram
- **Style**: Minimalist, flat design (no gradients, no text)
- **Safe area**: Keep important elements within center 900×900

**Tools**:
- Design in Figma/Sketch/Illustrator
- Or use https://www.appicon.co/ (upload 1024×1024 PNG)

**Required iOS sizes** (generated automatically):
- 20pt, 29pt, 40pt, 58pt, 60pt, 76pt, 80pt, 87pt, 120pt, 152pt, 167pt, 180pt, 1024pt

**Steps**:
1. Create 1024×1024 PNG
2. Use Xcode Asset Catalog or https://appicon.co/
3. Download generated `.appiconset` folder
4. Replace `ios/App/App/Assets.xcassets/AppIcon.appiconset/` contents
5. Run `npx cap sync ios`

---

#### 3.2 Create Splash Screen

**Design requirements**:
- **Size**: 2732×2732 px (universal size)
- **Background**: #121212
- **Content**: "GymTracker" wordmark + logo (centered)
- **Safe area**: Keep content within center 1500×1500

**Create assets**:
1. Design 2732×2732 PNG (splash@3x.png)
2. Create 1024×1024 PNG (splash.png)
3. Create 2048×2048 PNG (splash@2x.png)

**Add to Xcode**:
1. Open `ios/App/App/Assets.xcassets/`
2. Create new Image Set: "Splash"
3. Drag files into 1x, 2x, 3x slots
4. Update `capacitor.config.ts`:

```typescript
SplashScreen: {
  launchShowDuration: 2000,
  launchAutoHide: true,
  backgroundColor: '#121212',
  splashFullScreen: true,
  splashImmersive: true,
  layoutName: 'Splash',  // Matches image set name
  useDialog: false,
},
```

5. Run `npx cap sync ios`

---

#### 3.3 Update App Metadata

**File**: `ios/App/App/Info.plist`

**Add/update these keys**:
```xml
<key>CFBundleDisplayName</key>
<string>GymTracker</string>

<key>CFBundleName</key>
<string>GymTracker</string>

<key>CFBundleShortVersionString</key>
<string>0.1.0</string>

<key>CFBundleVersion</key>
<string>1</string>

<key>UIRequiresFullScreen</key>
<true/>

<key>UIStatusBarStyle</key>
<string>UIStatusBarStyleLightContent</string>

<key>UIViewControllerBasedStatusBarAppearance</key>
<true/>
```

**Note**: This file is auto-managed by Capacitor. For permanent changes, use `capacitor.config.ts` instead.

---

### Phase 4: Apple Developer Setup (Day 3 — 4 hours)

#### 4.1 Enroll in Apple Developer Program

1. Go to https://developer.apple.com/programs/enroll/
2. Sign in with Apple ID
3. Choose "Individual" enrollment ($99/year)
4. Complete payment
5. **Wait 24-48 hours** for approval email

**⚠️ BLOCKER**: Cannot proceed with 4.2-4.5 until approved.

---

#### 4.2 Create App ID

**Once approved**:

1. Go to https://developer.apple.com/account/
2. Navigate to "Certificates, Identifiers & Profiles"
3. Select "Identifiers" → Click "+" (Add)
4. Choose "App IDs" → Continue
5. Select "App" → Continue
6. Fill in:
   - **Description**: GymTracker iOS App
   - **Bundle ID**: Explicit → `com.gymtracker.app`
   - **Capabilities**: Enable these:
     - ✅ Push Notifications
     - ✅ Background Modes (for rest timer)
7. Register

---

#### 4.3 Create Certificates

**Development Certificate** (for local testing):

1. Open Xcode → Preferences → Accounts
2. Click "+" → Add Apple ID
3. Select your Apple ID → "Manage Certificates..."
4. Click "+" → "Apple Development"
5. Certificate auto-generated

**Distribution Certificate** (for TestFlight/App Store):

1. In Xcode Preferences → Accounts → Manage Certificates
2. Click "+" → "Apple Distribution"
3. Certificate auto-generated

**Alternative** (manual via web):
1. Developer portal → Certificates → "+"
2. Select "iOS Distribution" → Continue
3. Generate Certificate Signing Request (CSR) via Keychain Access
4. Upload CSR → Download certificate → Double-click to install

---

#### 4.4 Create Provisioning Profiles

**Development Profile**:

1. Developer portal → Profiles → "+"
2. Select "iOS App Development" → Continue
3. Select App ID: `com.gymtracker.app` → Continue
4. Select certificates → Continue
5. Select devices (your test iPhone) → Continue
6. Name: "GymTracker Development" → Generate
7. Download → Double-click to install

**Distribution Profile** (for TestFlight):

1. Profiles → "+"
2. Select "App Store" → Continue
3. Select App ID: `com.gymtracker.app` → Continue
4. Select distribution certificate → Continue
5. Name: "GymTracker Distribution" → Generate
6. Download → Double-click to install

**Or use Xcode auto-signing** (easier):
- Xcode → Project settings → Signing & Capabilities
- Check "Automatically manage signing"
- Select Team → Xcode handles profiles automatically

---

#### 4.5 Create App Store Connect Listing

1. Go to https://appstoreconnect.apple.com/
2. Click "My Apps" → "+" → "New App"
3. Fill in:
   - **Platforms**: iOS
   - **Name**: GymTracker
   - **Primary Language**: English (U.S.)
   - **Bundle ID**: com.gymtracker.app
   - **SKU**: gymtracker-ios-001
   - **User Access**: Full Access
4. Create

**Configure app information**:
1. Select "1.0 Prepare for Submission"
2. **App Information**:
   - Category: Health & Fitness
   - Subcategory: Fitness
   - Content Rights: Does not use third-party content
3. **Pricing & Availability**:
   - Price: Free
   - Availability: All countries
4. **Privacy Policy**: (Add URL later)
5. **App Privacy**: Configure data collection (Later)

---

### Phase 5: Build & Test (Day 3-4 — 4 hours)

#### 5.1 Configure Xcode Project

```bash
# Open Xcode
npx cap open ios
```

**Configure signing**:

1. Select "App" target (not Pods)
2. Go to "Signing & Capabilities" tab
3. Check "Automatically manage signing"
4. Select Team: Your Apple Developer team
5. Verify Bundle Identifier: `com.gymtracker.app`

**Add capabilities** (if needed):
1. Click "+ Capability"
2. Add:
   - Push Notifications
   - Background Modes → Enable "Background fetch" and "Remote notifications"

---

#### 5.2 Test on iOS Simulator

**Run in simulator**:
1. Select scheme: "App"
2. Select device: "iPhone 15 Pro" (or any iOS 14+ simulator)
3. Click ▶️ (Run) or press Cmd+R

**What to test**:
- [ ] App launches (splash screen shows)
- [ ] Status bar is dark
- [ ] Navigation works (bottom nav)
- [ ] PWA features work (offline mode, service worker)
- [ ] Routing works (no 404s)
- [ ] Forms work (plan import, workout logging)

**Known limitations in Simulator**:
- ❌ Haptics don't work (need real device)
- ❌ Push notifications limited
- ⚠️ Performance slower than real device

---

#### 5.3 Test on Physical Device

**Connect iPhone**:
1. Connect iPhone to Mac via USB
2. Trust computer on iPhone (popup)
3. In Xcode, select your iPhone from device dropdown
4. Click ▶️ (Run)

**First-time setup**:
- iOS may show "Untrusted Developer" error
- On iPhone: Settings → General → VPN & Device Management
- Tap your Apple ID → Trust

**What to test**:
- [ ] Haptics work (set completion, timer, navigation)
- [ ] Status bar theming correct
- [ ] Splash screen displays
- [ ] Performance smooth (60fps)
- [ ] Offline mode works (enable Airplane Mode)
- [ ] Safe area insets correct (notch, home indicator)

**Debug issues**:
- Open Safari → Develop → [Your iPhone] → localhost
- Use Web Inspector to debug

---

#### 5.4 Fix iOS-Specific Issues

**Common issues and fixes**:

**1. Safe area insets incorrect**

Add to `frontend/app/globals.css`:
```css
/* iOS safe area support */
body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

/* Prevent bottom nav from going under home indicator */
nav {
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
}
```

**2. Keyboard pushes content up**

Add to `capacitor.config.ts`:
```typescript
ios: {
  contentInset: 'automatic',
  scrollEnabled: false,
  keyboardResize: 'ionic',  // or 'native' or 'body'
},
```

**3. Status bar overlaps content**

Update `frontend/app/layout.tsx`:
```typescript
StatusBar.setOverlaysWebView({ overlay: false });
```

**4. Links open in Safari instead of in-app**

Already handled by Capacitor, but verify in `capacitor.config.ts`:
```typescript
server: {
  allowNavigation: ['localhost', '*.gymtracker.app'],
},
```

---

### Phase 6: Archive & TestFlight (Day 4 — 2 hours)

#### 6.1 Prepare for Archive

**1. Update version numbers**:

In Xcode:
- Select "App" target
- General tab
- Version: `0.1.0` (marketing version)
- Build: `1` (incremental build number)

**2. Select build configuration**:
- Edit Scheme → Run → Build Configuration → Release
- This optimizes build for production

**3. Select device**:
- Device dropdown → "Any iOS Device (arm64)"
- Cannot archive with Simulator selected

---

#### 6.2 Archive Build

**Create archive**:
1. Product → Archive (or Cmd+Shift+B)
2. Wait 3-10 minutes (first build is slow)
3. Xcode Organizer opens with archive

**Verify archive**:
- Check size (~20-30 MB)
- Check version (0.1.0)
- Check build (1)

---

#### 6.3 Upload to App Store Connect

**In Xcode Organizer**:

1. Select archive
2. Click "Distribute App"
3. Select "App Store Connect" → Next
4. Select "Upload" → Next
5. Select distribution options:
   - ✅ App Thinning: All compatible devices
   - ✅ Rebuild from Bitcode: Yes (deprecated in Xcode 14+, auto-skipped)
   - ✅ Strip Swift symbols: Yes
6. Automatic signing → Next
7. Review `GymTracker.ipa` contents → Upload
8. Wait 5-15 minutes

**Verify upload**:
1. Go to App Store Connect
2. My Apps → GymTracker → TestFlight tab
3. Wait for "Processing" to complete (~10-30 min)
4. Build appears under "iOS Builds"

---

#### 6.4 Configure TestFlight

**Once processing completes**:

1. Select build under TestFlight → iOS Builds
2. Provide **Export Compliance Information**:
   - Does your app use encryption? **No** (or Yes if using HTTPS, select "Exempt")
3. Add **Test Information**:
   - What's new: "Initial beta release for testing"
   - Description: "GymTracker MVP - Workout logging and plan management"
   - Feedback email: your-email@example.com
4. Save

**Create test group**:
1. TestFlight → Internal Testing (or External Testing)
2. Click "+" → Create New Group
3. Name: "Beta Testers"
4. Add build (0.1.0 build 1)
5. Add testers (email addresses)

**Submit for TestFlight review** (External Testing only):
- Required for external testers (not on your team)
- Review time: 1-2 days typically
- Internal testers can install immediately

---

#### 6.5 Invite Testers

**Internal testers** (Apple Developer team members):
- No review required
- Receive email invite immediately
- Install via TestFlight app

**External testers** (anyone):
- Requires TestFlight review (1-2 days)
- Once approved, receive email invite
- Install via TestFlight app

**Public link** (optional):
- TestFlight → Public Link → Enable
- Share link publicly (no review required for link itself)
- Limited to 10,000 testers

---

### Phase 7: Ongoing Maintenance (Post-launch)

#### 7.1 Update Workflow

**For web-only changes** (most updates):
```bash
cd frontend
BUILD_TARGET=ios npm run build
npx cap sync ios
# Deploy web build to hosting
# iOS app auto-updates next time it opens (no new binary needed)
```

**For native changes** (Capacitor updates, new plugins, config changes):
```bash
# Update dependencies
npm install @capacitor/core@latest
npm install @capacitor/ios@latest

# Sync to iOS
npx cap sync ios

# Increment build number in Xcode
# Archive and upload new build to TestFlight
```

---

#### 7.2 Version Numbering Strategy

**Marketing version** (user-facing):
- `0.1.0` — MVP beta (current)
- `0.2.0` — Design implementation complete (Phase 1)
- `1.0.0` — First public release (App Store)
- `1.1.0` — Minor feature updates
- `2.0.0` — Major features

**Build number** (incremental):
- Increment for every TestFlight upload
- Build 1, 2, 3, 4...
- Can reset when marketing version changes (optional)

---

#### 7.3 TestFlight Best Practices

**Build distribution**:
- Internal: Upload daily/weekly during active development
- External: Upload when stable (weekly or bi-weekly)

**Feedback collection**:
- Use TestFlight's built-in screenshot + feedback tool
- Ask testers to enable "Send Crash Reports"
- Monitor App Store Connect → TestFlight → Feedback

**Crash reporting**:
- TestFlight provides basic crash logs
- For better analytics, add Sentry or Firebase Crashlytics later

---

## Critical Path Summary

```
Day 1:
1. Install Capacitor dependencies (30 min)
2. Configure Next.js for static export (30 min)
3. Generate iOS project (30 min)
4. Add native features (haptics, status bar) (2 hours)

Day 2:
5. Create app icon + splash screen (3 hours)
6. Test on simulator (1 hour)

Day 3:
7. Apple Developer setup (2 hours, passive wait: 24-48h)
8. Configure Xcode signing (1 hour)
9. Test on physical device (1 hour)

Day 4:
10. Archive build (30 min)
11. Upload to TestFlight (30 min)
12. Configure TestFlight (1 hour)

Day 5:
13. TestFlight review (passive wait: 1-2 days)
14. Invite testers (30 min)
```

**Total active work: ~16-20 hours**
**Total calendar time: 4-5 days (including passive waits)**

---

## Files Modified Summary

### New Files
- `frontend/capacitor.config.ts` — Capacitor configuration
- `frontend/lib/haptics.ts` — Haptic feedback utilities
- `frontend/lib/utils.ts` — Platform detection helpers
- `ios/` — Entire iOS project directory (auto-generated)

### Modified Files
- `frontend/package.json` — Add Capacitor dependencies
- `frontend/next.config.ts` — Enable static export mode
- `frontend/app/layout.tsx` — Add Capacitor initialization
- `frontend/app/globals.css` — Add iOS safe area support
- `frontend/components/SetRow.tsx` — Add haptic feedback
- `frontend/components/RestTimer.tsx` — Add haptic feedback
- `frontend/components/BottomNav.tsx` — Add haptic feedback

### Generated Files (Don't Edit)
- `frontend/capacitor.config.json` — Auto-synced from .ts
- `ios/App/App/public/` — Web assets (synced by `cap sync`)
- `ios/App/Pods/` — iOS dependencies (managed by CocoaPods)

---

## Costs & Resources

### One-Time Costs
- **Apple Developer Program**: $99/year (required)
- **Mac computer**: Required for Xcode (can rent cloud Mac if needed)
- **Design tools**: Free (Figma, appicon.co)

### Ongoing Costs
- **Apple Developer**: $99/year renewal
- **No additional costs** for TestFlight (unlimited builds, unlimited testers)

### Time Investment
- **Initial setup**: 16-20 hours (one-time)
- **Weekly updates**: 30 min (web build + sync)
- **Monthly binaries**: 1-2 hours (new TestFlight build)

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Apple Developer approval delay | LOW | MEDIUM | Apply early, have backups ready |
| TestFlight review rejection | LOW | MEDIUM | Follow guidelines, clear test instructions |
| iOS-specific bugs | MEDIUM | MEDIUM | Thorough testing, beta feedback |
| Capacitor compatibility issues | LOW | MEDIUM | Use stable versions, read changelogs |
| Build size too large (>150 MB) | LOW | LOW | Optimize assets, enable app thinning |
| Web app breaks on iOS | MEDIUM | HIGH | Test both platforms in parallel |

---

## Success Criteria

### Phase 1 Complete (Setup)
- [ ] Capacitor installed and configured
- [ ] iOS project generated successfully
- [ ] App builds without errors
- [ ] Runs in iOS Simulator

### Phase 2 Complete (Native Features)
- [ ] Haptic feedback works on real device
- [ ] Status bar themed correctly
- [ ] Splash screen displays
- [ ] Safe area insets correct

### Phase 3 Complete (Assets)
- [ ] App icon displays on home screen
- [ ] Splash screen branded
- [ ] No placeholder assets

### Phase 4 Complete (Apple Setup)
- [ ] Apple Developer enrolled
- [ ] App ID created
- [ ] Certificates and profiles configured
- [ ] App Store Connect listing created

### Phase 5 Complete (Testing)
- [ ] Tested on simulator
- [ ] Tested on physical iPhone
- [ ] All core features work
- [ ] No critical bugs

### Phase 6 Complete (TestFlight)
- [ ] Archive created successfully
- [ ] Uploaded to App Store Connect
- [ ] TestFlight configured
- [ ] Beta testers invited
- [ ] Feedback collected

---

## Next Steps After This Plan

Once iOS infrastructure is set up:

1. **Defer TestFlight distribution** until Phase 1 (Design implementation) is complete
2. **Start Phase 1.1** (Schema migration) immediately
3. **Test iOS builds locally** during Phase 1 development
4. **Upload to TestFlight** once Phase 1.6 (Active workout) is complete
5. **Iterate based on beta feedback**

---

## References

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Capacitor iOS Setup](https://capacitorjs.com/docs/ios)
- [Apple Developer Portal](https://developer.apple.com/)
- [App Store Connect](https://appstoreconnect.apple.com/)
- [TestFlight Beta Testing](https://developer.apple.com/testflight/)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)

---

**Status**: Ready for implementation after Phase 1 completion.
