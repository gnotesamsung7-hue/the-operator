# The Operator for Android: notes

Source of truth for decisions. Update on every change.

## What it is
- Phone remote for **The Operator** (PC YouTube downloader). The phone sends links over home Wi-Fi; the PC downloads with yt-dlp; the phone saves finished files back.
- Chosen over on-phone downloading (Dec 2026): YouTube downloads on phones were failing often then (missing JavaScript runtime), even in Seal.
- Needs **The Operator 1.1 or newer** on the PC with **Phone link** ticked.

## Key facts
- Repo: `gnotesamsung7-hue/the-operator` (public)
- Package name: `io.github.gnotesamsung7hue.theoperator`. **Do not change it**: changing it means uninstalling the old app, which deletes its saved settings.
- Version: `www/version.js` (`OP_VERSION`). Bump on every delivered change. The workflow reads it for the APK version name; the build number becomes the version code.
- Latest APK link (used by both QR codes): `https://github.com/gnotesamsung7-hue/the-operator/releases/latest/download/the-operator.apk`
- minSdk 29 (Android 10), targetSdk 34, compileSdk 35. Plain WebView wrapper, no extra libraries.

## How the link works
- PC listens on port **8737** (TCP). Every request needs the 6-digit pairing code (`X-Op-Code` header).
- Endpoints: `GET /api/ping`, `GET/POST /api/jobs`, `POST /api/cancel?id=`, `POST /api/clear`, `GET /api/file?id=&n=`.
- `/pair` (QR page) only answers on the PC itself. QR payload: `OPERATOR|<ip>|<port>|<code>`.
- Files are only served from that job's own finished files, never by path.
- Android saves with DownloadManager into `Download/The Operator/`.
- On the PC, MP3s save into an `Audio` subfolder so an MP3 job can never delete a video of the same name (found in testing).

## Front end (www/)
- `index.html` app, `sprites.js` pixel art (Patch the guide, 8 avatars, queue icons), `qr-card.html` printable card, `lib/` QR libraries, `fonts/` bundled fonts.
- FX pack: boot (2.8 s full on first run or new version, 1 s after; tap skips), touch ripples and a mouse reticle, Web Audio sounds with volume and mute, rotating wireframe hologram (drag, pinch), infinite grid-and-code background. Settings: Full / Lite / Off.
- Patch: calm, dry-witted switchboard operator. Moods: idle, think, happy, oops, talk, sleep. Settings switches for Patch and speech bubbles.

## Signing (GitHub Secrets)
`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. The keystore lives only in `Documents\Secrets\the-operator\` on the personal laptop, with a USB backup.

## Tested in the sandbox (Dec 2026)
- Link server with real yt-dlp downloads (video 720p, MP3, failing link), file download back, wrong code refused.
- Phone UI against that server in a headless browser: link, send, queue, save, Patch reacting to success and failure, light/dark, FX off, reload keeps settings, both QR codes decode.

## Not tested yet
- The APK build (until Actions goes green), a real phone, camera QR scan inside the app, Save to phone via DownloadManager, Windows firewall prompt, real YouTube links.
