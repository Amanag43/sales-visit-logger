# FieldLog — AI Sales Visit Logger

> A production-ready React Native app for field sales reps to log customer visits and generate AI-assisted follow-up summaries.

---

## 📱 Demo Credentials

| Email | Password | Role |
|---|---|---|
| `demo@salesapp.com` | `demo1234` | Field Sales Rep |
| `manager@salesapp.com` | `manager1234` | Sales Manager |

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ (`node --version`)
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android) — **or** an emulator

### Install & Run

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/sales-visit-logger.git
cd sales-visit-logger

# 2. Install dependencies
npm install

# 3. Start the dev server
npx expo start

# 4. Scan the QR code with Expo Go (phone) or press 'a' for Android / 'i' for iOS emulator
```

### AI Feature Setup (optional but recommended)

1. Get an Anthropic API key from [console.anthropic.com](https://console.anthropic.com)
2. Open any visit detail screen in the app
3. Tap **✦ Generate** in the AI Summary section
4. Enter your API key when prompted — it's saved securely to your device via AsyncStorage

> The API key is stored only on-device and never sent anywhere except the Anthropic API.

---

## 🏗 Architecture Notes

### Data Flow

```
User Action
    │
    ▼
React Screen (Expo Router)
    │
    ▼
Zustand Store (visitStore / authStore)
    │
    ├──► AsyncStorage (local persistence — offline-first)
    │
    └──► syncService (background sync to backend)
              │
              └──► aiService (Claude API for summaries)
```

All state lives in Zustand. Screens never talk to storage or services directly — everything goes through the store. This keeps screens clean and testable.

### Local Persistence Approach

**Library:** `@react-native-async-storage/async-storage`

**Strategy:** Write-through cache. Every mutation (create/update/delete) writes to AsyncStorage immediately before updating in-memory Zustand state. This means:
- The app works 100% offline — users can create and edit visits with no network
- On app restart, `initialize()` hydrates the store from AsyncStorage
- No data loss if the app crashes mid-sync

**Storage Schema:**
```
@sales_visits     → JSON array of all VisitLog objects
@auth_token       → JWT token string
@auth_user        → JSON User object
@anthropic_api_key → API key string (stored securely on-device)
```

### Sync Approach

**Sync is optimistic and non-blocking.** When a visit is saved, it immediately gets `syncStatus: 'draft'`. A background sync is kicked off automatically but never blocks the UI.

**State machine:**
```
draft ──► syncing ──► synced
                 └──► failed ──► (user taps Retry) ──► syncing
```

**Sync triggers:**
- Auto-sync fires when a visit is created or edited
- "Sync All" button in the header syncs all `draft` and `failed` visits
- Per-visit retry button on the detail screen and visit card

**Backend:** Currently uses a mock service (`syncService.ts`) with 80% success rate to demonstrate retry UX. Replace `syncToBackend()` with a real API call (Supabase, REST endpoint, Firebase, etc.) — the interface is a single async function that throws on failure.

### AI Integration Approach

**Model:** Claude claude-opus-4-5 via `https://api.anthropic.com/v1/messages`

**Prompt strategy:** Structured output prompting. The model is explicitly instructed to return only a JSON object with a fixed schema:
```json
{
  "meetingSummary": "...",
  "painPoints": ["..."],
  "actionItems": ["..."],
  "recommendedNextStep": "..."
}
```

The response is parsed with error handling — if JSON parsing fails (e.g. model adds markdown fences), the code strips them and retries. A fallback returns a partial summary from raw text to avoid crashing.

**API Key handling:** Stored in AsyncStorage per-device. The user is prompted once via an in-app modal — no environment variables needed at build time.

### State Management

**Zustand** was chosen over Redux for:
- Zero boilerplate — a store is just a function
- No Provider wrappers needed
- Direct TypeScript inference on actions and state
- Lightweight (~3kb gzipped)

Both `authStore` and `visitStore` are fully typed. The `VisitState` interface defines every action signature, making it easy to mock in tests.

### Navigation

**Expo Router (file-based routing)** mirrors Next.js conventions:
```
app/
  _layout.tsx          → Root layout, auth gate
  index.tsx            → Redirects to /login
  login.tsx            → Login screen
  visits/
    _layout.tsx        → Visits stack layout
    index.tsx          → Visit list (dashboard)
    new.tsx            → Create visit form
    [id]/
      index.tsx        → Visit detail
      edit.tsx         → Edit visit form
```

The root `_layout.tsx` handles the auth gate: it waits for `authStore.initialize()` to complete, then redirects to `/visits` or `/login` based on session state.

---

## ✅ Features Implemented

| Feature | Status |
|---|---|
| Login with session persistence | ✅ |
| Visit list with search & filter | ✅ |
| Sync status badges (draft/syncing/synced/failed) | ✅ |
| Create visit with full validation | ✅ |
| Edit visit | ✅ |
| Delete visit | ✅ |
| Conditional follow-up date (required only for "follow-up needed") | ✅ |
| Offline saving via AsyncStorage | ✅ |
| Auto-sync on create/edit | ✅ |
| Sync All button | ✅ |
| Per-visit retry on failure | ✅ |
| AI summary via Claude API | ✅ |
| AI summary: meeting summary, pain points, action items, next step | ✅ |
| Visit detail screen with full info | ✅ |
| Form validation with inline error messages | ✅ |

---

## 🛠 Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | React Native + Expo | Required by spec; Expo for fast DX |
| Language | TypeScript | Strict typing across all layers |
| Navigation | Expo Router v3 | File-based, type-safe routes |
| State | Zustand | Zero boilerplate, TypeScript-first |
| Persistence | AsyncStorage | Offline-first, no setup required |
| AI | Anthropic Claude API | Best-in-class instruction following for structured output |
| Fonts | Google Fonts via expo-google-fonts | Space Grotesk + Inter |

---

## 🤖 What Was Manually Corrected from AI-Generated Code

1. **Date picker platform branching** — AI initially used a single `DateTimePicker` call without handling the Android/iOS `display` prop difference. Added `Platform.OS` checks and dismissed the picker after Android selection (Android `onChange` fires immediately; iOS uses a spinner).

2. **AsyncStorage multi-key operations** — AI wrote sequential `getItem` calls. Replaced with `multiGet`/`multiSet` to batch auth session reads/writes into a single operation.

3. **Zustand store closure bug** — The `syncAll` action initially captured a stale `visits` reference. Fixed by using `get().visits` inside the action body instead of closing over the initial state.

4. **AI JSON parsing robustness** — Initial implementation assumed the model always returned clean JSON. Added markdown fence stripping and a try/catch fallback so the app never crashes even if Claude adds preamble text.

5. **Sync status race condition** — When `updateVisit` was called with just `syncStatus`, it was incorrectly resetting the status to `draft` (because the `contentChanged` check had a bug). Fixed the field comparison logic to only check actual content fields.

---

## 📂 Project Structure

```
sales-visit-logger/
├── app/                          # Expo Router screens
│   ├── _layout.tsx               # Root layout + auth gate
│   ├── index.tsx                 # Redirect
│   ├── login.tsx                 # Login screen
│   └── visits/
│       ├── _layout.tsx           # Visits stack
│       ├── index.tsx             # Visit list
│       ├── new.tsx               # Create visit
│       └── [id]/
│           ├── index.tsx         # Visit detail
│           └── edit.tsx          # Edit visit
├── src/
│   ├── components/               # Reusable UI
│   │   ├── AISummaryCard.tsx
│   │   ├── FormField.tsx
│   │   ├── SyncBadge.tsx
│   │   ├── VisitCard.tsx
│   │   └── VisitForm.tsx
│   ├── services/                 # External integrations
│   │   ├── aiService.ts          # Claude API
│   │   ├── storage.ts            # AsyncStorage
│   │   └── syncService.ts        # Backend sync (mock)
│   ├── store/                    # Zustand stores
│   │   ├── authStore.ts
│   │   └── visitStore.ts
│   ├── types/
│   │   └── index.ts              # All TypeScript types
│   └── utils/
│       ├── theme.ts              # Design tokens
│       └── validation.ts        # Form validation
├── app.json
├── babel.config.js
├── metro.config.js
├── package.json
└── tsconfig.json
```

---

## 🔮 If I Had More Time

- **Push notifications** for follow-up reminders via Expo Notifications
- **Real backend** (Supabase — already fits the mock interface perfectly)
- **Visit photos** via Expo ImagePicker attached to visit logs
- **Export to PDF** for sharing visit summaries
- **Analytics dashboard** with visit frequency, outcome breakdown charts
- **E2E tests** with Maestro

---

*Built with React Native + Expo + TypeScript + Zustand + Claude AI*
