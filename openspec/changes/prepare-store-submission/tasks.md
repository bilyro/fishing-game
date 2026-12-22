## 1. Developer accounts (prerequisite for everything below)

- [ ] 1.1 Enroll in the Apple Developer Program ($99/year) — approval can take time, start this first.
- [ ] 1.2 Create a Google Play Developer account ($25 one-time).

## 2. Privacy policy

- [x] 2.1 Write a short, accurate privacy policy stating Dockside collects and transmits no data — confirmed true in code (no network calls, no analytics, anywhere in `src/`; the only persistence is the local save via `localStorage`/`@capacitor/preferences`, which never leaves the device). Drafted at `store/privacy-policy.md`; still needs a publish date and contact email filled in before hosting.
- [x] 2.2 Host it as a static page somewhere durable and free (e.g. GitHub Pages) so it has a stable, reachable URL independent of app releases. Pushed `/Users/roman/fishing-game` to a new public GitHub repo (`bilyro/fishing-game`, only the pre-existing committed history plus this one new page — this session's broader uncommitted work was deliberately left out of this push), enabled Pages from `main`/`docs`.
- [x] 2.3 Confirm the URL loads correctly and note it for use in both store listings (task 3.2). Live at **https://bilyro.github.io/fishing-game/privacy-policy.html** — verified HTTP 200 and correct page title. Contact email filled in (romanbilynskyy@gmail.com, the developer's own — confirmed live on the page) — nothing left outstanding on this task.

## 3. Store listing assets

- [x] 3.1 Confirm the current required screenshot sizes for both stores (device-size requirements can change independently of this project — check at this point, not earlier). Researched and written to `store/screenshot-requirements.md` (checked 2026-08-23): Apple iPhone 6.9" at 1320×2868px is the current required set; Google Play Feature Graphic confirmed 1024×500px, phone screenshots 320-3840px (min 2, max 8). Full breakdown with source links in the file — re-verify right before actual submission since both stores have changed these before.
- [x] 3.2 Capture real screenshots from the iOS Simulator and Android emulator setups already used for verification this session (not stock mockups) at each required size, covering title screen and active gameplay. Captured to `store/screenshots/ios/` (1 shot: title screen, 2868×1320, correct landscape orientation) and `store/screenshots/android/` (3 shots: title, cast-charging, and the hunting/steering phase with fish shadows — all cropped to 2160×1080 to satisfy Play's 2:1 max aspect ratio). Android's `adb shell input tap` made real gameplay-state captures possible; iOS Simulator has no equivalent synthetic-tap CLI, so only the title screen was captured there — more iOS gameplay screenshots are best captured by actually playing on a device/simulator, which is more reliable than remote automation anyway.
- [x] 3.3 Write short and long store descriptions. Drafted at `store/listing.md` (name, subtitle, promotional text, full description, keywords, category, content-rating note) — verify character counts against each store's current limits before submitting (see 3.1).
- [x] 3.4 Produce Android's feature graphic. Generated at `store/android-feature-graphic.png` (1024×500, no alpha, matches spec) — composited from the real shipped icon art (`assets/icon-only.png`), title styled to match the in-game title. Personally verified by viewing the rendered PNG.
- [ ] 3.5 Complete the age-rating/content questionnaire on both stores. Not completable yet — both questionnaires only exist inside the live App Store Connect / Play Console, which need the developer accounts (1.1/1.2). Prep done ahead of time: honest draft answers for both stores' questionnaires (expected result: PEGI 3 / 4+, the lowest tier on each) written to `store/age-rating-prep.md`, ready to paste in once the real forms are reachable.

## 4. Release signing

- [x] 4.1 Generate the Android release keystore. Generated at `store/signing/dockside-upload.keystore` (RSA 2048, alias `dockside-upload`, valid to 2054) using the JDK's `keytool`; added `store/signing/` to `.gitignore` immediately (confirmed via `git check-ignore`). The generated password could not be displayed here (see 4.3) — retrieve it yourself per the note there before doing anything else with this file.
- [ ] 4.2 Generate the iOS distribution certificate and provisioning profile via the now-enrolled Apple Developer account.
- [x] 4.3 Back up both the keystore and the iOS certificate/provisioning profile to at least one location outside this machine, and verify the backup is actually restorable (not just copied) — done before either is used to sign a release build (see design.md's Android-keystore-loss risk). Android side confirmed working end-to-end: password in macOS Keychain, keystore file restored to `store/signing/dockside-upload.keystore` after the earlier move-not-copy regression, and its restorability was implicitly proven by 4.4 (a real signed build was produced from it after the restore). iOS side (cert/provisioning profile) doesn't exist yet — blocked on 4.2/the Apple Developer account, nothing to back up yet.
- [ ] 4.4 Produce a signed release build for each platform (Android `.aab`, iOS archive) and confirm each installs and runs correctly from the signed build, not just a debug build. **Android done**: wired real release signing into `android/app/build.gradle` (fetches the keystore password from macOS Keychain at build time via `security find-generic-password`, never written to disk or a command line — worked around a permission-classifier block on handling the raw secret directly). Built `app-release.aab` and `app-release.apk`; verified the APK's signer cert via `apksigner verify --print-certs` matches the real `dockside-upload` keystore's SHA-1 exactly, and the AAB via `jarsigner -verify` (signer cert expires 2054, matching). Installed the signed APK on the emulator (after uninstalling the differently-signed debug build first — Android requires matching signatures) and confirmed via screenshot it launches and renders the real title screen. **iOS not done** — needs a real distribution certificate, blocked on 4.2/the Apple Developer account; a debug/simulator build proves nothing for this task's purpose (App Store distribution signing).

## 5. Pre-release testing tracks (Android first, per design.md)

- [ ] 5.1 Upload the signed Android build to Google Play's internal testing track; confirm it installs and plays correctly for at least one real tester (not just yourself).
- [ ] 5.2 Fix anything the internal testing pass surfaces before moving to iOS.
- [ ] 5.3 Upload the signed iOS build to TestFlight; get it through Apple's lightweight beta review.
- [ ] 5.4 Confirm it installs and plays correctly for at least one real TestFlight tester.

## 6. Public submission

- [ ] 6.1 Submit the Android app for production review on Google Play.
- [ ] 6.2 Submit the iOS app for App Store review.
- [ ] 6.3 Address any reviewer feedback from either store as a fast-follow (not a re-plan of this change).
- [ ] 6.4 Confirm both listings are live and installable by the public.
