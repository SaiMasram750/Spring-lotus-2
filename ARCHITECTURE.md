# Mental Wellness Check-In Assistant - Multi-Page Architecture

## 🎯 Overview

This document outlines the restructured multi-page architecture using React Router while preserving all existing functionality.

---

## 📁 Updated Folder Structure

```
src/
├── components/
│   ├── Navigation.jsx          ← Top navigation bar
│   ├── CheckInForm.jsx         ← (Updated: Dynamic mood-based constraints)
│   ├── ResponseCard.jsx        (unchanged)
│   ├── CBTExercise.jsx         (unchanged)
│   ├── History.jsx             (unchanged)
│   ├── Analytics.jsx           ← (Updated: Recharts LineChart, Word Cloud, Heatmap)
│   └── LevelProgressBar.jsx    ← NEW: Animated Progression & XP tracking bar
├── pages/                      
│   ├── HomePage.jsx            ← Landing page with 5 Whys
│   ├── CheckInPage.jsx         ← Check-in form & response
│   ├── InsightsPage.jsx        ← History & analytics
│   └── AboutPage.jsx           ← Disclaimer & MoSCoW
├── hooks/
│   └── useCheckIn.js           (unchanged - state management)
├── utils/
│   ├── mockAI.js               (unchanged)
│   ├── cbtExercises.js         (unchanged)
│   ├── constants.js            (unchanged)
│   ├── mockResponses.json      (unchanged)
│   ├── analysis.js             ← NEW: Minimal NLP keyword extraction for WordCloud
│   └── userProgress.js         ← NEW: Streaks, Level, and XP calculation logic
├── App.js                      ← Router setup
├── App.css                     (unchanged)
└── index.js                    (unchanged)
```

---

## 🔄 State Management Strategy

### Centralized State in App.js

All state is managed in the root `App` component using the `useCheckIn` hook:

```javascript
const { response, loading, history, formData, submitCheckIn, updateFormData, reset } = useCheckIn();
```

**State persists across page navigation** because:
- State lives in App (parent of all routes)
- Router doesn't unmount App when routes change
- History array accumulates check-ins across all pages
- Form data resets after each submission

### Data Flow

```
App (state holder)
├── Navigation (read-only)
├── HomePage (read-only)
├── CheckInPage (read/write)
│   ├── CheckInForm (write: formData)
│   └── ResponseCard (read: response)
├── InsightsPage (read-only)
│   ├── Analytics (read: history)
│   └── History (read: history)
└── AboutPage (read-only)
```

---

## 📄 Page Breakdown

### 1. HomePage (`/`)

**Purpose:** Landing page explaining the tool and its philosophy

**Content:**
- Hero section with CTA button
- **5 Whys section** explaining:
  1. Why daily reflection matters
  2. Why people avoid reflection
  3. Why existing tools feel clinical
  4. Why simple AI support helps
  5. Why non-medical positioning is important
- Features preview (3 cards)
- Secondary CTA button

**Props:** None (read-only)

---

### 2. CheckInPage (`/check-in`)

**Purpose:** Main check-in interface

**Content:**
- CheckInForm component (Dynamic logic for Stress range tracking)
- ResponseCard component with CBT exercise (unchanged)
- LevelProgressBar component (Visualizes progression overlay)

**Props:**
- `formData` - Current form state
- `onUpdateForm` - Update form field
- `onSubmit` - Submit check-in
- `response` - AI response object
- `loading` - Loading state
- `onReset` - Clear response

**Functionality:**
- Users input mood, overriding default constraints dynamically (e.g. Good restricts stress slider to 1-4)
- AI generates empathetic response
- User is awarded XP for the entry
- CBT exercise triggers if stress > 6
- Form clears after submission
- History accumulates in parent state

---

### 3. InsightsPage (`/insights`)

**Purpose:** View mood history, analytics matrices, and check-in timeline

**Content:**
- Analytics component (Recharts LineChart, Word Cloud, Consistency Grid)
- History component (unchanged)
- Empty state if no check-ins

**Props:**
- `history` - Array of all check-ins

**Functionality:**
- Displays multi-variate metrics:
  - **Mood Trend:** 14-day history mapped on a responsive line chart
  - **Mind Garden:** Frequency-mapped textual overlay built with simple NLP word exclusion loops.
  - **Consistency:** 28-day GitHub styled contribution heatmap block.
- Updates dynamically as new check-ins are added

---

### 4. AboutPage (`/about`)

**Purpose:** Explain tool purpose and limitations

**Content:**
- **Non-Medical Disclaimer** (red alert box)
  - Crisis resources (988, Crisis Text Line, etc.)
  - Clear statement: "NOT a substitute for professional help"
- **What We Are** (4 sections)
  - Emotional awareness tool
  - Supportive companion
  - Pattern tracker
  - CBT-inspired guide
- **What We're NOT** (4 sections)
  - Not therapy
  - Not diagnosis
  - Not treatment
  - Not crisis service
- **MoSCoW Prioritization**
  - Must Have (core MVP)
  - Should Have (enhanced UX)
  - Could Have (future)
  - Won't Have (out of scope)

**Props:** None (read-only)

---

## 🧭 Navigation Component

**Location:** `src/components/Navigation.jsx`

**Features:**
- Sticky top navigation bar
- Gradient background (purple to pink)
- Logo with emoji
- Links to all 4 pages
- Hover effects
- Responsive design

**Links:**
- Home (`/`)
- Check-In (`/check-in`)
- Insights (`/insights`)
- About (`/about`)

---

## 🔧 Router Setup

**File:** `src/App.js`

```javascript
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

<Router>
  <Navigation />
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/check-in" element={<CheckInPage {...props} />} />
    <Route path="/insights" element={<InsightsPage history={history} />} />
    <Route path="/about" element={<AboutPage />} />
  </Routes>
</Router>
```

---

## ✅ What Didn't Change

All core functionality remains intact:

- ✓ `useCheckIn` hook (state management)
- ✓ `CheckInForm` component
- ✓ `ResponseCard` component
- ✓ `CBTExercise` component
- ✓ `History` component
- ✓ `Analytics` component
- ✓ Mock AI response generation
- ✓ CBT exercise logic
- ✓ Tailwind styling
- ✓ All business logic

---

## 🎨 Styling Consistency

All pages use:
- Tailwind CSS v3
- Consistent color palette (purple, pink, blue)
- Gradient backgrounds
- Rounded corners (xl, 2xl)
- Shadow effects
- Responsive grid layouts
- Hover transitions

---

## 🚀 How to Use

### Start the app:
```bash
npm start
```

### Navigate:
- Click logo to go home
- Use top nav to switch pages
- Check-in form on `/check-in`
- View insights on `/insights`
- Learn more on `/about`

### State persistence:
- Submit check-ins on `/check-in`
- Navigate to `/insights` to see history
- History persists across all pages
- Refresh page resets history (session-based)

---

## 📊 Problem Statement Alignment

### Problem:
Users need a non-medical emotional awareness tool that encourages daily reflection with supportive, empathetic feedback.

### Solution:
- **HomePage:** Explains the "why" (5 Whys framework)
- **CheckInPage:** Delivers the core value (mood input + empathetic response)
- **InsightsPage:** Builds awareness (history + analytics)
- **AboutPage:** Maintains trust (clear disclaimer + positioning)

---

## 🎯 MoSCoW Framework

### Must Have ✓
- Mood input (5 options) with dynamic constraints
- Stress scale (1-10) with contextual labels
- Empathetic AI response
- CBT micro exercise

### Should Have ✓
- Session history tracking
- Analytics summary (Trends, Clusters)
- Multi-page navigation
- Progression mapping (Level/Streaks)
- Activity Grid (Heatmap)

### Could Have
- API Database Persistence Integration
- Export summaries to PDF/CSV

### Won't Have
- Authentication
- Therapy replacement / Clinical Diagnosis

---

## 🔐 Non-Medical Positioning

All responses maintain:
- ✓ Warm, supportive tone
- ✓ No clinical language
- ✓ No diagnosis claims
- ✓ Focus on awareness, not treatment
- ✓ Clear disclaimer on About page
- ✓ Crisis resources provided

---

## 📝 Notes

- State persists during session (until page refresh)
- No backend or database (MVP simplicity)
- No authentication (anonymous sessions)
- All components are reusable and testable
- Router enables future feature expansion
- Architecture is hackathon-ready and stable

---

## 🔗 Quick Links

- **Home:** `/`
- **Check-In:** `/check-in`
- **Insights:** `/insights`
- **About:** `/about`

---

**Built with React 19 + Tailwind CSS v3 + React Router v6**
