---
title: Expo Implementation Plan
type: implementation-plan
status: active
created: 2026-05-08
target-platform: iOS (React Native)
---

# Expo Implementation Plan

**Platform**: Native iOS (React Native via Expo)
**Design Source**: `ClaudeDesign/design_handoff_gymtracker/`
**Timeline**: 20-26 days (4-5 weeks)

---

## Technology Stack

### Core
- **Expo SDK 52+** (or latest stable)
- **Expo Router** (file-based routing, similar to Next.js App Router)
- **TypeScript** (strict mode)
- **React Native** (latest)

### Data & Storage
- **expo-sqlite** (local database, replaces IndexedDB)
- **@tanstack/react-query** (API caching + sync)
- **zustand** (global state management)

### Native Features
- **expo-haptics** (tactile feedback on set complete, PR)
- **expo-notifications** (rest timer alerts)
- **expo-status-bar** (dark mode, translucent)
- **react-native-safe-area-context** (notch/home indicator insets)

### UI & Graphics
- **React Native StyleSheet** (no Tailwind)
- **react-native-svg** (charts: volume bars, e1RM line, PR list)
- **react-native-reanimated** (60fps animations)
- **react-native-gesture-handler** (swipes, pull-to-refresh)

### Build & Distribution
- **EAS Build** (cloud iOS builds)
- **EAS Update** (OTA updates, post-approval)
- **EAS Submit** (App Store submission)

---

## Phase 1A: Foundation (3-4 days)

### Task 1A.1: Initialize Expo Project

**Command**:
```bash
npx create-expo-app@latest mobile --template tabs
cd mobile
npx expo install expo-router react-native-safe-area-context react-native-screens
```

**Configuration**:
- Enable Expo Router in `app.json`
- TypeScript strict mode
- iOS deployment target: 14.0+
- Bundle identifier: `com.gymtracker.app`

**Deliverables**:
- `mobile/` directory with Expo project
- `app/` directory for Expo Router routes
- `tsconfig.json` with strict mode

---

### Task 1A.2: Configure Expo SQLite

**Install**:
```bash
npx expo install expo-sqlite
```

**Schema** (port from `backend/db/schema.sql`):
```typescript
// lib/database.ts
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('gymtracker.db');

export const initDatabase = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      day INTEGER,
      is_active INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      name TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('warmup','power','main','aux')),
      order_index INTEGER NOT NULL,
      rounds INTEGER,
      time INTEGER,
      notes TEXT,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      section_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      target_sets INTEGER NOT NULL,
      target_reps TEXT NOT NULL,
      target_weight REAL,
      notes TEXT,
      FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plan_id TEXT,
      plan_name TEXT,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      duration_seconds INTEGER,
      notes TEXT,
      synced INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY,
      workout_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      section_name TEXT,
      order_index INTEGER NOT NULL,
      reps INTEGER NOT NULL,
      weight REAL,
      rpe INTEGER,
      is_warmup INTEGER DEFAULT 0,
      notes TEXT,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS personal_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      record_type TEXT NOT NULL CHECK(record_type IN ('max-weight','max-reps','max-volume')),
      value REAL NOT NULL,
      workout_id TEXT NOT NULL,
      achieved_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      operation TEXT NOT NULL CHECK(operation IN ('create','update','delete')),
      entity TEXT NOT NULL CHECK(entity IN ('plan','workout','exercise')),
      entity_id TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      attempts INTEGER DEFAULT 0,
      last_attempt INTEGER,
      error TEXT
    );
  `);
};
```

**Deliverables**:
- `lib/database.ts` with schema init
- TypeScript types for all tables
- CRUD helpers for plans, workouts, exercises

---

### Task 1A.3: Port Design Tokens to React Native

**Source**: `ClaudeDesign/design_handoff_gymtracker/design-system.md`

**File**: `constants/Tokens.ts`

```typescript
export const Tokens = {
  // Colors
  bg: {
    base: '#121212',      // bg.0
    elevated1: '#1E1E1E', // bg.1
    elevated2: '#232323', // bg.2
    elevated3: '#2C2C2E', // bg.3
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#E0E0E0',
    tertiary: '#A1A1A6',
    disabled: '#6C6C70',
  },
  accent: {
    primary: '#A78BFA',
    hover: '#B99DFB',
    pressed: '#9570F9',
    soft: 'rgba(167, 139, 250, 0.15)',
  },
  semantic: {
    success: '#30D158',
    warning: '#FF9F0A',
    error: '#FF453A',
    info: '#64D2FF',
  },
  border: '#38383A',
  separator: '#48484A',

  // Spacing (8px grid)
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 40,
    xxxxl: 48,
  },

  // Border Radius
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 9999,
  },

  // Typography
  font: {
    regular: 'System',
    mono: 'Menlo',
  },
  fontSize: {
    xs: 11,
    sm: 12,
    base: 13,
    md: 14,
    lg: 15,
    xl: 17,
    xxl: 20,
    xxxl: 24,
    xxxxl: 34,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.1,
    normal: 1.5,
    relaxed: 1.6,
  },
  letterSpacing: {
    tight: -0.6,
    normal: -0.3,
    wide: 0.5,
  },
};
```

**Deliverables**:
- `constants/Tokens.ts` with all design tokens
- Type-safe access to colors, spacing, typography

---

### Task 1A.4: API Client + Offline Sync Queue

**File**: `lib/api.ts`

```typescript
import { create } from 'zustand';
import { db } from './database';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';

interface SyncQueueState {
  pending: number;
  syncing: boolean;
  syncAll: () => Promise<{ success: number; failed: number }>;
}

export const useSyncQueue = create<SyncQueueState>((set, get) => ({
  pending: 0,
  syncing: false,
  syncAll: async () => {
    set({ syncing: true });

    const queue = db.getAllSync<QueueItem>('SELECT * FROM sync_queue ORDER BY created_at ASC');
    let success = 0;
    let failed = 0;

    for (const item of queue) {
      try {
        const response = await fetch(`${API_URL}/${item.entity}s`, {
          method: item.operation === 'create' ? 'POST' : item.operation === 'update' ? 'PUT' : 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(JSON.parse(item.data)),
        });

        if (response.ok) {
          db.runSync('DELETE FROM sync_queue WHERE id = ?', [item.id]);
          success++;
        } else {
          throw new Error(`API error: ${response.status}`);
        }
      } catch (error) {
        db.runSync('UPDATE sync_queue SET attempts = attempts + 1, last_attempt = ?, error = ? WHERE id = ?',
          [Date.now(), String(error), item.id]
        );
        failed++;
      }
    }

    set({ syncing: false, pending: db.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM sync_queue')?.count || 0 });
    return { success, failed };
  },
}));
```

**Deliverables**:
- `lib/api.ts` with fetch helpers
- `lib/syncQueue.ts` with Zustand store
- Auto-sync on app foreground

---

### Task 1A.5: Shared Components

**Components**:
- `Button.tsx` (primary, secondary, outlined, ghost)
- `Card.tsx` (elevation levels, borders)
- `Input.tsx` (text, number, weight/reps steppers)
- `SectionPill.tsx` (emoji + name + meta)
- `BottomNav.tsx` (3 tabs: Workouts / History / Progress)

**Example**: `components/Button.tsx`

```typescript
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Tokens } from '@/constants/Tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outlined' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, styles[variant], disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? Tokens.text.primary : Tokens.accent.primary} />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    borderRadius: Tokens.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Tokens.spacing.lg,
  },
  primary: {
    backgroundColor: Tokens.accent.primary,
  },
  secondary: {
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Tokens.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: Tokens.fontSize.md,
    fontWeight: Tokens.fontWeight.semibold,
  },
  primaryText: {
    color: Tokens.text.primary,
  },
  secondaryText: {
    color: Tokens.text.primary,
  },
  outlinedText: {
    color: Tokens.text.primary,
  },
  ghostText: {
    color: Tokens.accent.primary,
  },
});
```

**Deliverables**:
- 5 reusable components in `components/`
- TypeScript prop interfaces
- Consistent styling with Tokens

---

## Phase 1B: Core Screens (10-12 days)

Each screen implementation includes:
1. Route file in `app/`
2. Data fetching with React Query
3. Native components (no web HTML)
4. Gestures (swipe back, pull-to-refresh)
5. Haptics where appropriate

### Screen Mapping (Design → Expo Router)

| Design Screen | Expo Route | Component |
|---------------|------------|-----------|
| Home | `app/(tabs)/index.tsx` | Home screen |
| Upload | `app/plans/new.tsx` | Upload (modal) |
| Workout preview | `app/plans/[id].tsx` | Preview |
| Active workout | `app/workout/[id].tsx` | Active (List) |
| Session summary | `app/workout/[id]/summary.tsx` | Summary |
| History | `app/(tabs)/history.tsx` | History list |
| Session detail | `app/history/[id].tsx` | Detail |
| Progress | `app/(tabs)/progress.tsx` | Charts |

---

### Task 1B.1: Home Screen

**File**: `app/(tabs)/index.tsx`

**Layout**:
- SafeAreaView with top inset (60px equivalent)
- Date label (Friday, 8 May)
- "Workouts" h1
- Today's plan card (gradient, if active plan exists)
- "Saved plans · N" header + "+ Add" button
- FlatList of plan cards (section pills)

**Key Differences from Web**:
- Use `FlatList` instead of map for performance
- `LinearGradient` from `expo-linear-gradient` for Today's card
- `TouchableOpacity` for tappable cards
- `useSafeAreaInsets()` for notch padding

**Deliverables**:
- Working Home screen with live data from SQLite
- Smooth scrolling with FlatList
- Navigation to preview on card tap

---

### Task 1B.2: Message Parser

**File**: `lib/parseCoachMessage.ts`

**Port from**: `ClaudeDesign/design_handoff_gymtracker/tokens.jsx` → `parseCoachMessage` function

**Logic** (same as web):
```typescript
export interface ParsedWorkout {
  day?: number;
  title: string;
  sections: {
    name: string;
    kind: 'warmup' | 'power' | 'main' | 'aux';
    rounds?: number;
    time?: number;
    exercises: {
      name: string;
      sets?: number;
      reps?: string;
      weight?: number;
      target?: string;
    }[];
  }[];
}

export function parseCoachMessage(text: string): ParsedWorkout {
  // Regex patterns:
  // 1. Title: /DÍA (\d+) — (.+)/
  // 2. Section header: /^(🔥|⚡|🏋️|➕)?\s*(.+?)(\s*\((\d+)\s*rondas?\s*\/?\s*(\d+)?\s*min\))?$/
  // 3. Exercise: /^[•·\-\*]\s*(.+?)(?:\s*→\s*|\s*:\s*)(.+)$/
  // 4. Targets: /(\d+)x(\d+(?:-\d+)?)/  or  /@ (\d+)kg/

  // ... full implementation from web version
}
```

**Deliverables**:
- `lib/parseCoachMessage.ts` with full regex logic
- Unit tests for sample messages
- Returns typed `ParsedWorkout` object

---

### Task 1B.3: Upload Screen

**File**: `app/plans/new.tsx`

**Layout**:
- Modal presentation (slide up from bottom)
- Top bar: "Cancel" (left) · "New workout" (center) · "Save" (right)
- Segmented control: **Paste message** | **Manual**
- **Paste mode**:
  - TextInput (multiline, mono 13px, auto-grow)
  - Live parsed preview below (animated)
- **Manual mode**:
  - Title input
  - "Add section" button
  - Per-section: exercise cards with steppers

**Key Native Features**:
- `KeyboardAvoidingView` for input
- `SegmentedControl` from `@react-native-segmented-control/segmented-control`
- Live parsing with debounce (300ms)

**Deliverables**:
- Modal screen with paste + manual modes
- Live parsing preview
- Save to SQLite + sync queue

---

### Task 1B.4: Workout Preview

**File**: `app/plans/[id].tsx`

**Layout**:
- Back button (top-left)
- Plan title ("Día N — Title")
- Sectioned cards (one per section)
  - Section header: 🔥 Entrada (2 rondas / 10 min)
  - Exercise rows: name (left), target (right, mono)
- Floating "Start workout →" CTA (absolute, bottom 28px)

**Key Native Features**:
- ScrollView with contentInset for floating button
- Mono font for targets (`fontFamily: 'Menlo'`)
- Haptic on "Start" tap

**Deliverables**:
- Preview screen with sections
- Floating CTA with shadow
- Navigation to Active workout

---

### Task 1B.5: Active Workout (List Variant)

**File**: `app/workout/[id].tsx`

**Layout**:
- `<ActiveHeader>` (sticky, blur, progress bar)
- FlatList of exercise cards
- Per-set grid: [# | weight | reps | ✓]
- Floating "Finish" CTA (glassy → accent when complete)

**ActiveHeader** (separate component):
- Close pill (left, 32×32, bg-elevated-2)
- Center: "Día N" eyebrow + title (truncated)
- Timer pill (right): elapsed time or **rest countdown** (accent)
- 4px progress bar (% of sets done)

**Key Native Features**:
- `Animated.Value` for progress bar
- `expo-haptics.impactAsync('medium')` on set check
- Rest timer auto-starts after check (90s countdown)
- Timer pill morphs: `#2C2C2E` → `accent.soft` with border

**Deliverables**:
- Active workout screen with List variant
- Working set grid with input
- Sticky header with timer + rest countdown
- Floating Finish CTA

---

### Task 1B.6: Session Summary

**File**: `app/workout/[id]/summary.tsx`

**Layout**:
- Big check circle (56×56, accent.soft bg, accent fg, checkmark)
- "Workout complete" h1 + plan title subtitle
- 2×2 metric grid (Duration / Volume / Sets / PRs)
- If PRs > 0: PR callout card (green trophy icon, "Press Militar — 52 kg · +2 kg")
- "Save & close" CTA (accent, full-width)

**Calculations**:
- Volume = Σ(weight × reps) over all sets
- PRs = Compare max weight/reps/volume vs historical max

**Deliverables**:
- Summary screen with metrics
- PR callout (conditional)
- Save + navigate to History

---

### Task 1B.7: History Screen

**File**: `app/(tabs)/history.tsx`

**Layout**:
- "History" h1 + count
- "This week" summary card (sessions / time / PRs)
- FlatList of session rows:
  - Date glyph (left, 40px, Mon/DD stacked)
  - Title + "N min · X,XXX kg" (middle)
  - Green PR pill + chevron (right)
- Tap → Session detail

**Deliverables**:
- History list with "This week" card
- Date glyph component
- Volume calculation (Σ weight×reps)

---

### Task 1B.8: Session Detail

**File**: `app/history/[id].tsx`

**Layout**:
- Back pill ("← History")
- Date eyebrow + workout title
- 3-column metric strip (Duration / Volume / PRs)
- If PRs: PR callout card
- Per section: card with 🔥 ENTRADA header
- Per exercise: name + set chips wrap (`1 · 30kg × 5`)

**Deliverables**:
- Detail screen with per-section grouping
- Set chips (small mono, wrapped)
- PR callout (if applicable)

---

## Phase 1C: Advanced Features (5-7 days)

### Task 1C.1: Progress Charts

**Install**:
```bash
npx expo install react-native-svg
```

**Charts**:
1. **Weekly volume bar chart** (8 bars, last in accent)
2. **e1RM line chart** (accent stroke + gradient fill)
3. **Recent PRs list** (exercise name + value × reps + green delta)

**Implementation**:
- Use `react-native-svg` for Rect, Path, Circle
- Hand-roll SVG (no charting library)
- Responsive to screen width

**Deliverables**:
- `components/VolumeChart.tsx`
- `components/E1RMChart.tsx`
- `components/PRsList.tsx`

---

### Task 1C.4: Haptic Feedback

**Install**:
```bash
npx expo install expo-haptics
```

**Usage**:
- Set complete: `impactAsync('medium')`
- PR achieved: `notificationAsync('success')`
- Button tap: `impactAsync('light')`

**Deliverables**:
- Haptics on set check
- Haptics on PR celebration
- Subtle feedback throughout

---

### Task 1C.5: Rest Timer with Notifications

**Install**:
```bash
npx expo install expo-notifications
```

**Logic**:
- After set check, start 90s countdown
- Show in ActiveHeader timer pill (accent)
- At 0s: local notification "Rest complete!"
- Vibrate + haptic

**Deliverables**:
- Rest timer in ActiveHeader
- Local notification at 0s
- Configurable default (90s)

---

## Phase 1D: iOS Build & Distribution (2-3 days)

### Task 1D.1: EAS Build Configuration

**Install EAS CLI**:
```bash
npm install -g eas-cli
eas login
eas build:configure
```

**eas.json**:
```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "distribution": "store",
      "ios": {
        "bundleIdentifier": "com.gymtracker.app"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "XXXXXXXXXX",
        "appleTeamId": "XXXXXXXXXX"
      }
    }
  }
}
```

**First build**:
```bash
eas build --platform ios --profile preview
```

**Deliverables**:
- EAS configured
- iOS build succeeds
- .ipa downloadable

---

### Task 1D.2: App Store Connect Setup

**Steps**:
1. Create app in App Store Connect
2. Fill metadata (name, subtitle, description, keywords)
3. Upload screenshots (from iOS simulator)
4. Set pricing (free)
5. Configure TestFlight

**Deliverables**:
- App created in ASC
- TestFlight ready for internal testing

---

### Task 1D.3: TestFlight Distribution

**Submit**:
```bash
eas build --platform ios --profile production
eas submit --platform ios --latest
```

**Invite testers**:
- Add internal testers in ASC
- Send TestFlight link

**Deliverables**:
- First build on TestFlight
- Internal testers can install

---

### Task 1D.4: EAS Update Setup

**Install**:
```bash
npx expo install expo-updates
eas update:configure
```

**Publish update** (post-approval):
```bash
eas update --branch production --message "Fix rest timer bug"
```

**Deliverables**:
- OTA updates configured
- Can push JS updates without App Store review

---

## Design Adaptation Notes (Web → React Native)

### What Translates Directly
- ✅ Colors, spacing, typography values (copy to Tokens.ts)
- ✅ Layout structure (sections, cards, headers)
- ✅ Component hierarchy (Home → Preview → Active → Summary)
- ✅ Message parser logic (pure JS, no DOM)

### What Needs Adaptation
- ❌ HTML tags → RN components (div → View, button → TouchableOpacity)
- ❌ Tailwind classes → StyleSheet.create()
- ❌ CSS Grid → Flexbox (RN doesn't support grid)
- ❌ Web fonts → System fonts (SF Pro on iOS, no custom fonts initially)
- ❌ `backdrop-filter: blur()` → Use `BlurView` from `expo-blur`
- ❌ SVG charts → `react-native-svg` primitives

### RN-Specific Patterns
- Use `FlatList` for long lists (virtualized, performant)
- Use `KeyboardAvoidingView` for inputs
- Use `Animated` API for smooth 60fps animations
- Use `useSafeAreaInsets()` for notch/home indicator
- Use `Platform.select()` for iOS vs Android differences (if Android later)

---

## Reusable Assets from Web Frontend

### Port Directly (No Changes)
1. **Message parser** (`lib/parseCoachMessage.ts`)
   - Regex patterns identical
   - Return types identical
   - Test cases reusable

2. **Database schema**
   - SQLite schema mirrors PostgreSQL
   - Same table structure
   - Port migration logic

3. **API client pattern**
   - Fetch calls identical
   - Sync queue logic identical
   - Change: localStorage → SQLite for queue persistence

### Adapt for React Native
1. **Design tokens**
   - Web: CSS variables (`var(--purple-primary)`)
   - RN: JS object (`Tokens.accent.primary`)

2. **Components**
   - Web: `<button className="...">`
   - RN: `<TouchableOpacity style={styles.button}>`

3. **Routing**
   - Web: Next.js App Router (`app/page.tsx`)
   - RN: Expo Router (`app/(tabs)/index.tsx`)

4. **Storage**
   - Web: IndexedDB (`idb`)
   - RN: expo-sqlite

5. **Charts**
   - Web: DOM SVG (`<svg><rect/></svg>`)
   - RN: react-native-svg (`<Svg><Rect/></Svg>`)

---

## Testing Strategy

### Unit Tests
- Message parser (regex edge cases)
- Volume/PR calculations
- Date formatting

### Integration Tests
- SQLite CRUD operations
- API sync queue
- Navigation flows

### Manual Testing (TestFlight)
- Workout logging speed (target: <3s per set)
- Offline mode (airplane mode)
- Rest timer accuracy
- Haptic feedback quality
- App resume (backgrounded mid-workout)

---

## Success Criteria

### Phase 1A (Foundation)
- [ ] Expo project runs on iOS simulator
- [ ] SQLite stores/retrieves plans
- [ ] Design tokens match spec
- [ ] 5 shared components built

### Phase 1B (Core Screens)
- [ ] All 8 screens implemented
- [ ] Message parser handles sample data
- [ ] Active workout logs sets correctly
- [ ] History shows volume calculations
- [ ] Navigation flows work end-to-end

### Phase 1C (Advanced)
- [ ] 3 charts render with real data
- [ ] Haptics feel natural (not excessive)
- [ ] Rest timer notifies at 0s

### Phase 1D (iOS Build)
- [ ] Build succeeds on EAS
- [ ] Installs on real device via TestFlight
- [ ] OTA updates work

---

## Next Steps After Phase 1

1. **User testing** (5-10 gym athletes)
2. **Bug fixes** from TestFlight feedback
3. **Android support** (Expo handles 90% automatically)
4. **App Store submission** (public release)
5. **Phase 2 features**:
   - Plate calculator
   - Supersets (grouped exercises)
   - Exercise video links
   - Coach sharing (compliance tracking)
