# Store Screenshot & Feature-Graphic Requirements

Researched against **official documentation only** (developer.apple.com / App Store Connect Help, and support.google.com/googleplay/android-developer). Third-party blogs were deliberately excluded because store requirements change over time and go stale in blog posts.

**Date checked: 2026-08-23.** These requirements can change again — re-verify against the source links below before relying on this for a future submission.

---

## Apple App Store Connect

Source: [Screenshot specifications — App Store Connect Help](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/) and [App preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications/), checked 2026-08-23.

### File format / count (applies to every device size)
- Accepted formats: **.jpeg, .jpg, .png**
- Images **cannot include alpha channels or transparency**
- **1 to 10 screenshots** per required size class

### iPhone (Dockside is a phone game — this is the section that matters most)
- **6.9" display** (iPhone Air, 17 Pro Max, 16 Pro Max, 16 Plus, 15 Pro Max, 15 Plus, 14 Pro Max): **1320 × 2868 px** portrait / **2868 × 1320 px** landscape — **required if the app runs on iPhone**
- **6.5" display** (iPhone 14 Plus, 13 Pro Max, 12 Pro Max, 11 Pro Max, 11, XS Max, XR): **1284 × 2778 px** portrait / **2778 × 1284 px** landscape — required only if 6.9" screenshots are **not** provided
- Smaller iPhone size classes (6.3", 6.1", 5.5", 4.7", 4", 3.5") each have their own exact pixel dimensions listed on the source page, but are **not required for upload** — see "auto-scaling" below.

### iPad (only relevant if Dockside ships an iPad-optimized build)
- **13" display** (iPad Pro M5/M4 and 6th–1st gen, iPad Air M4/M3/M2): **2064 × 2752 px** portrait / **2752 × 2064 px** landscape — **required if the app runs on iPad**
- Smaller iPad size classes (12.9", 11", 10.5", 9.7") likewise have listed dimensions but are covered by auto-scaling if not separately provided.

### Auto-generation / scaling — confirmed current behavior
- **Yes, Apple currently auto-generates (scales) screenshots for smaller, unsupported display sizes from the largest size you upload**, per a documented fallback chain:
  - iPhone: 6.9" → 6.5" → 6.3"/6.1" → 5.5" → 4.7" → 4" → 3.5"
  - iPad: 13" → 12.9" → 11" → 10.5" → 9.7"
- As of a recent App Store Connect simplification, a submission technically only requires **one screenshot set for iPhone (6.9" or 6.5")** and **one set for iPad (13")** if the app supports iPad — all other size classes are backfilled automatically. (Confirm this still holds at actual submission time, since Apple has changed this policy before.)

### Minimum required for submission (practical summary)
- iPhone app: at least one screenshot set at **6.9"** (or 6.5" if 6.9" isn't provided)
- iPad app (if supported): at least one screenshot set at **13"**
- Apple Watch / Mac / Apple TV / Vision Pro screenshots are only required if the app targets those platforms (not applicable to Dockside unless a watch/TV companion ships).

### App Preview video (brief mention — optional)
- **Optional**, not required for submission.
- Up to 3 previews, 15–30 seconds, H.264 or ProRes 422 (HQ), max 500MB, max 30fps.

---

## Google Play Console

Source: [Add preview assets to showcase your app — Play Console Help](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en), checked 2026-08-23.

### General screenshot rules (all device types)
- Format: **JPEG or 24-bit PNG (no alpha)**
- Minimum dimension: **320 px**; maximum dimension: **3840 px**
- Constraint: the longer side can't be more than **2x** the shorter side (i.e., max aspect ratio 2:1)
- Overall minimum for a store listing: **at least 2 screenshots across device types**

### Phone screenshots
- Maximum: **8 screenshots**
- Recommended (not a hard minimum): **at least 4 screenshots**, ≥1080px, in **16:9 landscape (min 1920×1080px)** or **9:16 portrait (min 1080×1920px)**

### Tablet screenshots (7" and 10")
- Google Play's current help page groups these together as "tablets" rather than separately labeling "7-inch" vs "10-inch" categories; if you add tablet screenshots:
  - Minimum: **4 screenshots**
  - Maximum: **8 per device type**
  - Dimensions: **1080–7680 px**
  - Aspect ratio: **16:9 landscape / 9:16 portrait**
- Tablet screenshots are not mandatory unless you're targeting tablets specifically.

### Feature Graphic — confirmed still current
- Dimensions: **1024 × 500 px** (confirmed unchanged as of 2026-08-23)
- Format: **JPEG or 24-bit PNG (no alpha)**

### Other categories present on the same page (not applicable to a phone-only fishing game, listed for completeness)
- Wear OS app/watch-face screenshots: min 1, 1:1 aspect ratio, min 384×384px
- Android TV: at least 1 screenshot, TV Banner **1280×720 px**
- Android Automotive OS: at least 2 portrait (800×1280px) + 2 landscape (1024×768px)
- Android XR: 4–8 screenshots, PNG/JPEG up to 8MB each, 8:5 aspect ratio, recommended 3840×2400 (min 1920×1200)

### Adaptive icon / app icon (brief mention)
- App icon: **512 × 512 px**, 32-bit PNG with alpha, max file size **1024 KB**.

### Promo video (brief mention)
- Optional YouTube URL; up to 2 additional optional videos for Android XR. No file-size limit listed on the page itself.

---

## Notes / caveats
- The Play Console page groups "7-inch" and "10-inch" tablets under a single "tablets" bucket rather than two separately-specified categories in its current wording — if the Play Console upload UI still separates them into distinct upload slots at submission time, re-check actual dimension recommendations per slot in-console.
- Apple's per-size auto-scaling and "single screenshot required" simplification is a relatively recent change to App Store Connect — verify again immediately before the actual submission in case it reverts or changes further.
- No explicit per-file size (MB) limit was stated on Apple's screenshot spec page or Google's general phone/tablet screenshot rules (only Android XR explicitly states 8MB/file); don't assume unlimited — keep files reasonably sized regardless.
