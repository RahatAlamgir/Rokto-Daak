# 07: Design system and UI spec (for the design agent)

> **Product:** Rokto Daak (রক্ত ডাক), "a call for blood". A free, community blood donation
> website for Bangladesh. People post blood requests, nearby compatible donors accept,
> contacts are shared privately, and both sides rate each other afterwards.
>
> **Audience:** Bangladeshi adults 18–60, mostly on **low-to-mid Android phones**, often on
> slow mobile data, often stressed (a family member needs blood **now**). Bangla first, English second.
>
> **Deliverables wanted from the design agent:** logo + favicon, the design tokens
> below (refined if needed), the component set, and the screens listed in §9, in
> **mobile (360–390px)** and **desktop (1280–1440px)**, **light + dark**.

---

## 1. Brand personality
| We are | We are not |
|---|---|
| Urgent but calm | Alarming, panicky, gory |
| Warm, human, trustworthy | Clinical, cold, corporate |
| Simple, big, clear | Dense, clever, decorative |
| Local (Bangla first) | A generic Western template |

**Voice:** short, kind, direct. Speak like a helpful neighbour.
- ✅ "আপনার ডাক পৌঁছে গেছে। ৩ জন ডোনার জানতে পেরেছেন।" (Your call reached 3 donors.)
- ❌ "Request successfully submitted to the system."

**Imagery:** no blood bags, needles, or gore. Use soft illustrations of people, hands,
hearts, and a drop shape. Flat, 2-tone, using the brand red + neutral.

## 2. Logo concept
- **Mark:** a blood drop with a **signal / sound wave** (3 small arcs) inside or beside it,
  meaning "a call". It should also work as a 32px favicon.
- **Wordmark:** "রক্ত ডাক" (Bangla, primary) and "Rokto Daak" (Latin, secondary).
  Bold, rounded, friendly.
- Versions: full color on light, white on red, mono dark, mono light.

---

## 3. Color system

### 3.1 Brand scale: "Rokto Red"
| Token | Hex | Use |
|---|---|---|
| red-50  | `#FFF1F2` | Tinted backgrounds, selected chips |
| red-100 | `#FFE4E6` | Critical badge background |
| red-200 | `#FECDD3` | Borders on tinted areas |
| red-300 | `#FDA4AF` | Dark-mode text on red surfaces |
| red-400 | `#F2555F` | **Primary in dark mode** |
| red-500 | `#E11D48` | Illustrations, accents |
| **red-600** | **`#C8102E`** | **Primary (light mode)**: buttons, links, active nav |
| red-700 | `#A50D26` | Primary hover / pressed |
| red-800 | `#9F1239` | Text on red-100 |
| red-900 | `#7F1028` | Deep accents, footer in light mode |
| red-950 | `#3A1218` | Dark-mode tinted surface |

### 3.2 Neutral scale: warm stone (a slightly warm grey suits the red)
| Token | Hex |
|---|---|
| neutral-0 | `#FFFFFF` |
| neutral-50 | `#FAF8F6` |
| neutral-100 | `#F5F2F0` |
| neutral-200 | `#E7E3E0` |
| neutral-300 | `#D6D1CD` |
| neutral-400 | `#A8A29E` |
| neutral-500 | `#78716C` |
| neutral-600 | `#57534E` |
| neutral-700 | `#44403C` |
| neutral-800 | `#292524` |
| neutral-900 | `#1F1B1A` |
| neutral-950 | `#141110` |

### 3.3 Status colors
| Meaning | Solid (light) | Soft bg / text (light) | Soft bg / text (dark) |
|---|---|---|---|
| Success (donated, available) | `#15803D` | `#DCFCE7` / `#166534` | `#0E2A18` / `#86EFAC` |
| Warning (urgent) | `#B45309` | `#FEF3C7` / `#92400E` | `#3A2A0C` / `#FCD34D` |
| Info (normal) | `#1D4ED8` | `#DBEAFE` / `#1E40AF` | `#0F1E3A` / `#93C5FD` |
| Danger (critical) | `#C8102E` | `#FFE4E6` / `#9F1239` | `#3A1218` / `#FDA4AF` |

### 3.4 Semantic tokens (CSS variables). **Components use only these.**
| Token | Light | Dark |
|---|---|---|
| `--background` | neutral-50 `#FAF8F6` | neutral-950 `#141110` |
| `--surface` (cards) | `#FFFFFF` | neutral-900 `#1F1B1A` |
| `--surface-muted` | neutral-100 `#F5F2F0` | neutral-800 `#292524` |
| `--foreground` | `#1C1917` | neutral-100 `#F5F2F0` |
| `--muted-foreground` | neutral-600 `#57534E` | neutral-400 `#A8A29E` |
| `--border` | neutral-200 `#E7E3E0` | neutral-800 `#292524` |
| `--input` | neutral-300 `#D6D1CD` | neutral-700 `#44403C` |
| `--primary` | red-600 `#C8102E` | red-400 `#F2555F` |
| `--primary-hover` | red-700 `#A50D26` | red-300 `#FDA4AF` |
| `--primary-foreground` | `#FFFFFF` | neutral-950 `#141110` |
| `--primary-soft` | red-50 `#FFF1F2` | red-950 `#3A1218` |
| `--ring` (focus) | red-600 | red-400 |
| `--success / --warning / --info / --danger` | see 3.3 | see 3.3 |

**Measured contrast (WCAG AA ≥ 4.5 for text):**
white on `#C8102E` = **5.88** · white on `#A50D26` = 7.82 · `#141110` on `#F2555F` = 5.58 ·
body `#1C1917` on white = 17.5 · muted `#57534E` on `#FAF8F6` = 7.2 ·
muted dark `#A8A29E` on `#141110` = 7.45 · all soft badges ≥ 6.3.

### 3.5 Usage rules
- Red is **for action and urgency only**: primary buttons, critical badges, the logo.
  Don't paint large areas red (it causes stress and looks like an error page).
- One primary button per screen section.
- Never use color alone for meaning. Always pair it with an icon or text (e.g. ⚠ "জরুরি").
- **Blood group badges are the same color for every group** (red-soft bg + red-800 text,
  bold). Different colors per group would look like a ranking.

---

## 4. Typography
- **Bangla:** **Hind Siliguri** (Google Fonts), weights 400 / 500 / 600 / 700.
- **Latin & numbers:** **Inter**, 400 / 500 / 600 / 700.
- Font stack: `Inter, "Hind Siliguri", system-ui, sans-serif` (Latin glyphs come from Inter,
  Bangla falls through to Hind Siliguri).
- Bangla needs **more line-height** (conjuncts and matras): body 1.65, headings 1.35.

| Style | Size / line-height (mobile) | Desktop | Weight |
|---|---|---|---|
| Display (hero) | 32 / 42 | 48 / 60 | 700 |
| H1 | 26 / 36 | 32 / 42 | 700 |
| H2 | 22 / 30 | 24 / 32 | 600 |
| H3 | 18 / 26 | 20 / 28 | 600 |
| Body L | 17 / 28 | 18 / 30 | 400 |
| **Body (default)** | **16 / 26** | 16 / 26 | 400 |
| Small | 14 / 22 | 14 / 22 | 400 |
| Caption | 12 / 18 | 12 / 18 | 500 |
| Blood group (badge) | 15–28 | | 700, tabular |

Minimum text size is **14px** for anything people need to read (no 12px body text).

---

## 5. Layout, spacing, shape
- **Spacing scale (4px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- **Breakpoints:** `sm 640` · `md 768` · `lg 1024` · `xl 1280`. Design mobile first.
- **Content width:** max 1200px; forms max 560px; reading pages max 720px.
- **Grid:** mobile 1 column with 16px padding; tablet 2 cols; desktop 12-col, 24px gutter.
  Request feed: 1 / 2 / 3 columns.
- **Radius:** `sm 8px` (inputs, chips) · `md 12px` (buttons) · `lg 16px` (cards) · `xl 24px`
  (sheets, hero) · `full` (avatars, badges).
- **Shadow:** subtle only. `sm: 0 1px 2px rgb(0 0 0 / .06)`; `md: 0 4px 12px rgb(0 0 0 / .08)`.
  In dark mode use borders instead of shadows.
- **Touch targets ≥ 44×44px.** Primary buttons are 48px tall on mobile.

---

## 6. Iconography and motion
- **Lucide** icons, 1.75px stroke, 20px (inline) / 24px (nav).
  Key icons: Droplet (blood), Megaphone or Radio (ডাক / call), Hospital, MapPin, Clock,
  Phone, MessageCircle (WhatsApp), Star, Bell, ShieldCheck, Share2, HeartHandshake.
- **Motion:** 150–200ms ease-out; no bouncy or flashy animations. One subtle **pulse** on
  the "Critical" badge dot only. Respect `prefers-reduced-motion`.

---

## 7. Components (design every state: default, hover, focus, pressed, disabled, loading, error)

1. **Button**: Primary (red), Secondary (outlined neutral), Ghost, Danger-outline,
   Success (for "Mark donated"). Sizes S 36 / M 44 / L 52. Icon + label. Full-width on mobile forms.
2. **Inputs**: text, phone (fixed "+88" prefix), textarea with counter, select / searchable
   combobox (districts), date-time picker, number stepper (units), switch, radio cards.
   Label above, helper text below, error in red with an icon.
3. **BloodGroupBadge**: pill or rounded square, bold "O+". Sizes S (list), M (card), L (detail hero ~56px).
4. **BloodGroupPicker**: 4×2 grid of big square cards, the selected one red-filled.
5. **UrgencyChip**: Critical (red soft + pulsing dot + "অতি জরুরি"), Urgent (amber + "জরুরি"),
   Normal (blue + "সাধারণ").
6. **RequestCard**: the main component. Left: large BloodGroupBadge. Right: hospital
   (bold), district · upazila, time left ("৩ ঘণ্টার মধ্যে"), units progress
   ("২ ব্যাগ · ১ জন রাজি"), urgency chip top-right, requester mini-avatar + rating at the bottom.
   Variants: feed, compact (dashboard), "sent to you" (direct request highlight).
7. **DonorCard**: avatar, name, BloodGroupBadge, location, ★ 4.8 (12), "১৫ বার রক্ত দিয়েছেন",
   last donated, button "ডাক দিন".
8. **ContactCard** (revealed contact): name, phone, **Call** (primary) + **WhatsApp**
   (green outline) buttons, privacy note.
9. **ResponseRow** (owner view): donor info + status + action menu (Donated ✓ / No-show / Decline).
10. **RatingStars**: input (large tappable stars) and display (small with number).
11. **Avatar**: image or initials on red-soft; sizes 24/32/40/64/96; "available" green dot.
12. **Navigation**: Desktop top bar (logo, Requests, Find donors, **ডাক দিন** primary
    button, bell, avatar menu). Mobile **bottom nav** with 5 items: Home, Requests,
    **ডাক দিন** (raised center red button), Donors, Profile. Bell in the mobile top bar.
13. **NotificationItem**: icon by type, text, time, unread dot.
14. **EmptyState**: illustration + title + text + CTA.
15. **Stepper / progress bar** (onboarding), **Tabs**, **Dialog / Bottom sheet**
    (mobile dialogs become bottom sheets), **Toast**, **Skeletons**.
16. **SafetyBanner**: shield icon, warm amber soft background: "রক্তের বিনিময়ে টাকা দেবেন না।"
17. **StatCard**: big number + label (landing and dashboard).
18. **CompatibilityChart**: an 8×8 grid or a "who can give to whom" table, readable on mobile.
19. **ShareBar**: Facebook, WhatsApp, Messenger, Copy link.
20. **LanguageSwitch** (বাংলা | EN) and **ThemeSwitch**.

---

## 8. Accessibility
- WCAG 2.2 AA. Visible focus ring (2px `--ring`, 2px offset).
- Every icon-only button has a label. Form errors are announced.
- Don't rely on red/green alone (color-blind users): always add an icon + text.
- Tap targets ≥ 44px; nothing important behind hover only.
- Test with Bangla text that's **30% longer** than English.

---

## 9. Screens to design
Mobile + desktop, light + dark. Use realistic Bangla content (sample data in §10).

| # | Screen | Key content |
|---|---|---|
| 1 | **Landing** | Hero: logo, "একটি ডাক, একটি জীবন", subtitle, CTAs **"রক্ত প্রয়োজন: ডাক দিন"** (primary) + **"আমি রক্ত দিতে চাই"** (secondary). Live stats row. Latest urgent requests (3–6 cards). How it works (3 steps: ডাক দিন → ডোনার রাজি হন → রক্ত দিন ও রেটিং দিন). Compatibility chart. Safety banner. Footer |
| 2 | **Login** / **Sign up** | Simple centered card, Google button, illustration on desktop only |
| 3 | **Onboarding** (3 steps) | Blood group picker → location → phone and donor info + photo. Progress bar, back/next |
| 4 | **Dashboard** | Greeting, big availability switch, eligibility status, quick actions, my requests, my donations, "needs your rating" |
| 5 | **Request feed** | Sticky filter bar (blood group chips, district, "I can donate" toggle), card list/grid, load more, empty state |
| 6 | **Create request** | Single long form in grouped sections (Patient, Blood, Hospital & location, Contact), sticky submit on mobile |
| 7 | **Request detail: visitor/donor view** | Big blood group hero, urgency, time left, units progress, hospital + map pin text, note, requester card, big "আমি রক্ত দেব" button, share bar, safety banner |
| 8 | **Request detail: after accepting** | ContactCard for the requester, status timeline ("Accepted → Confirmed"), withdraw |
| 9 | **Request detail: owner view** | Accepted donors list with phone/call, actions per donor, edit/cancel, fulfilment progress |
| 10 | **Accept confirm** (dialog / sheet) | "Your phone will be shared with the requester" + optional message |
| 11 | **Donor search** | Filters + DonorCard grid |
| 12 | **Donor public profile** | Header (avatar, name, badge, availability), stats, reviews, "ডাক দিন" |
| 13 | **Notifications** | List grouped Today / Earlier |
| 14 | **Rate experience** (sheet) | Stars + comment |
| 15 | **Edit profile** + **avatar crop** dialog | |
| 16 | **Settings** | Language, theme, password, delete account (danger zone) |
| 17 | **Empty / error / 404** | Friendly illustrations |

---

## 10. Sample content (use in mockups)
- Request: **O+**, অতি জরুরি, ২ ব্যাগ, ঢাকা মেডিকেল কলেজ হাসপাতাল, ঢাকা, আজ রাত ৯টার মধ্যে, রোগী: সাবিনা আক্তার (সিজারিয়ান), ১ জন রাজি।
- Request: **B−**, জরুরি, ১ ব্যাগ, চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল, চট্টগ্রাম, আগামীকাল সকাল ১০টা, রোগী: রফিকুল ইসলাম (ডেঙ্গু)।
- Request: **AB+**, সাধারণ, ৩ ব্যাগ, রাজশাহী মেডিকেল কলেজ হাসপাতাল, রাজশাহী, ৫ ডিসেম্বর, রোগী: তানভীর হাসান (থ্যালাসেমিয়া)।
- Donor: মোঃ রাকিব হোসেন · O− · মিরপুর, ঢাকা · ★ ৪.৯ (১৮) · ১২ বার রক্ত দিয়েছেন · শেষ দান: ৫ মাস আগে।
- Donor: নুসরাত জাহান · A+ · সিলেট সদর · ★ ৫.০ (৪) · ৩ বার।
- Stats: ১,২৪০ ডোনার · ৩২টি খোলা ডাক · ৮৬০ বার রক্তদান।

## 11. Key UI copy (bn / en)
| Key | বাংলা | English |
|---|---|---|
| Primary CTA | ডাক দিন | Request blood |
| Donor CTA | আমি রক্ত দেব | I'll donate |
| Want to donate | আমি রক্ত দিতে চাই | I want to donate |
| Critical / Urgent / Normal | অতি জরুরি / জরুরি / সাধারণ | Critical / Urgent / Normal |
| Units | ব্যাগ | bags |
| Available | রক্ত দিতে প্রস্তুত | Available to donate |
| Not eligible | আবার রক্ত দিতে পারবেন {date} থেকে | You can donate again from {date} |
| Accepted | রাজি হয়েছেন | Accepted |
| Donated | রক্ত দিয়েছেন ✓ | Donated ✓ |
| Privacy note | আপনার নম্বর শুধু অনুরোধকারী দেখতে পাবেন | Only the requester will see your number |
| Safety | রক্তের বিনিময়ে কখনো টাকা দেবেন না | Never pay money for blood |
| Empty feed | এই মুহূর্তে কোনো ডাক নেই। ভালো খবর! | No calls right now. Good news! |

---

## 12. Handoff format
Give the design tokens as CSS variables + a Tailwind theme mapping (names exactly as in §3.4),
the font choices, an SVG logo set, and an SVG favicon. Name components exactly as in §7,
so the developer agent can match them 1:1.
