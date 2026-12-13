<div align="center">
  <img src="public/logo.svg" alt="KHQR" width="112">
  <h1>Zepp KHQR</h1>
  <p><strong>All your KHQR receive codes, one tap away.</strong></p>
  <p>A gallery of your KHQR codes on your Amazfit watch, ready for someone to pay you.</p>
  <p>
    <img src="https://img.shields.io/badge/Zepp%20OS-3.6%2B-201A18?style=flat-square" alt="Zepp OS 3.6+">
    <img src="https://img.shields.io/badge/target-Bip%206-B23A5F?style=flat-square" alt="Target: Amazfit Bip 6">
    <img src="https://img.shields.io/badge/status-v1%20%C2%B7%20watch%20testing%20pending-8A8A8A?style=flat-square" alt="Status: v1, watch testing pending">
    <img src="https://img.shields.io/badge/cache-offline-201A18?style=flat-square" alt="Offline cache">
  </p>
  <p>
    <a href="#why">Why</a> ·
    <a href="#features">Features</a> ·
    <a href="#how-it-works">How it works</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#stack">Stack</a>
  </p>
</div>

---

## Why

If you receive money by KHQR across more than one bank account, or keep separate codes for different purposes, the right QR is buried in a different app each time. Opening the phone, finding the bank, loading the code, and waiting for the payer to scan is slow.

KHQR keeps every receive code in one place on the watch. Tap the right one, show it full screen, and let the payer scan. It never pays, scans, or transfers money.

## Features

- **Gallery on the wrist.** A list of saved codes with labels and optional bank names. Tap a row to open it.
- **Full-screen native QR.** The watch renders the payload with `hmUI.widget.QRCODE`, sets brightness to 100%, and holds the screen for two minutes. Tap to close and restore the previous brightness.
- **Phone-side management.** Add, reorder, and delete codes in the KHQR settings page in the Zepp app. Labels are Latin-only for now.
- **Offline after the first sync.** The Side Service sends codes over BLE. The watch keeps a local copy, so the gallery works without the phone.
- **No network on the watch.** The device app makes no HTTP requests. Codes stay on the phone and the watch.
- **Receive only.** No payments, no scanning, no transfers. The app only displays codes used to receive money.
- **Sample payload.** An "Add sample code" button gives you a fake, not-payable payload for testing legibility before you add a real code.

## How it works

1. Install the app on the watch.
2. Open the KHQR settings page in the Zepp app and add a code: a label, an optional bank name, and the KHQR payload text.
3. To get the text from an existing QR image, open the linked [rub-qr](https://kimhorp.github.io/rub-qr/) page, choose the screenshot, decode it locally, and copy the payload.
4. The settings page stores the list on the phone. The Side Service sends it over Bluetooth, and the watch keeps a local copy.
5. On the watch, tap a code. It opens full screen at maximum brightness.
6. The payer scans it with their phone and pays.
7. Tap to close. The gallery works without the phone after the first sync.

```mermaid
flowchart LR
  A[KHQR screenshot] --> B[rub-qr decoder]
  B --> C[Phone settings]
  C --> D[Side Service]
  D -->|BLE| E[Watch cache]
  E --> F[Gallery]
  F --> G[Full-screen QR]
  G --> H[Payer scans]
```

## Scope

| In | Out |
|---|---|
| A gallery of saved KHQR codes with labels | Paying anyone, scanning QR codes, or transferring money |
| Add, reorder, and delete codes in the phone settings | Dynamic QR generation with bank API signing |
| Full-screen QR rendering with a brightness boost, timeout, and tap to close | Merchant settlement, receipts, transaction history |
| Phone-to-watch sync and an offline watch cache | Reading bank notifications for payment confirmation |
| A link to the static decoder page | Syncing with bank accounts beyond storing the code the user provides |

## Quick start

Requires Node.js 14 or later, the Zeus CLI, and an Open Platform account.

```bash
npm i -g @zeppos/zeus-cli
zeus login
npm install
zeus dev        # simulator, rebuilds on save
zeus preview    # QR code for a real watch
zeus build      # installer package in dist/
```

`zeus dev` needs the Zepp OS Simulator, a separate desktop app. `zeus preview` installs on a real watch in Developer Mode. The target device is the Amazfit Bip 6; use `zeus dev -t "Amazfit Bip 6"` to select it without the prompt.

## Stack

- Zepp OS Mini Program, built with the Zeus CLI.
- Native `hmUI.widget.QRCODE` for watch-side rendering. No QR encoder on the watch.
- Settings App for phone-side code management.
- Side Service with `@zeppos/zml` for settings storage and BLE sync.
- `@zos/display` for temporary brightness control.
- Static decoder page at [rub-qr](https://kimhorp.github.io/rub-qr/).
- Target: Amazfit Bip 6 first, following the pattern of [zepp-khmer-lunar-calendar](https://github.com/kimhorP/zepp-khmer-lunar-calendar).

## Project structure

```text
app.js                 app entry
app.json               pages, targets, permissions
app-side/index.js      Side Service: settings storage and BLE sync
page/gallery/          the saved-code list
page/display/          full-screen QR and brightness
setting/index.js       phone settings page
shared/codes.js        code model and sample payload
utils/ui.js            small hmUI helpers
public/logo.svg        logo
```

## Compatibility and limits

- Target: Amazfit Bip 6, API_LEVEL 3.6 floor. Other round 390-wide Zepp OS devices may work but are untested.
- Real-watch testing is still pending.
- The watch shows the first five codes. Reorder in the phone settings to choose which appear.
- Labels are Latin-only for now. The watch text widget does not shape Khmer; Khmer labels need the image technique.
- The app does not read bank notifications, so there is no automatic payment confirmation.
- The payload is stored as text. The app checks a minimum length but does not validate or sign a KHQR payload.
- The QR in the logo is decorative and is not a payment code.

## Status

v1 implementation. The watch gallery, phone settings, BLE sync, and full-screen QR are built. Real-watch testing is pending. The next step is installing the build on a Bip 6 and checking QR legibility with real bank apps.

## Related

- [rub-qr](https://kimhorp.github.io/rub-qr/): browser-only QR encoder and decoder used to get payload text from a screenshot.

Built with Zepp OS and the Zeus CLI.

## Disclaimer

This is an independent project. It is not affiliated with, endorsed by, or sponsored by Zepp Health, Amazfit, or any bank or payment provider. "Zepp" and "Amazfit" are trademarks of their respective owners.
