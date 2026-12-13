# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People who keep both a personal list and a work list and want one calm place for them; privacy-conscious people who want local-first software without a cloud account; and developers or technical users who value offline-first storage and encrypted device-to-device sync. Not aimed at teams sharing lists.

## Product Purpose

Aasma is a local-first task manager for nested tasks, schedules, buckets, habits and a dashboard of where the week went. It exists so a person can plan and track their own work without handing it to an account server. Success means the user trusts it with their whole week, works offline without friction, and can leave with their data.

## Positioning

Your tasks live in a vault on your own device, and sync is opt-in, end-to-end encrypted, and only between devices you pair. A cloud to-do app cannot truthfully copy that while its business model depends on holding the data.

## Operating Context

Used daily in the browser on a laptop, and on a phone as a paired device. Also used at setup time to create a local account, save a 24-word recovery phrase, pair devices by QR or invite code, and optionally enable cloud backup or a quick-unlock catchphrase.

## Capabilities and Constraints

- Tasks and sub-tasks with start/end windows, buckets, labels, priorities, a board, calendar views and a dashboard.
- Habits with streaks and a 30-day grid.
- Local vault in the browser (IndexedDB) with encrypted sync through public relays between paired devices.
- No account server and no central database; the email is only a label.
- Recovery is by 24-word phrase; pairing can enroll a new device.
- Optional cloud backup adapters (Google Drive, OneDrive, Dropbox) and a catchphrase quick unlock.
- Technical identifiers, storage keys and backup formats keep the historical `nextonlist` name; the product name is Aasma.

## Brand Commitments

- The name Aasma.
- The tagline: "A calm home for tasks, habits and timelines. On your device, encrypted when it syncs, and never for sale."
- The visual identity is not fixed; the paper + indigo palette may be replaced.

## Evidence on Hand

- Working app with real UI: landing page, auth flows, dashboard, tasks, board, calendar, habits, insights, settings and legal pages.
- Design tokens in `src/styles.css`; shared components under `src/components/ui`.
- No real testimonials, press, pricing or customer data; do not fabricate them.

## Product Principles

1. The device owns the data; the network is optional.
2. Calm beats dense: one clear next action per screen.
3. Trust is shown, not claimed: plain copy, visible state, no dark patterns.
4. Everything can leave: export and the recovery phrase are always available.
5. Fast where it matters: local operations feel instant.

## Accessibility & Inclusion

WCAG 2.1 AA is the stated target (see the /accessibility page). Keyboard access, visible focus and reduced-motion support are expected across the app.
