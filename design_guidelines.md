# Guess the Number - Design Guidelines

## Authentication & User Management

**No authentication required** - This is a single-player puzzle game with local data storage.

**Profile Screen Required:**
- User-customizable avatar (generate 3 brain/strategy-themed preset avatars: geometric brain, lightbulb, puzzle piece)
- Display name field (default: "Player")
- App preferences:
  - Sound effects toggle
  - Haptic feedback toggle
  - Theme: Light/Dark mode
- Statistics section:
  - Total levels completed
  - Average efficiency score
  - Best completion times

## Navigation Architecture

**Tab Navigation (3 tabs):**
1. **Levels** (Home) - Level selection grid
2. **Stats** - Overall progress and achievements
3. **Profile** - Settings and user preferences

**Modal Screens:**
- Game Screen (full-screen modal from level selection)
- Post-Game Analysis Screen (presented after game completion)
- Tutorial/Rules Modal (overlay explaining each level's twist)

## Information Architecture

```
Root TabNavigator
├─ Levels Tab (Stack)
│  ├─ Level Selection Screen
│  └─ [Modal] Game Screen
│      └─ [Presented] Post-Game Analysis
├─ Stats Tab (Stack)
│  └─ Statistics Screen
└─ Profile Tab (Stack)
   └─ Profile/Settings Screen
```

## Screen Specifications

### 1. Level Selection Screen
**Purpose:** Hub for choosing and unlocking levels

**Layout:**
- Header: Default navigation header, transparent background
  - Title: "Guess the Number"
  - Right button: Profile avatar (navigates to Profile tab)
- Main content: Scrollable grid (2 columns)
  - Safe area insets: top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl
- Each level card shows:
  - Level number and name
  - Lock icon (if locked) or completion checkmark
  - Best score (if completed)
  - Brief one-line twist description
- Cards use subtle elevation for unlocked levels
- Locked levels: 50% opacity, no tap feedback

**Components:**
- Level cards (touchable, rounded corners)
- Progress indicator showing X/10 completed
- "?" info icon on each card (opens rules modal)

### 2. Game Screen
**Purpose:** Active gameplay for selected level

**Layout:**
- Custom header with transparent background
  - Left: Back button (confirms exit with unsaved progress alert)
  - Center: "Level X: [Name]"
  - Right: Timer (for applicable levels)
- Main content: Non-scrollable, centered layout
  - Safe area insets: top: headerHeight + Spacing.xl, bottom: insets.bottom + Spacing.xl
- Content hierarchy (top to bottom):
  - Current attempt counter / limit indicator
  - Large number input field (numeric keypad)
  - Submit button (floating, prominent)
  - Feedback display area (animated text changes)
  - History of previous guesses (scrollable list below)

**Level-Specific UI Adaptations:**
- **Level 2 (Precision):** Show distance meter below feedback
- **Level 3 (Hot & Cold):** Animated temperature indicator (cold=blue, warm=orange, hot=red)
- **Level 5 (Reverse):** Warning banner appears after 3 attempts revealing the inversion
- **Level 7 (Moving Target):** Subtle directional hint animation after 5+ guesses
- **Level 8 (Deception):** Warning badge "1 LIE EXISTS" always visible
- **Level 9 (Time Pressure):** Countdown timer replaces attempt counter, changes color as time runs out

**Interaction Patterns:**
- Haptic feedback on submit:
  - Success: heavy impact
  - Getting closer: medium impact
  - Wrong direction: light impact
- Input field has large, finger-friendly sizing
- Submit button disabled until valid number entered
- Auto-clear input after each guess

### 3. Post-Game Analysis Screen
**Purpose:** Show results and strategic insights

**Layout:**
- Modal presentation (slides up from bottom)
- Header: 
  - Left: Close button
  - Title: "Level Complete" or "Level Failed"
- Main content: Scrollable
  - Safe area insets: top: Spacing.xl, bottom: insets.bottom + Spacing.xl
- Content sections:
  - Victory/defeat animation (Lottie or custom)
  - Score breakdown card:
    - Attempts used / limit
    - Time taken (if applicable)
    - Efficiency score (large, prominent number)
  - "Why This Was Hard" section (explanatory text)
  - Guess history visualization (line graph or list)
  - Strategy insight (AI-generated based on guess pattern)
  - Action buttons:
    - "Retry Level" (secondary)
    - "Next Level" or "Back to Levels" (primary)

**Components:**
- Score cards with subtle gradient backgrounds
- Insight cards with lightbulb icon
- Animated score counter on mount

### 4. Statistics Screen
**Purpose:** Overall progress tracking

**Layout:**
- Header: Default, transparent
  - Title: "Your Progress"
- Main content: Scrollable
  - Safe area insets: top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl
- Content sections:
  - Overview card (total completion percentage)
  - Level-by-level breakdown (list):
    - Level name
    - Best score
    - Average attempts
    - Fastest time
  - Achievement badges (optional future feature)

## Visual Design System

### Color Palette
**Primary Colors:**
- Primary: Deep blue (#2563EB) - intelligence, logic
- Secondary: Vibrant purple (#9333EA) - creativity, cognitive challenge
- Accent: Bright teal (#14B8A6) - success, precision

**Semantic Colors:**
- Success: #10B981
- Error: #EF4444
- Warning: #F59E0B
- Info: #3B82F6

**Level-Specific Colors:**
- Hot (Level 3): #EF4444 → #F97316
- Warm: #F59E0B → #FBBF24
- Cold: #3B82F6 → #60A5FA

**Neutral Palette:**
- Background (Light): #FFFFFF
- Background (Dark): #0F172A
- Surface (Light): #F8FAFC
- Surface (Dark): #1E293B
- Text Primary (Light): #0F172A
- Text Primary (Dark): #F8FAFC
- Text Secondary: #64748B

### Typography
**Font Family:** System default (San Francisco on iOS, Roboto on Android)

**Scale:**
- Display: 48px, bold (victory/defeat screens)
- H1: 32px, bold (level numbers on game screen)
- H2: 24px, semibold (screen titles)
- H3: 20px, semibold (card headers)
- Body: 16px, regular (feedback text, descriptions)
- Caption: 14px, regular (metadata, hints)
- Button: 16px, semibold

### Component Specifications

**Level Cards:**
- Padding: 20px
- Border radius: 16px
- Background: Surface color
- Unlocked: subtle drop shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)
- Locked: no shadow, 50% opacity
- Active state: scale to 0.98, slight opacity change

**Submit Button (Floating):**
- Minimum height: 56px
- Border radius: 28px (pill shape)
- Background: Primary color gradient (optional)
- Position: Centered, 24px from edges
- Drop shadow: shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Press state: scale to 0.96

**Number Input Field:**
- Height: 80px
- Border radius: 16px
- Border: 2px solid (Primary color when focused, neutral when idle)
- Font size: 40px, monospace
- Center-aligned text
- Background: Surface color

**Feedback Display:**
- Animated text changes (fade in/out or slide)
- Color changes based on feedback type:
  - Too high/low: Info color
  - Getting closer: Warning color
  - Very close: Success color
  - Incorrect: Error color
- Font size: 24px, semibold

**Guess History List:**
- Each item: rounded container, 8px padding
- Shows: guess number, distance/feedback, timestamp
- Most recent at top
- Alternate row tinting for readability

## Interaction & Animation

**Screen Transitions:**
- Modal game screen: slide up with spring animation
- Level unlock: scale + fade in with confetti particles
- Tab switches: crossfade

**Feedback Animations:**
- Correct guess: Celebration animation (Lottie or particle burst)
- Wrong guess: Shake animation on input field
- Close guess: Pulsing glow effect around input

**Haptic Patterns:**
- Button press: light impact
- Correct guess: success notification
- Wrong guess: error notification
- Very close: warning notification

## Accessibility

**Required:**
- VoiceOver/TalkBack support for all interactive elements
- High contrast mode support
- Minimum touch target: 44×44pt
- Screen reader announcements for:
  - Guess feedback
  - Attempt count updates
  - Timer warnings (when applicable)
  - Level unlock notifications
- Dynamic type support (text scales with system settings)
- Color is never the only indicator (use icons + text)

**Keyboard Shortcuts (iPad/Android tablets):**
- Enter: Submit guess
- Escape: Close modal/go back

## Critical Assets

**Generated Assets (8 total):**
1. **Avatar Presets (3):**
   - Geometric brain (low-poly style)
   - Lightbulb with gear inside
   - Puzzle piece morphing into checkmark
   
2. **Level Completion Icons (5):**
   - Bronze star (levels 1-3)
   - Silver star (levels 4-6)
   - Gold star (levels 7-9)
   - Diamond star (level 10)
   - Lock icon (locked levels)

**System Icons:**
- Use Feather icons from @expo/vector-icons for:
  - Navigation (home, bar-chart, user)
  - Actions (chevron-left, chevron-right, info, x)
  - Feedback (check-circle, alert-circle, thermometer)