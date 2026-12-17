<p align="center">
  <img src="assets/icon.png" alt="SafeLink application icon" width="124" />
</p>

# SafeLink

**Personal emergency communication — configure in safety, activate in danger.**

SafeLink is an offline-first Android application that allows a user to send an SOS message with their location to up to five preconfigured trusted contacts by holding a single button for three seconds. Its primary function uses the device's cellular SMS capability rather than a cloud notification service. The recipient does not need SafeLink, an account, or an installed third-party application to read the message.

Developed as a **SoftUni React Native Exam Project — December 2026**. The project is a working MVP and a foundation for a personal safety application, not a certified emergency communication system.

## Project links

- **[Download SafeLink 1.0.0 — Android APK](https://github.com/c-metrik/SafeLink/releases/download/v1.0.0/SafeLink-1.0.0.apk)**
- **Repository:** [github.com/c-metrik/SafeLink](https://github.com/c-metrik/SafeLink)
- **Platform:** Android (minimum SDK 24 / Android 7.0; tested on a physical Android device)
- **Backend:** Supabase Auth and PostgreSQL for optional account backup and restoration

> **Safety notice:** SafeLink contacts private people chosen by the user; it does not dispatch emergency services or guarantee delivery. Use official emergency channels whenever possible (112 in Bulgaria and the EU [11]). Do not rely on this MVP as the only means of calling for help. Initial setup, permission checks and a test with consenting contacts should be completed before an emergency.

## Contents

- [Part I — Project documentation](#part-i--project-documentation)
  - [1. Purpose and design philosophy](#1-purpose-and-design-philosophy)
  - [2. Research, technical decisions and proof of concept](#2-research-technical-decisions-and-proof-of-concept)
  - [3. Technologies](#3-technologies)
  - [4. System architecture and source organization](#4-system-architecture-and-source-organization)
  - [5. Emergency workflow and SOS button states](#5-emergency-workflow-and-sos-button-states)
  - [6. Local storage and optional cloud backup](#6-local-storage-and-optional-cloud-backup)
  - [7. Security, permissions and interface](#7-security-permissions-and-interface)
  - [8. Installation and local development](#8-installation-and-local-development)
  - [9. Testing, limitations and future development](#9-testing-limitations-and-future-development)
- [Part II — Functional Guide](#part-ii--functional-guide)
- [Part III — Notes for reviewers](#part-iii--notes-for-reviewers)
- [Technical references](#technical-references)

---

# Part I — Project documentation

## 1. Purpose and design philosophy

The project originated from a question: **how can an ordinary smartphone remain useful when a person has very little time to communicate and the internet is unavailable?** In stressful situations, a person may not be able to type a message, work out their coordinates, navigate several screens or explain their surroundings over a phone call. SafeLink prepares the necessary information in advance and reduces the emergency action to one deliberate gesture.

### Intended use cases

| Situation | How SafeLink could help | Remaining dependency |
| --- | --- | --- |
| A hiking trip goes wrong | Send the current position to someone who knows the intended route, without needing mobile data. | Satellite visibility or another valid location fix; SMS coverage. |
| An elderly person or child needs assistance | Use a single prominent, preconfigured button instead of searching for several telephone numbers or typing a message. | A charged, accessible phone and previously configured contacts. |
| Earthquake or structural collapse | If cellular service survives but a new position cannot be obtained, an explicitly labelled last-known position or an SOS without location can still communicate distress. | Underground or debris-covered locations may block both satellite and cellular signals. |
| A natural disaster or conflict disrupts internet infrastructure | If an operational carrier SMS route remains, an alert may be sent without reaching an application server or push notification service. | Functioning carrier infrastructure, SIM/service and SMS routing; delivery is never guaranteed. |

These are **design scenarios**, not claims that the MVP has been field-tested in a disaster or conflict zone.

### Principles established before the proof of concept

- **Keep the emergency path short.** No account, password, server synchronization or message composition is required to activate the primary SOS function.
- **Separate preparation from activation.** Trusted contacts, the sender's name and permissions are configured before an emergency.
- **Prefer locally available resources.** Positioning, message construction, saved contacts and SMS submission are handled on the phone.
- **Make limitations visible.** SafeLink should never silently become unusable: display readiness, explain missing capabilities and expose an actionable fallback where possible.
- **Degrade explicitly.** An older position is labelled with its age; a missing position is never represented by invented coordinates. A submitted message with no confirmed result is not described as successful.
- **Keep the interface focused.** One prominent SOS button, a compact readiness summary, unmistakable state changes, and no distracting information during activation.

## 2. Research, technical decisions and proof of concept

The core reliability requirements and architecture were established during research and development (R&D), before building the proof of concept. The original concept included activation through a physical phone button and optional continuous tracking. Both were removed from the exam MVP: hardware-button interception and background operation introduce platform restrictions, lifecycle complexity, power consumption and privacy concerns. The result is a foreground, explicitly activated SOS tool.

### 2.1 Why carrier SMS instead of push notifications?

A conventional cloud push implementation typically needs an internet connection to submit an event to a backend, a notification provider such as FCM, and a connected recipient device registered to receive that application's notifications. Those components are valuable for many applications, but they would introduce additional dependencies into this particular emergency workflow.

```mermaid
flowchart LR
    A[Sender app] --> B[Internet access] --> C[Application backend] --> D[Push service] --> E[Recipient app / device connection]
```

SafeLink instead hands the message to Android's telephony subsystem for routing through the user's carrier.

```mermaid
flowchart LR
    A[SafeLink] --> B[Android telephony] --> C[Carrier SMS infrastructure] --> D[Recipient phone]
```

| Consideration | Cloud push architecture | SafeLink carrier SMS architecture |
| --- | --- | --- |
| Sender's mobile internet | Normally required | Not required for ordinary carrier SMS |
| Application backend in the emergency path | Yes, in the proposed design | No |
| Recipient app/account | Recipient installation and registration generally required | Not required |
| Message transport | Internet and platform push infrastructure | Carrier-provided SMS service |
| Failure dependencies | Includes backend and push-service connectivity | Includes phone, SIM, carrier radio access and SMS routing |

This decision reduces the number of application-controlled dependencies; it does not remove all points of failure. SMS can be delayed, rejected, or fail to arrive. Carrier implementations can use different radio generations and transport mechanisms, including LTE and 5G infrastructure. The application does not force the device onto legacy 2G/GSM or select a specific frequency band. [1], [2]

### 2.2 Radio coverage and positioning

**Radio communication.** Lower-frequency cellular bands, particularly below 1 GHz, generally provide favorable propagation for wider-area coverage and penetration into buildings compared with higher-frequency bands. For example, a 900 MHz signal has a free-space wavelength of about 33 cm, compared with about 8.6 cm at 3.5 GHz. This property is one reason low-band spectrum is important to mobile operators. [3]

The actual signal depends on the network band in use, the antenna, terrain, structures, interference and the availability of the serving network. SafeLink benefits from whatever compatible carrier signal the phone can use; it cannot improve the radio signal, establish communication where none exists, or guarantee penetration through walls, rubble or underground structures.

**Positioning.** GNSS (Global Navigation Satellite System) receivers can determine a position from satellite signals without downloading a map or contacting the SafeLink backend. The current Android implementation requests high-accuracy foreground positioning through Expo Location. Android may use satellite positioning alongside other available location sources and assistance data. Internet assistance can shorten acquisition time, but the SOS workflow does not require an internet connection. This MVP does not enforce a satellite-only fix. Buildings, the underground environment, an obstructed sky and reflected signals can degrade or prevent an accurate position. [4], [5]

**Message design.** SafeLink uses a compact text format with a bounded sender name, coordinates rounded to five decimal places, and a map link when a position is available. Plain coordinates remain usable even when the recipient cannot load an online map. The formatter is designed to fit a single ordinary GSM-7 SMS segment instead of allowing an arbitrary user-written message. A compact payload avoids an unnecessary multipart dependency and reduces transmission overhead. Decimal places are a representation choice, not a guarantee of geographic accuracy.

### 2.3 Proof of concept (POC)

Before building navigation, authentication or persistent storage, the initial prototype tested the riskiest part of the project on a real Android phone: retrieving a position, sending an actual SMS programmatically, and obtaining transmission feedback. SMS messages were received on the developer's phone and on another phone. Device capability and airplane-mode checks were also tested. This established that the core concept was feasible on the development device before the rest of the MVP was implemented.

### 2.4 Why Expo development builds, not Expo Go?

Expo is retained for its tooling, native libraries and Android project generation. Expo Go, however, has a fixed collection of precompiled native modules and cannot load an arbitrary new Kotlin module. The standard Expo SMS interface opens the device's messaging application for user interaction; it is not sufficient for the desired automatic send after a three-second hold. [6], [7]

SafeLink therefore uses a **custom Expo development build** containing a local Android module. That module bridges the JavaScript application and the Android platform APIs. It provides:

- SMS capability checks and airplane-mode detection;
- cellular service-state inspection through `TelephonyManager`;
- direct, permission-controlled SMS submission through `SmsManager`;
- submission feedback for vibration and a separate native sent-result callback;
- independent outcomes for each recipient, with a timeout if the callback is missing.

The Kotlin code is under `modules/safelink-sms/`. Expo autolinking integrates the module into the generated Android project. Metro provides fast refresh during JavaScript development; a native rebuild is needed when the Kotlin code, native dependencies or native configuration change. The standalone release APK embeds the JavaScript bundle and runs without Metro or the development computer.

## 3. Technologies

| Technology | Role in SafeLink |
| --- | --- |
| React Native 0.88 / React 19 | Mobile interface, reusable components and state-driven rendering |
| Expo SDK 58 / Expo Dev Client | Native libraries, project configuration and development build |
| JavaScript (JSX) | Main application logic and UI |
| Kotlin / Expo Modules API | Custom Android telephony module; small TypeScript bridge for the native interface |
| React Navigation | Native stack and nested bottom-tab navigation |
| React Hook Form | Authentication forms and field validation |
| Expo SQLite | Local, persistent profile and trusted contacts |
| Expo SecureStore | Persistent authentication session storage |
| Expo Location / Expo Contacts | Foreground positioning and native phonebook integration |
| Expo SMS / React Native Vibration | Manual messaging-app fallback and tactile feedback |
| Supabase JS SDK / PostgreSQL | Authentication, remote data access, database constraints, backup and restoration |
| Android SDK / Gradle / ADB | Native compilation, signing, installation and physical-device testing |

## 4. System architecture and source organization

The emergency path and the optional cloud path are deliberately separate. Losing the internet connection does not remove the locally stored contact configuration.

```mermaid
flowchart TD
    UI[React Native interface] --> R[Device readiness context]
    UI --> S[useSOS activation state machine]
    UI --> M[Profile and contact management]
    R --> L[Expo Location and device permissions]
    R --> N[Native Android capability checks]
    R --> Q[(Local SQLite)]
    R --> S
    S --> F[SMS formatter]
    F --> K[Custom Kotlin module]
    K --> T[Android SmsManager]
    T --> C[Carrier SMS network]
    C --> P[Trusted contact phones]
    K --> S
    M --> Q
    M --> A[Optional Supabase account / backup service]
    A --> Q
    A --> DB[(Supabase PostgreSQL)]
    A --> SS[SecureStore session]
```

### Source organization

```text
SafeLink/
├── App.js                       # Initialization and application providers
├── app.json                     # Expo configuration, permissions and branding
├── assets/                      # Launcher and splash assets; vector source artwork
├── src/
│   ├── components/              # Reusable UI, form controls and emergency components
│   ├── constants/               # Application limits, timing and SOS state definitions
│   ├── context/                 # Authentication and device readiness
│   ├── hooks/                   # SOS activation and cloud backup state
│   ├── navigation/              # Root stack and settings tabs
│   ├── screens/                 # Emergency, contacts, settings and authentication
│   ├── services/                # SQLite, Supabase, location, device and SMS services
│   ├── styles/                  # Shared theme, design tokens and navigation styles
│   └── utils/                   # Validation, formatting and presentation logic
├── modules/safelink-sms/        # Local native module and its JavaScript-facing bridge
├── supabase/                    # Database schema, policies and backup functions
└── package.json                 # Dependencies and project commands
```

Screen components render the interface; services deal with external APIs or local data; hooks and context coordinate lifecycle and state; utilities perform focused transformations. `useSOS` owns the activation lifecycle rather than mixing timers and transmission logic into the button component. `getSOSPresentation` maps the internal operation state and device readiness to the button's appearance; the reusable `SOSButton` handles rendering and press events. Centralized design tokens keep colors, typography, spacing and radii consistent across screens.

## 5. Emergency workflow and SOS button states

![SafeLink SOS button states](docs/images/sos-button-states.png)

*Figure: All eleven SOS button presentation states, illustrating
device readiness, location availability, activation progress
and transmission outcomes.*

The SOS button is SafeLink's principal interaction. Its appearance is not a simple toggle: it is derived from two cooperating sets of information — **device readiness** and **the state of an active transmission**. A grey button is not always disabled; the accompanying label determines whether safe activation is available in a degraded mode.

### 5.1 Readiness before activation

After local storage is initialized, the main SOS screen starts monitoring device readiness and requesting foreground location updates. The Device screen exposes the same capability information and permission-resolution controls. Monitoring is tied to the relevant screens and application lifecycle rather than continuous background tracking.

| Readiness input | Why it matters |
| --- | --- |
| Local profile and trusted contacts | At least one configured recipient is necessary; no cloud request is made to obtain the list. |
| Device SMS capability | Determines whether the phone can submit an SMS alert. |
| Airplane mode and cellular service state | Known loss of service blocks activation. An unknown service state is not a guarantee of coverage; the send result remains authoritative. |
| SMS permission / messaging availability | Determines automatic native transmission or an available manual fallback. |
| Location permission and services | Determine whether a geographic position may be used. |
| Latest valid location, accuracy and age | Determine whether the alert contains a recent fix, an explicitly labelled older fix, or no location. |
| Foreground state | Prevents a pending activation from continuing unintentionally when the user leaves the screen or backgrounds the app. |

Device readiness is re-evaluated at the configured short polling interval (targeted at two seconds during development). Location updates are requested at ten-second intervals while the relevant monitoring is active; the operating system controls actual update delivery. The location validation rejects invalid or mock fixes and applies the configured accuracy limit (100 m); a valid position no older than 60 seconds is treated as recent. These are acceptance thresholds, not guarantees of position accuracy. Older fixes retained during the current monitoring session may be used with an age indication. No position acquired yet, a revoked permission, or an invalid fix must not be presented as a verified current position.

### 5.2 From readiness to the displayed button

```mermaid
flowchart TD
    A[Readiness evaluated] --> B{Can an SMS alert be attempted?}
    B -- No --> U((Unavailable))
    B -- Yes --> C{Location status}
    C -- Recent --> R((Ready))
    C -- Older fix --> L((Last known))
    C -- No usable fix --> N((No location))
    R --> H[Hold for 3 seconds]
    L --> H
    N --> H
    classDef grey fill:#575757,stroke:#E95420,color:#fff,stroke-width:3px;
    classDef degraded fill:#414141,stroke:#E95420,color:#FFB4A8,stroke-width:3px;
    classDef red fill:#B91C1C,stroke:#E95420,color:#fff,stroke-width:3px;
    class U grey;
    class L,N degraded;
    class R red;
```

The colors and labels in the following diagrams and tables illustrate the application's state model, rather than pixel-identical screenshots. The real button uses the same circular layout and orange border throughout.

| SOS presentation | Interaction | Conditions and example |
| --- | --- | --- |
| ⚪ **Preparing** | Not yet active | SafeLink has just opened and is reading the local configuration or establishing readiness. The button must not imply everything is operational before checks complete. |
| 🔴 **Ready** | Hold 3 seconds | The device can attempt SMS, contacts exist and a recent valid location is available. Example: a lost hiker has cellular SMS coverage and a current fix despite mobile data being off. |
| ⚪ **Last-known location** (red warning text) | Hold 3 seconds | A previously accepted location has aged beyond the freshness threshold. Example: a user entered a building and has not received a new fix for several minutes. The message identifies the old position and its age. |
| ⚪ **Location unavailable** (red warning text) | Hold 3 seconds | SMS is possible, but no usable location is available. Example: a person is underground. The alert explicitly says location is unavailable; it does not invent a position. |
| ⚪ **Unavailable** | Disabled | A blocking condition prevents an attempt, such as no contacts, airplane mode or known unavailable cellular service. The readiness summary or Device screen explains the reason. |
| **Manual SMS fallback** | Hold 3 seconds, then send in the messaging app | Direct SMS permission is unavailable, but the system composer can be opened. For example, a newly sideloaded installation has not yet been granted restricted SMS permission. |

**Manual transmission mode** modifies the available presentation when direct SMS is not permitted but the device's messaging composer is available. Holding the button prepares the same alert and opens the composer, where the user must actually send it. This is a fallback, not an automatic transmission.

An unavailable location alone is deliberately not treated as a reason to block every SOS. A location-free alert can still tell preconfigured contacts that the user needs help, while the button and message make the limitation clear.

### 5.3 Activation and transmission state machine

After a valid press begins, the state machine captures the relevant configuration and starts the hold timer. Releasing early or interrupting a pending activation cancels it. During the hold the context continues to report readiness; the snapshot may adopt a newer valid location. The application checks that activation has not been cancelled before handing the request to the appropriate SMS service. This avoids starting a second operation from repeated input.

```mermaid
flowchart TD
    I[Idle: readiness-based presentation] -->|Press while available| H((Activating))
    H -->|Release early or pending activation interrupted| I
    H -->|Three seconds completed| S((Sending))
    S -->|All sent callbacks successful| C((Complete))
    S -->|Some sent, not all| P((Partial))
    S -->|No sent, at least one uncertain| U((Unconfirmed))
    S -->|All failed / definite pre-send failure| F((Failed))
    S -->|Manual composer opened| U
    C -->|Reset SOS| I
    P -->|Reset SOS| I
    U -->|Reset SOS| I
    F -->|Reset SOS| I
    classDef ready fill:#B91C1C,stroke:#E95420,color:#fff,stroke-width:3px;
    classDef orange fill:#A6400D,stroke:#E95420,color:#fff,stroke-width:3px;
    classDef green fill:#187344,stroke:#E95420,color:#fff,stroke-width:3px;
    classDef fail fill:#7F1D1D,stroke:#E95420,color:#fff,stroke-width:3px;
    class H ready;
    class S,P,U orange;
    class C green;
    class F fail;
```

| SOS presentation | Trigger | Practical example / meaning |
| --- | --- | --- |
| 🔴 **Activating** | A permitted hold is in progress | A visible countdown confirms intentional activation. Releasing after one second cancels rather than sending an accidental SOS. |
| 🟠 **Sending** | The hold completes and transmission is being prepared or submitted | One alert is being sent independently to each configured contact. Vibration acknowledges native submission in automatic mode; it is not a delivery receipt. |
| 🟢 **Complete** | Every recipient has a successful native sent callback | For five contacts, `sent = 5`. Android has reported a successful send operation for all five; SafeLink does not know whether they have read or even received the messages. |
| 🟠 **Partial** | At least one successful result, but fewer than the total | For example, `sent = 3`, `failed = 1`, `unknown = 1` for five recipients. A signal has been sent to some contacts; full success cannot be claimed. |
| 🟠 **Unconfirmed** | No confirmed successful sends and at least one uncertain result; alternatively, the manual composer was opened | A native callback may not arrive before the timeout, or the user may have finished the operation in the messaging application. SafeLink cannot establish the final outcome. |
| 🔴 **Failed** (darker red) | No successful or unknown recipient results, or a definite failure before transmission | If Android rejects every attempt because the connection was lost, the operation fails. The displayed outcome does not suggest help is on its way. |

The examples with mixed or uncertain results are representative of the classification rules, not carrier failure measurements.

### 5.4 How the result is calculated

For automatic transmission, the SMS service starts independent operations for each contact and aggregates them with `Promise.allSettled`. The native module assigns a distinct sent-result callback to each message, using a broadcast receiver and `PendingIntent`. A callback indicating success is classified as `sent`, a definite unsuccessful result as `failed`, and a missing result after the 60-second timeout as `unknown`. A rejected operation whose outcome cannot be established is also handled conservatively.

For a nonempty recipient list, the hook applies the following ordered rules:

```text
sent == total      -> COMPLETE
sent > 0           -> PARTIAL
unknown > 0        -> UNCONFIRMED
otherwise          -> FAILED
```

The callback confirms the Android send operation — **not end-to-end message delivery or recipient acknowledgement**. [2] SafeLink does not request delivery reports, track recipients, or automatically resend unconfirmed messages. Resending without knowing the outcome could generate duplicate alerts.

The final state remains visible until the user presses **Reset SOS**. There is deliberately no automatic reset timer: the person must have enough time to read the result, regardless of age or stress level. Reset clears the operation result and returns the button to the presentation derived from the current readiness information. Once an SMS has been handed to Android, releasing the button or leaving the screen cannot recall it.

## 6. Local storage and optional cloud backup

SafeLink uses an offline-first architecture. An account is useful for recovering a configuration on another device, but must not be an obligation in an emergency.

### Local configuration

SQLite stores the owner profile and up to five trusted contacts. Records are persisted across application restarts independently of the internet and authentication state. A phone number must be normalized and unique within the local list. The recipient list can be populated manually or from the device's native contact picker; when a contact has more than one distinct number, the user selects the required number.

### Supabase backup

The remote database stores account-owned profile and contact records, not an emergency event history or a record of the user's location. Supabase Auth establishes a user identity; PostgreSQL row-level security and database functions restrict cloud operations to the authenticated owner. The schema includes foreign keys to the authentication users, validated fields, per-owner contact identities and phone-number uniqueness. The local and remote limits keep the configuration bounded.

The Profile screen exposes three cloud operations after sign-in:

- **View cloud backup:** retrieve the saved owner name and contacts from the server; pull down to refresh.
- **Back up to cloud:** explicitly upload the current local configuration, replacing the account's previous snapshot.
- **Restore from cloud:** explicitly retrieve the saved configuration and replace the local copy after confirmation.

```mermaid
flowchart LR
    L[(Phone SQLite)] -->|Back up to cloud| P[Authenticated backup RPC]
    P --> D[(Cloud profile and contacts)]
    D -->|Read snapshot| R[Authenticated restore RPC]
    R -->|Restore to phone| L
    R --> V[Cloud backup view]
```

The backup RPC performs the remote profile upsert and contact-set replacement in a transaction. The restore operation reads a consistent snapshot; the local replacement is performed transactionally. This gives the backup meaning as a complete configuration rather than a series of unrelated writes that could leave a partially updated list.

There is no automatic conflict resolution or background synchronization: the two explicit directions make the user's intention clear. Routine SOS activation never depends on a Supabase request. Backup is optional and user-initiated. Signing out leaves the locally prepared emergency configuration available, which is essential to guest operation; this also means a person using a shared device should review or replace its local configuration.

## 7. Security, permissions and interface

### Data and permission boundaries

- Authentication session data is persisted through SecureStore, not as plain session JSON in AsyncStorage.
- The client uses a Supabase **publishable** key and user authentication; authorization depends on correctly configured database grants, policies and RPCs. Privileged database credentials and service-role keys must never be embedded in the APK. [8]
- Location is requested in the foreground for emergency readiness and message construction. SafeLink does not continuously upload coordinates or provide live background tracking.
- Only the selected trusted contacts are used as SMS recipients. SafeLink does not require access to received SMS messages or call logs.
- The release manifest was reviewed and unrelated permissions introduced by dependencies, including contact writing, external storage access, overlay and biometric permissions, were removed. The app retains the permissions needed for its implemented functionality.
- Ordinary SMS is not end-to-end encrypted. Anyone receiving the message can read the included location; recipients should be selected with care. Local SQLite configuration is not claimed to be an encrypted vault.

| Permission / capability | Actual purpose |
| --- | --- |
| `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` | Obtain location while the app is in use. Precise permission gives a better opportunity for an accurate fix. |
| `READ_CONTACTS` | Import a user-selected contact from the phonebook. |
| `READ_PHONE_STATE` | Inspect cellular service availability. Android may describe this permission in terms of phone calls. The application does not place calls. |
| `SEND_SMS` | Automatic transmission after deliberate activation. This is restricted by Android and Google Play policies. |
| `VIBRATE` | Tactile feedback on submission. |
| `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE` | Optional network-backed account functions and supporting networking libraries. |

The Device screen makes permission and capability problems visible and provides ways to resolve them through the operating system. SafeLink respects Android restrictions; it cannot silently enable location, airplane mode settings or SMS permission.

### User interface

The interface is inspired by the Ubuntu/Yaru visual language — a charcoal dark theme, purple-toned navigation areas, orange accents and a custom SOS launcher and splash identity. It is an original layout rather than a copy of an existing application. The same centralized palette, text styles and spacing are used throughout the screens.

The SOS home screen deliberately has no settings tabs beneath the emergency control. It displays compact status information above the large circular button and contextual feedback below it. Detailed configuration is separated into Settings. In the emergency workflow, text communicates status in addition to color; the deliberate hold, countdown, vibration and manual reset reduce the need for reading dense instructions under stress.

## 8. Installation and local development

### 8.1 Install the standalone APK (recommended for reviewers)

1. Download the release APK from the link at the top of this document.
2. Install it on a compatible Android phone with the ability to send carrier SMS. Android may request permission for the installation source to install applications.
3. Open SafeLink, add a trusted contact, review the owner profile and open **Device** to check readiness.
4. Allow the permissions required for the capabilities you wish to use. Only install APKs from a source you trust. When a trusted sideloaded build has its SMS permission restricted, Android may expose an **Allow restricted settings** option in the app-info menu. Follow the device's official permission prompts if you choose to authorize it. The exact menu and ability to grant the permission vary by Android version and manufacturer. Do not disable device security protections. If automatic SMS remains unavailable, use the manual composer fallback if offered. [9]
5. For a test, configure only your own number or a consenting test recipient, tell them that it is a test, and activate SOS. The application sends real messages and standard carrier charges may apply.

The APK is a standalone release build: no USB connection, Metro server, Expo Go, development computer or Supabase setup is required to run its local SOS features. Internet access is needed for account creation, sign-in and cloud operations.

### 8.2 Development prerequisites

The project was developed on Ubuntu using the Android command-line toolchain and a real USB-connected Android phone. Android Studio was not necessary for this setup, although it can be used to manage the SDK and emulator.

- Git, Node.js (tested with Node 22) and npm.
- JDK 17 (`JAVA_HOME` configured).
- Android SDK command-line tools, platform-tools (`adb`), and the SDK installation location in `ANDROID_HOME`.
- SDK platform Android 37.0, Build Tools 37.0.0 and NDK 27.1.12297006, as used in the tested development environment. The project's installed dependency version catalog and generated Gradle settings are authoritative if these versions change.
- USB debugging enabled on a test phone; authorize the development computer when prompted.
- A Supabase project is optional for purely local use, and required to exercise the cloud features.

### 8.3 Clone, configure and run

```bash
# Clone the source repository and install its locked dependencies.
git clone https://github.com/c-metrik/SafeLink.git
cd SafeLink
npm ci
```

**Use the existing project backend (recommended for reviewers):** the repository's `.env.example` contains the public Supabase URL and publishable client key for the hosted exam backend. Copy it to the local environment file:

```bash
cp .env.example .env
```

No separate Supabase project, database setup or private credentials are required to test the hosted cloud features. Reviewers can register their own account and exercise backup and restoration using their own test data. The standalone release APK already includes the public client configuration.

The `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` values are intentionally public client configuration, embedded in the application bundle. Access to account-owned data depends on Supabase Auth, RLS policies and database permissions. Never include a secret key, service-role key, database password or other privileged credential in either file or the client application. The local `.env` remains excluded from Git.

**Optional independent backend:** create a new Supabase project, execute `supabase/schema.sql` in its SQL Editor (including the RLS policies and backup/restore functions), configure email/password authentication and replace the two values in your local `.env` with the new project's public URL and publishable key. For the exam environment, registration can establish a session immediately when email confirmation is disabled; the app can also display an email-confirmation prompt. Review confirmation settings for a public deployment.

Without cloud configuration, local emergency features remain available.

From the project directory, generate the Android project:

```bash
npx expo prebuild --platform android
```

The native Android project is generated from Expo configuration and local module source. The root `android/` and `ios/` folders and generated build output are excluded from Git; the local Kotlin module and its configuration are source files and are included. Never commit generated Gradle artifacts or signing secrets.

Confirm the phone is connected and create the native development build:

```bash
adb devices
npx expo run:android --device --no-bundler
```

Then use USB port forwarding and start Metro:

```bash
adb reverse tcp:8081 tcp:8081
npx expo start --dev-client --localhost
```

Press `a` in Metro's terminal to open the installed development app on the phone. Normal JavaScript changes can be observed through fast refresh without compiling the native app again. Native module changes and configuration changes require a native rebuild; regenerate native files when necessary (use `--clean` only when intentionally replacing generated native files).

### 8.4 Build a standalone release APK

Prepare the desired environment configuration before building so the optional Supabase settings are embedded correctly. From the project root:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
cd ..
```

The resulting artifact is:

```text
android/app/build/outputs/apk/release/app-release.apk
```

To inspect it with the Android command-line tools:

```bash
"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --verbose \
  android/app/build/outputs/apk/release/app-release.apk

"$ANDROID_HOME/build-tools/37.0.0/aapt" dump permissions \
  android/app/build/outputs/apk/release/app-release.apk
```

For this exam release, the generated Gradle configuration signs the APK with its development/debug signing key. The tested artifact is roughly 82 MB and includes ARM and x86 architectures (32- and 64-bit). This facilitates testing but is not an appropriate final signing or size-optimization strategy for a store release. Use a protected dedicated release signing key and appropriate distribution packaging for production.

## 9. Testing, limitations and future development

### Development verification

The project was developed incrementally over multiple days in December 2026. A separate physical-device proof of concept reduced the risk before integrating the emergency feature into the full application. Functional checks were repeated as the native module, readiness logic, local data, accounts, backup and final interface were integrated.

| Area | Verification performed during development |
| --- | --- |
| Native SMS | Actual send and receipt on the development phone and another number; native transmission feedback and failure path exercised. |
| Device readiness | Airplane-mode changes, permission changes and location-service availability exercised on a real phone. |
| Location | Coordinates, timestamp, updates and age classification observed; mobile-data-off behavior checked. |
| Local data | Create, edit, delete, duplicate rejection, local profile persistence and selection from the native phonebook checked. |
| Optional account | Registration, sign-in, sign-out, automatic session recovery and offline error feedback checked. |
| Cloud backup | Upload, viewing, restoring and missing-backup behavior exercised; account-scoped contact identity issue corrected during testing. |
| SOS interaction | Hold/cancel behavior, vibration, result presentation and reset behavior checked; mixed and uncertain recipient outcomes are represented by deterministic classification rules. |
| Standalone APK | Release build succeeded, APK signature and permissions inspected, installed on a real device and a real SMS sent. Restricted SMS permission behavior was observed and explicitly authorized on the test device. Branded release was rebuilt and retested. |

Testing was conducted on the development device and is not a comprehensive device, carrier or emergency-scenario certification. Partial success and missing-callback outcomes could not all be reliably induced on the live network; their logic is documented with examples above rather than claimed as verified carrier behavior.

### Known limitations

- SOS requires a functioning smartphone, suitable cellular service and an accessible SMS route. No phone-side application can guarantee communication if carrier infrastructure is unavailable.
- A location fix can be delayed, inaccurate or unavailable. Current high-accuracy mode may combine satellite and network sources; exact satellite-only acquisition is not enforced. Retained last-known coordinates may no longer correspond to the sender's current location and are labelled accordingly.
- Direct SMS requires a permitted `SEND_SMS` capability. A manual composer is less convenient and the chosen messaging application controls its transport and group behavior. SafeLink cannot confirm that a manual message was sent.
- Native sent callbacks are not delivery receipts. There is no acknowledgement protocol, emergency dispatch integration or automatic retry.
- Cloud authentication can temporarily appear unavailable when a session needs refreshing without internet access; the local SOS configuration remains usable and a stored session may recover when connectivity returns.
- This is an Android-only exam project. Background location tracking, lock-screen hardware-button activation, public app-store approval and comprehensive low-coverage field tests are outside the current scope.

### Future development

A public release would require broader tests across Android versions, manufacturers, SIM configurations and carriers; controlled testing of delayed, partial and uncertain transmission results; improved location acquisition and clear accuracy indicators; accessibility review; and a production privacy, signing and security review. Google Play restricts SMS permissions; its documented physical-safety/emergency-alert use case is subject to review and approval, not an automatic entitlement. [10]

The original design goal remains to simplify the emergency action, not turn SafeLink into a tracking or messaging platform. Further development should preserve the independently functioning local SOS path.

---

# Part II — Functional Guide

*React Native Exam Project — Functional Guide (provided template)*

## 1. Project Overview

**Application Name:** SafeLink

**Application Category / Topic:** Personal Safety / Emergency Communication / Location Utilities

**Main Purpose (2–4 sentences):** SafeLink helps a user communicate distress to preselected trusted contacts using a simple three-second hold gesture. It sends a compact SMS containing the sender's available location and a map link, or clearly communicates that location is unavailable. The emergency operation is independent of the application's cloud backend and works without mobile internet when ordinary carrier SMS service is available. An optional account allows the owner to back up and restore their locally saved configuration across devices.

## 2. User Access & Permissions

### Guest (Not Authenticated)

- Open the SOS home screen and activate an emergency alert when readiness permits.
- Access Settings, including the Contacts, Profile and Device tabs.
- Create, view, edit and delete up to five local trusted contacts; import phone numbers from the device's phonebook.
- Save the local owner name, inspect device readiness and manage required Android permissions.
- Open the Sign in and Create account screens. Guests cannot view, upload or restore an authenticated account's cloud backup.

### Authenticated User

- Retain all guest emergency and local-configuration functionality.
- Access the cloud backup section within Profile and its protected Cloud Backup screen.
- View and refresh their saved remote profile and contact list.
- Create or update their remote backup by uploading the current local configuration; restore a prior configuration to local storage, and sign out.
- Delete a contact locally and include that deletion in the next explicit cloud backup.

Unlike a conventional authenticated CRUD application, SafeLink does not require the emergency screen or local settings to be behind authentication. Cloud account routes and operations are the protected portion of the application.

## 3. Authentication & Session Handling

### Authentication Flow

1. On startup, the application initializes its local SQLite database. The authentication provider loads any persisted Supabase session when cloud configuration is available.
2. The root navigation determines authentication-dependent cloud routes from the current session. The SOS screen is available regardless of authentication; the Profile screen reflects whether the user is signed in.
3. Sign-in submits validated email and password values to Supabase Auth. Registration creates an account; depending on Supabase configuration, the user is signed in directly or shown an email-confirmation message. When authenticated, the Profile screen exposes the cloud operations.
4. On logout, the account session is cleared and the protected cloud screen and actions become unavailable. Locally stored emergency contacts and the owner profile are not deleted.

### Session Persistence

The Supabase session is stored locally using an Expo SecureStore-backed adapter. The authentication provider restores the persisted session, subscribes to auth state changes and updates the UI accordingly. Session refresh is coordinated with application lifecycle. An expired session may need internet access to refresh; offline refresh errors do not prevent using the local SOS functionality. The application does not store raw user passwords.

## 4. Navigation Structure

### Root Navigation Logic

The root native stack starts at SOS and allows users to access Settings. Authentication-specific routes include Sign in and Create account; the protected cloud backup route is available only under authenticated navigation state. Checking a local session is a UI gate, while Supabase authorization independently enforces access to remote data.

### Main Navigation

There are two composed navigator types: a native stack and a nested bottom-tab navigator. Settings has three main tabs: **Contacts**, **Profile** and **Device**.

### Nested Navigation

```text
Root native stack
├── SOS                         Initial screen, all users
├── Settings (bottom tabs)
│   ├── Contacts                Local list, all users
│   ├── Profile                 Owner and optional account controls
│   └── Device                  Device and permission readiness
├── Contact detail / edit       Selected contact, parameterized
├── Sign in                     Account authentication
├── Create account              Account registration
└── Cloud backup                Authenticated only
```

The diagram presents the user-visible screen structure; add-contact and phone-number-selection interfaces are part of the contact workflow. Dynamic screens include Contacts (local data), Contact detail/edit (selected record), Profile (owner data and session), Device (live capabilities), Cloud backup (remote account data) and SOS (derived readiness and transmission state). Reusing the contact detail screen for multiple contacts is one parameterized screen, not five separate screens.

## 5. List → Details Flow

### List / Overview Screen

The Contacts screen retrieves the locally stored trusted contacts, displays each person's name and phone number, and shows the occupied slots out of the maximum of five. The user can add a contact manually, select one from the device phonebook, edit a record or confirm its deletion. The Cloud Backup screen provides a separate server-backed overview, with pull-to-refresh for remote data.

### Details Screen

Selecting the edit/details action on a contact opens the reusable contact detail screen. The selected contact's ID is passed as a route parameter, so the destination can retrieve and edit the correct local record rather than displaying hardcoded data. The contact-selection workflow also carries the selected phonebook contact information into the form. After saving, returning to the list shows the updated result.

## 6. Data Source & Backend

**Backend Type:** Real backend — Supabase (Firebase-equivalent backend-as-a-service):

- Supabase Auth for email/password accounts and sessions.
- Hosted PostgreSQL for remote owner profiles and contact backups.
- Supabase JavaScript client for real authenticated network requests to the Data API and PostgreSQL backup/restore functions.
- Row Level Security, owner-based constraints and permissions for remote data access.

The application also uses **local SQLite** as the primary storage for the emergency configuration. Both sources contain actual user-provided data. Neither the local contact list nor the remote backup uses hardcoded JSON fixtures.

## 7. Data Operations (CRUD)

| Operation | Local configuration | Remote backup (authenticated) |
| --- | --- | --- |
| Read (GET equivalent) | Retrieve the SQLite contact list, selected record and owner profile. | Request a real server snapshot, display it on Cloud Backup, and pull down to refresh it. Restore may also retrieve the snapshot into SQLite. |
| Create (POST equivalent) | Add and persist a new contact; save the owner profile. | Back up the local configuration for the first time, creating the account's profile and contact rows. |
| Update (PUT/PATCH equivalent) | Open an existing contact by ID, edit its fields and save; update the owner name. | Explicitly back up again after local editing. The server upserts the profile and replaces the account's contact set with the new snapshot. |
| Delete (DELETE equivalent) | Confirm removal of a selected contact, then delete it from SQLite and refresh the list. | A subsequent backup removes contacts that are no longer in the local snapshot; the remote replacement deletes the prior contact set and inserts the current one. |

Remote mutations are implemented as database transactions invoked through the Supabase SDK/RPC API, **not** as individually exposed REST `PATCH` or `DELETE` calls from each contact row. This is intentionally a batch backup model: the normal emergency list remains local, and the cloud snapshot only changes when the user explicitly uploads it. Loading, saving, refresh, empty and error states are shown in the relevant screens. The UI reloads its records after successful local changes, and refreshes the cloud view from the server on request.

## 8. Forms & Validation

### Forms Used

Authentication forms are implemented with React Hook Form. Profile and contact forms use reusable validation functions and controlled inputs. Native phonebook selection and the custom phone-number selector support contact creation without manual retyping.

## 9. List all forms in the application

- **Sign in:** email and password.
- **Create account:** email, password and password confirmation.
- **Owner profile:** sender's name.
- **Add trusted contact:** contact name and international phone number (manual entry or imported from the phonebook).
- **Edit trusted contact:** the saved name and phone number of the selected record.
- **Phone-number selection:** selection of one distinct number for a contact with multiple numbers.

### Validation Rules

| Field | Rules |
| --- | --- |
| Email | Required; valid email format. |
| Account password | Required; registration strength/length requirements are validated and displayed in the password-requirements component. |
| Password confirmation | Required; must match the registration password. |
| Owner name | Bounded to 2–30 characters; trimmed; restricted to the supported simple Latin-name format (letters, spaces, apostrophes and hyphens) for the compact SMS message. |
| Contact name | Required, trimmed and bounded in length (2–50 characters). |
| Contact phone | Required; valid normalized international number (leading `+`, nonzero country-code digit and 7–15 digits in total); duplicate numbers are rejected. |

Owner name and telephone number are examples of fields with multiple validation rules. Server-side constraints also validate cloud records. The contact limit is enforced in addition to the individual field rules.

**Additional input controls:** the device's native contact picker and custom single-choice phone-number selection control; password visibility toggles and the deliberate press-and-hold SOS control are further mobile-specific interactions. Form layouts use keyboard avoidance, scrollable content where needed, configured safe-area insets and a consistent status-bar style.

## 10. Native Device Features

### Used Native Feature(s)

- **Location / Maps:** foreground high-accuracy location updates through Expo Location. A recipient can use the transmitted position or open the map link using their usual map application or browser.
- **Telephony (custom native feature):** carrier SMS submission, service readiness and airplane-mode checks through the local Kotlin Expo module.
- **Phonebook:** user-selected contact import through Expo Contacts.
- **Vibration:** physical feedback acknowledging automatic SOS submission.

### Usage Description

The SOS and Device screens display live device readiness; the SOS activation uses the most recently accepted permitted location to construct a meaningful emergency message. The Kotlin module sends that message independently to configured recipients and reports native results to the JavaScript state machine. Contact import simplifies the initial preparation. These are actual hardware/platform operations rather than simulated UI features.

## 11. Typical User Flow

1. Install SafeLink, open the settings and enter an owner name and one or more trusted contacts (up to five), either manually or from the phonebook.
2. Use the Device tab to review SMS and location permissions and capability status. Optionally create an account, sign in, and back up the completed configuration to the cloud.
3. Return to the SOS screen. SafeLink prepares readiness and location in the foreground. In a situation where assistance is needed, hold the available SOS button continuously for three seconds.
4. SafeLink formats and submits the alert; the user sees the reported transmission result. The recipient can read the message and use the included coordinates or map link. When the user is ready, Reset SOS returns the application to its current readiness state. On another device, the user may sign in and explicitly restore a saved backup before using it.

## 12. Error & Edge Case Handling

### Authentication errors

Missing/invalid inputs are validated before submission. Login, registration and account errors are presented as readable messages; the app displays an email-confirmation prompt when a new account needs confirmation. Cloud-only routes and operations are unavailable when there is no authenticated session.

### Network or data errors

Cloud operations display progress feedback and readable errors rather than raw database/network responses or a false success. Missing connectivity does not invalidate local configuration. Database constraints reject invalid remote input; transactional backup and local restore reduce partial-configuration failures. Application initialization displays a loading or initialization-error state.

### Empty or missing data states

An empty trusted-contact list is displayed explicitly and prevents SOS activation until a recipient is configured. A missing cloud snapshot has its own empty state, rather than silently replacing local data. Missing location is represented honestly; the user can still attempt a location-free SOS if the remaining readiness conditions allow it.

### Additional native-device edge cases

- Permission denied or revoked: show the affected readiness capability and available resolution; do not silently bypass permission checks.
- Airplane mode or known unavailable service: block activation until the capability is restored.
- Direct SMS not permitted: offer the manual composer if available and report the outcome as unconfirmed.
- Release before the hold completes or leave the active screen during pending activation: cancel instead of transmitting accidentally.
- Older location: disclose the age of the retained fix; missing valid location: send no fabricated coordinates.
- Partial failure or callback timeout: present partial/unconfirmed status without treating the whole operation as successful.
- Repeated input during an active operation: prevent overlapping activation; retain terminal feedback until manually reset.

---

# Part III — Notes for reviewers

## Exam requirements mapping

| Exam module | Implementation / where to evaluate |
| --- | --- |
| Navigation and structure (20 pts) | Root native stack + nested bottom tabs; eight principal user-visible screens; dynamic local/remote/readiness screens; contact list → parameterized detail/edit. |
| Authentication and session management (15 pts) | Real Supabase registration, login and logout, SecureStore persistence, conditional Cloud Backup route and backend ownership checks. Guest SOS/settings are intentionally accessible (see deviation below). |
| Data handling and CRUD (25 pts) | Local SQLite contact/profile CRUD, real remote backup read and transactional create/update/delete semantics, server-backed pull-to-refresh, meaningful loading/error states. |
| Forms, validation and input (20 pts) | React Hook Form, custom rules across multiple distinct fields, native phonebook picker and single-choice number selector, keyboard avoidance and safe-area/status-bar configuration. |
| Native functionalities (20 pts) | Meaningful location acquisition, custom Kotlin SMS module, Android cellular readiness checks, contact integration and vibration. |
| Submission artifacts | Public repository, incremental commits, install/run/build instructions, standalone APK release link and this embedded Functional Guide. |

### Deliberate architectural deviations

The exam specification describes an application in which an unauthenticated user sees only authentication screens. SafeLink intentionally does not enforce that model for the entire application: preventing emergency access because a session expired or a backend is unreachable would undermine the main design goal. Authentication instead protects the optional account backup functionality. This may affect the grading of protected routes.

Likewise, individual contact mutations are local; remote mutations use an authenticated transaction to replace a complete saved configuration. This implements real data persistence and CRUD semantics through Supabase, although the examiner may distinguish that design from separate network `POST`, `PUT/PATCH` and `DELETE` endpoints. The phonebook picker and custom number selector provide non-text input interaction; their classification against the exact exam input-control rubric is subject to reviewer interpretation.

SafeLink was intentionally chosen as a practical, native-integrated MVP rather than a catalogue-style exercise. The project is submitted for assessment on its implemented functionality and code quality, not on the seriousness of its proposed use cases.

### Suggested review sequence

1. Install the release APK and verify startup without a development server. Use consenting test recipients only; SOS sends real SMS messages.
2. Configure a local profile and contact list, exercise edit/delete and phonebook import, and review the Device readiness screen.
3. Register or sign in, back up the local configuration, inspect the remote backup and pull to refresh. Modify local data, back up again and verify the resulting snapshot. Restore a saved configuration and examine sign-out and session persistence.
4. With a compatible SMS-capable phone, grant the relevant permissions and inspect the SOS readiness states. Test an early release, a deliberate three-second hold and manual reset after the result. Disable mobile data while retaining carrier service to demonstrate the separation between emergency and cloud paths.

### Development and learning

The initial problem, user experience, architectural tradeoffs and iterative decisions were developed for this project. Implementation was AI-assisted and developed step by step, with source review, physical-device testing, troubleshooting and incremental commits. The development process included topics beyond the basic React Native lectures: Android command-line tooling, Gradle, Kotlin native-module integration, broadcast-based asynchronous results, lifecycle-aware state, SQLite, server-side transactions, permissions and standalone APK builds.

---

## Technical references

These sources support the platform and communications decisions above; they do not establish that SafeLink is certified for emergency use.

1. [Firebase — FCM architectural overview](https://firebase.google.com/docs/cloud-messaging/fcm-architecture)
2. [Android Developers — `SmsManager` API reference](https://developer.android.com/reference/android/telephony/SmsManager)
3. [GSMA — Vision 2030: Low-Band Spectrum for 5G](https://www.gsma.com/connectivity-for-good/spectrum/gsma_resources/5g-low-band-spectrum/)
4. [GPS.gov — GPS accuracy and obstructions](https://www.gps.gov/gps-accuracy)
5. [Expo — Location API](https://docs.expo.dev/versions/latest/sdk/location/)
6. [Expo — Introduction to development builds](https://docs.expo.dev/develop/development-builds/introduction/)
7. [Expo — SMS API](https://docs.expo.dev/versions/latest/sdk/sms/)
8. [Supabase — API keys and authorization](https://supabase.com/docs/guides/getting-started/api-keys)
9. [Android Help — Learn about restricted settings](https://support.google.com/android/answer/12623953)
10. [Google Play Console Help — Use of SMS or Call Log permission groups](https://support.google.com/googleplay/android-developer/answer/10208820)
11. [European Commission — 112, the EU emergency phone number](https://digital-strategy.ec.europa.eu/en/policies/112)

[1]: https://firebase.google.com/docs/cloud-messaging/fcm-architecture
[2]: https://developer.android.com/reference/android/telephony/SmsManager
[3]: https://www.gsma.com/connectivity-for-good/spectrum/gsma_resources/5g-low-band-spectrum/
[4]: https://www.gps.gov/gps-accuracy
[5]: https://docs.expo.dev/versions/latest/sdk/location/
[6]: https://docs.expo.dev/develop/development-builds/introduction/
[7]: https://docs.expo.dev/versions/latest/sdk/sms/
[8]: https://supabase.com/docs/guides/getting-started/api-keys
[9]: https://support.google.com/android/answer/12623953
[10]: https://support.google.com/googleplay/android-developer/answer/10208820
[11]: https://digital-strategy.ec.europa.eu/en/policies/112
