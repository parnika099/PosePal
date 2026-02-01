# Posepal

**Detailed code flow, directory reference, and command explanations:** [PROJECT_GUIDE.md](./PROJECT_GUIDE.md)

Posepal is a **web-first yoga practice app** that runs pose detection **entirely in the browser (or WebView)**. It uses the device camera and TensorFlow.js (MoveNet) to estimate your body position, draws a skeleton overlay, and applies **simple alignment checks** that depend on which pose you selected.

The same UI is packaged as an **Android APK** with [Capacitor](https://capacitorjs.com/), which embeds the built site in a native shell. Camera access on Android requires the `CAMERA` permission in `AndroidManifest.xml` (already configured in this project).

---

## What’s in the app

### Practice (home)

- **Live camera** with optional on/off toggle.
- **Pose detection** via `@tensorflow-models/pose-detection` (MoveNet single-pose lightning). The model loads after the camera stream starts.
- **Skeleton overlay** on a canvas over the video; color indicates whether the current **heuristic** validation passes (green-ish) or flags issues (red) with short text on the canvas.
- **Pose library**: tabs for multiple poses. Choosing a pose updates:
  - Step-by-step instructions and alignment notes
  - The **active validation rules** used on the overlay (rules are approximate—not a substitute for a qualified teacher).

Pose definitions and image paths live in `src/data/poses.ts`. Reference images are under `public/lovable-uploads/`.

### Login and profile

- **Login** (`/login`): demo-style sign-in. Any non-empty email and password works. The “account” is stored **only in this browser/device** using `localStorage` (no server).
- **Profile** (`/profile`): view email, member-since date, edit display name, see the list of poses. **Log out** clears local storage.
- **`/`** and **`/profile`** are **protected**: if you’re not signed in, you’re redirected to `/login`.

### Android APK behavior

- The web app is built to `dist/`, copied into the Android project with `npx cap sync`, and loaded in a WebView.
- Capacitor’s `BridgeWebChromeClient` bridges `getUserMedia` to the Android runtime permission flow; the app must declare `android.permission.CAMERA` (see `android/app/src/main/AndroidManifest.xml`).

---

## Tech stack (this repository)

| Layer | Technology |
|--------|------------|
| UI | React 18, TypeScript, Vite5 |
| Styling / components | Tailwind CSS, shadcn/ui (Radix) |
| Routing | React Router v6 |
| Pose estimation | TensorFlow.js, `@tensorflow-models/pose-detection` (MoveNet) |
| Native Android wrapper | Capacitor 8 (`@capacitor/core`, `@capacitor/android`) |

There is **no** backend, FastAPI, Firebase, or React Native in this repo—the previous README described a different architecture.

---

## Repository layout (high level)

| Path | Role |
|------|------|
| `src/pages/Index.tsx` | Main practice screen; pose tab state |
| `src/pages/Login.tsx`, `src/pages/Profile.tsx` | Auth UI |
| `src/components/CameraView.tsx` | Camera, model load, detection loop, canvas drawing |
| `src/components/PoseGuide.tsx` | Pose tabs + instructions |
| `src/data/poses.ts` | Pose metadata and image URLs |
| `src/lib/poseValidation.ts` | Per-pose heuristic checks used by the canvas |
| `src/contexts/AuthContext.tsx` | Local demo auth + `localStorage` |
| `capacitor.config.ts` | Capacitor app id, `webDir: dist` |
| `android/` | Gradle Android project (generated/maintained by Capacitor) |

---

## Development setup

**Requirements:** Node.js (LTS recommended) and npm.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run the dev server**

   ```bash
   npm run dev
   ```

   Vite defaults to port **8080** (see `vite.config.ts`). Open the URL shown in the terminal (e.g. `http://localhost:8080`).

3. **Other useful commands**

   ```bash
   npm run build      # production build → dist/
   npm run preview    # serve dist/ locally
   npm run lint       # ESLint
   ```

For camera and pose detection, use **HTTPS or localhost** in the browser; mobile browsers and the APK WebView handle permissions in their own ways.

---

## Building the Android APK

**Requirements:**

- Same Node/npm setup as above.
- **JDK 21** (Capacitor 8 / Android Gradle plugin expect a modern Java; OpenJDK 21 works well).
- **Android SDK** (e.g. via Android Studio). `ANDROID_HOME` is usually set automatically when the SDK is installed.

### One-shot flow (debug APK)

From the **project root**:

1. Build the web app and copy assets into `android/`:

   ```bash
   npm run build
   npx cap sync android
   ```

   Or use the npm script that does both build + sync for all platforms:

   ```bash
   npm run cap:sync
   ```

 (`cap:sync` runs `npm run build && npx cap sync`.)

2. Compile the debug APK with Gradle (Java 21 on PATH or `JAVA_HOME`):

   ```bash
   export JAVA_HOME="/path/to/jdk-21"   # example: Homebrew openjdk@21 on Apple Silicon
   cd android
   ./gradlew assembleDebug
   ```

3. **Output APK**

   ```
   android/app/build/outputs/apk/debug/app-debug.apk
   ```

   You can copy or rename this file (for example `posepal-final.apk` in the repo root) for sideloading. Debug builds use the default debug keystore—fine for testing, not for Play Store release.

### Optional: open in Android Studio

```bash
npm run cap:open:android
```

---

## Configuration notes

- **`vite.config.ts`** sets `base: './'` so asset paths work when the app is loaded from the Capacitor WebView (`file`/app asset scheme).
- **Pose images**: paths in `src/data/poses.ts` are rooted at `/lovable-uploads/...` and must exist under `public/lovable-uploads/` so they are copied into `dist/` on build.

---

## License / attribution

Project structure and tooling may include third-party licenses (TensorFlow, Capacitor, shadcn/ui, etc.). Refer to `package.json` and vendor docs for details.
