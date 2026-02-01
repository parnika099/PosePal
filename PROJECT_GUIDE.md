# Posepal — Project guide (code flow, structure, and commands)

This document is the **single detailed reference** for how the application is structured, how control and data flow through the code at runtime, and what every **development-related command** does. For a shorter overview, see [README.md](./README.md).

---

## 1. What this application is

Posepal is a **client-only** React application:

- **In the browser or in a Capacitor WebView (APK)** it uses the **device camera** (`getUserMedia`) and **TensorFlow.js** with the **MoveNet** single-person pose model (`@tensorflow-models/pose-detection`) to estimate body keypoints in real time.
- It **draws** the skeleton on a **canvas** layered over the video.
- It runs **heuristic checks** (in `src/lib/poseValidation.ts`) that depend on the **currently selected pose** from `src/data/poses.ts`. These are approximate rules, not clinical biomechanics.
- **Authentication** is a **demo**: credentials are not verified against a server. A user object is stored in **`localStorage`** under the key `posepal_user_v1`.
- There is **no backend** in this repository: no API routes, no database service, no Firebase/FastAPI layer.

---

## 2. End-to-end bootstrap (first paint to interactive)

### 2.1 HTML entry

1. The browser (or WebView) loads **`index.html`**.
2. `index.html` defines `<div id="root"></div>` and loads:
   - **`/src/main.tsx`** as the application entry (Vite resolves this in dev; in production it becomes bundled JS under `dist/assets/`).
   - An external script from `https://cdn.gpteng.co/gptengineer.js` (Lovable tooling); it is unrelated to pose logic.

### 2.2 JavaScript entry (`src/main.tsx`)

1. **`createRoot(document.getElementById("root")!)`** mounts the React tree.
2. It renders **`<App />`** from `src/App.tsx` and imports **global styles** from `src/index.css`.

### 2.3 App shell (`src/App.tsx`)

The component tree is wrapped in this **outer-to-inner** order:

| Wrapper | Role |
|--------|------|
| `QueryClientProvider` | Provides a TanStack React Query client. The app’s feature code does not heavily depend on queries yet, but the provider is ready for server state. |
| `AuthProvider` | Loads/saves the user from `localStorage`, exposes `login`, `logout`, `updateProfile`, `user`, `isReady`. |
| `TooltipProvider` | Radix/shadcn tooltip context for UI components. |
| `Toaster` + `Sonner` | Two toast systems (shadcn toasts and Sonner); both can be used from components. |
| `BrowserRouter` | Client-side routing (HTML5 history). |

**Routes** inside `Routes`:

| Path | Component | Guard |
|------|-----------|--------|
| `/login` | `Login` | None |
| `/` | `Index` | `ProtectedRoute` |
| `/profile` | `Profile` | `ProtectedRoute` |
| `*` | `NotFound` | None |

### 2.4 Auth gate (`src/components/ProtectedRoute.tsx`)

1. Until **`AuthContext.isReady`** is true, it shows a minimal “Loading…” screen (avoids flashing the wrong page before `localStorage` is read).
2. If **`user` is null**, it **redirects** to **`/login`** with React Router’s `<Navigate>`, preserving intended destination via `location.state` where applicable.
3. If **`user` exists**, it renders **`children`** (the protected page).

### 2.5 Login flow (`src/pages/Login.tsx`)

1. If `isReady && user`, **redirect to `/`** (already signed in).
2. Form collects email, optional display name, password.
3. On submit, **`login(email, password, displayName?)`** is called:
   - Trims email, derives display name from input or email local-part.
   - Writes **`User`** JSON to `localStorage` (`posepal_user_v1`).
   - Updates React state in `AuthProvider`.
4. **`navigate(from, { replace: true })`** sends the user to the route they tried to open (default `/`).

### 2.6 Practice flow (`src/pages/Index.tsx`)

1. **`useAuth()`** reads `user` for the greeting.
2. **Local state** `poseId` (type `PoseId`) defaults to **`DEFAULT_POSE_ID`** from `src/data/poses.ts` (tree pose).
3. Renders **`AppHeader`**, then **`CameraView`** with **`selectedPoseId={poseId}`**, then **`PoseGuide`** with **`selectedPoseId`** and **`onPoseChange={setPoseId}`**.

**Data flow for pose selection:**

- User clicks a tab in **`PoseGuide`** → **`onPoseChange`** updates **`poseId`** in `Index`.
- **`CameraView`** receives new **`selectedPoseId`**; a **`useEffect`** copies it into **`selectedPoseIdRef`** so the **animation frame loop** always reads the latest id without restarting the detector.

### 2.7 Camera and pose estimation (`src/components/CameraView.tsx`)

**Initialization (on mount):**

1. **`useEffect`** runs **`initializeCamera()`** once (empty dependency array).
2. **`getUserMedia({ video: { facingMode: 'user' } })`** requests the front camera.
3. On success: attaches **`MediaStream`** to **`videoRef`**, sets permission flags, calls **`initializePoseDetection()`**.
4. **`tf.ready()`** ensures TensorFlow.js is initialized.
5. **`poseDetection.createDetector(MoveNet, SINGLEPOSE_LIGHTNING)`** loads the lightweight model.
6. **`setIsLoading(false)`** and **`startPoseDetection(detector)`** begin the loop.

**Per-frame loop (`startPoseDetection`):**

1. **`detectPose`** is defined as an async function that:
   - If video is ready (`readyState === 4`) and canvas context exists:
     - **`detector.estimatePoses(video)`** returns keypoints in **image pixel space** (origin top-left, y increases downward).
     - Clears canvas, draws the **current video frame** scaled/centered to the fixed canvas size (640×480 internal resolution).
     - If a pose exists, **scales keypoints** to match the drawn image region (`scalePoseToCanvas`).
     - **`drawPose(ctx, scaledPose)`** draws edges and points, and runs **`validatePoseForId(pose, selectedPoseIdRef.current)`** to pick colors and overlay text for issues.
   - Schedules **`requestAnimationFrame(() => detectPose())`** so the loop continues indefinitely.

**Important implementation details:**

- **Stopping the camera:** `toggleCamera` stops tracks and clears `srcObject`; turning it on calls **`initializeCamera()`** again (which reloads the model path as implemented today).
- **Refs:** `selectedPoseIdRef` keeps the rAF loop aligned with the latest tab selection without recreating the detector each time.

### 2.8 Validation layer (`src/lib/poseValidation.ts`)

- **`validatePoseForId(pose, id)`** dispatches to pose-specific functions (tree, mountain, warrior II, downward dog, goddess, chair).
- Each helper uses MoveNet keypoint names (`left_hip`, `right_knee`, etc.) and **pixel-distance / y-difference thresholds**. These are tuned for demo feedback, not universal accuracy.
- **Return shape:** `{ valid: boolean; issues: string[] }` — issues are drawn on the canvas when `valid` is false.

### 2.9 Pose content UI (`src/components/PoseGuide.tsx`)

- Uses **Radix Tabs** (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`) bound to **`selectedPoseId`**.
- Content for each pose comes from **`POSES`** in `src/data/poses.ts`: name, Sanskrit name, `imageSrc`, steps, alignment bullets, `shortHint`.
- Images are normal **`<img src={...}>`** URLs under **`/lovable-uploads/...`** (files live in **`public/lovable-uploads/`** and are copied to **`dist/lovable-uploads/`** at build time).

### 2.10 Profile (`src/pages/Profile.tsx`)

- Requires **`user`** from context (page is only reachable behind **`ProtectedRoute`**).
- **`updateProfile`** updates display name in state and **`localStorage`**.
- Lists pose catalog from **`POSES`** for reference.

### 2.11 Header (`src/components/AppHeader.tsx`)

- Shown on practice and profile; **hidden** if `user` is null (those routes are protected anyway).
- Links to **`/`** and **`/profile`**, **logout** calls **`AuthContext.logout`**.

---

## 3. Visual flow (high level)

```mermaid
flowchart TD
  A[index.html] --> B[main.tsx]
  B --> C[App.tsx]
  C --> D{Route}
  D -->|/login| E[Login]
  D -->|/ or /profile| F[ProtectedRoute]
  F -->|no user| G[/login redirect]
  F -->|user| H[Index or Profile]
  H --> I[PoseGuide]
  H --> J[CameraView]
  J --> K[getUserMedia]
  J --> L[MoveNet estimatePoses]
  L --> M[poseValidation]
  M --> N[Canvas draw]
  E --> O[AuthContext login]
  O --> P[localStorage]
  F --> P
```

---

## 4. Directory and file reference

### 4.1 Root (project configuration)

| Path | Purpose |
|------|---------|
| `package.json` | Dependencies and **npm scripts** (see section 6). |
| `vite.config.ts` | Vite config: **`base: './'`** (required for Capacitor asset URLs), React SWC plugin, **`@` → `./src`** alias, dev server **host `::`**, **port 8080**, `lovable-tagger` in development. |
| `tsconfig.json` / `tsconfig.app.json` | TypeScript project references and **`@/*`** path alias. |
| `tailwind.config.ts` | Tailwind theme and content globs. |
| `postcss.config.js` | PostCSS pipeline for Tailwind. |
| `eslint.config.js` | ESLint flat config. |
| `components.json` | shadcn/ui generator metadata. |
| `capacitor.config.ts` | **`appId`**, **`appName`**, **`webDir: 'dist'`** — Capacitor copies this build output into the native project. |
| `index.html` | SPA shell and script entry. |

### 4.2 `public/`

Static files copied verbatim into **`dist/`** by Vite. Includes **`lovable-uploads/*.png`**, **`favicon.ico`**, **`og-image.png`**, **`placeholder.svg`**.

### 4.3 `src/` — application source

| Path | Purpose |
|------|---------|
| `main.tsx` | React DOM mount. |
| `App.tsx` | Providers and route table. |
| `index.css` | Global CSS (Tailwind layers and app-wide styles). |
| `pages/Index.tsx` | Practice home; owns **`poseId`** state. |
| `pages/Login.tsx` | Sign-in form; navigates after login. |
| `pages/Profile.tsx` | Profile editing and pose list. |
| `pages/NotFound.tsx` | 404 page. |
| `components/CameraView.tsx` | Camera, TF.js, canvas, validation display. |
| `components/PoseGuide.tsx` | Pose tabs and instructional content. |
| `components/AppHeader.tsx` | Top navigation. |
| `components/ProtectedRoute.tsx` | Auth redirect wrapper. |
| `components/ui/*` | shadcn/Radix primitives (buttons, tabs, cards, etc.). |
| `contexts/AuthContext.tsx` | Local auth state + persistence. |
| `data/poses.ts` | **`PoseId`**, **`PoseDefinition[]`**, **`getPoseById`**, **`DEFAULT_POSE_ID`**. |
| `lib/poseValidation.ts` | **`validatePoseForId`** and pose-specific rules. |
| `lib/utils.ts` | `cn()` className helper (clsx + tailwind-merge). |
| `hooks/use-mobile.tsx`, `hooks/use-toast.ts` | Shared hooks for UI. |

### 4.4 `android/`

Capacitor-generated **Gradle** Android project. Notable:

- **`app/src/main/AndroidManifest.xml`** — must declare **`CAMERA`** for WebView `getUserMedia` to participate in the normal Android permission flow.
- **`app/src/main/assets/public/`** — populated by **`npx cap sync`** from **`dist/`** (often gitignored).
- **`./gradlew assembleDebug`** produces **`app/build/outputs/apk/debug/app-debug.apk`**.

---

## 5. Build and runtime: web vs APK

### 5.1 Web (`npm run dev` / `npm run build`)

1. Vite bundles **`src/main.tsx`** and dependencies into **`dist/`**.
2. **`public/`** files are copied to **`dist/`** root.
3. **`base: './'`** makes asset URLs in `index.html` **relative** (`./assets/...`), which matters when the app is not served from `/`.

### 5.2 Capacitor sync

1. **`npx cap sync`** (or platform-specific **`npx cap sync android`**) copies **`dist/`** into the native project’s asset directory and updates native config/plugin metadata.
2. The Android app loads the bundled **`index.html`** from app assets through Capacitor’s local WebView server.

### 5.3 Why JDK 21 for Android builds

Capacitor **8.x** and recent Android Gradle Plugin versions compile native helper code with **Java 21** language level. Use **OpenJDK 21** and set **`JAVA_HOME`** if your default `java` is older.

---

## 6. All npm scripts (commands and explanations)

These are defined in **`package.json`** under **`"scripts"`**.

| Command | What it runs | Explanation |
|---------|----------------|-------------|
| **`npm run dev`** | `vite` | Starts the **Vite development server** with HMR. Default in this repo: listens on **port 8080**, all interfaces (`host: "::"`). Use this for day-to-day UI and camera testing on desktop (HTTPS may be required for camera on some networks; `localhost` is usually allowed). |
| **`npm run build`** | `vite build` | **Production build**: type-checks/bundles the app into **`dist/`**. Minifies JS/CSS, fingerprints asset filenames, copies **`public/`** into **`dist/`**. Required before **`npx cap sync`** so the APK contains the latest web assets. |
| **`npm run build:dev`** | `vite build --mode development` | Same as **`build`**, but Vite **`mode`** is **`development`**. Affects `import.meta.env.MODE` and which **`defineConfig`** branches run (e.g. **`lovable-tagger`** only attaches when `mode === 'development'` in **`vite.config.ts`**). Output is still optimized unless you change config per mode. |
| **`npm run preview`** | `vite preview` | Serves the **already-built** **`dist/`** locally. Use this to verify production output before packaging or to debug **`base: './'`** path issues. |
| **`npm run lint`** | `eslint .` | Runs **ESLint** across the project using **`eslint.config.js`**. Catches common React/TS issues and style rules. |
| **`npm run cap:sync`** | `npm run build && npx cap sync` | **Builds the web app**, then runs **`cap sync`** for **all** configured native platforms. Ensures **`dist/`** is fresh before copying into **`android/`** (and iOS if present). |
| **`npm run cap:open:android`** | `npx cap open android` | Opens the **`android/`** folder in **Android Studio** (if installed) for debugging, SDK setup, or running on a device/emulator. |

### 6.1 Commands that are not npm scripts but are used constantly

| Command | Explanation |
|---------|-------------|
| **`npm install`** | Installs **`dependencies`** and **`devDependencies`** from **`package-lock.json`**. Run after clone or when **`package.json`** changes. |
| **`npx cap sync android`** | Copies **`dist/`** into the Android project and updates Capacitor plugins. Use after **`npm run build`** if you do not use **`npm run cap:sync`**. |
| **`cd android && ./gradlew assembleDebug`** | Produces a **debug APK** (default debug signing). Output: **`android/app/build/outputs/apk/debug/app-debug.apk`**. Requires **Android SDK** and **JDK 21** in practice. |
| **`export JAVA_HOME=...`** (example: Homebrew OpenJDK 21) | Ensures Gradle uses a **Java 21** runtime so **`assembleDebug`** does not fail with “invalid source release: 21”. |

---

## 7. Typical developer workflows

### 7.1 First-time setup

```bash
npm install
npm run dev
```

Open the printed local URL, sign in on **`/login`**, exercise **`/`** and **`/profile`**.

### 7.2 Verify production bundle locally

```bash
npm run build
npm run preview
```

### 7.3 Build an APK after code changes

```bash
npm run cap:sync
cd android
export JAVA_HOME="/path/to/jdk-21"
./gradlew assembleDebug
```

Install **`app-debug.apk`** on a device or emulator.

### 7.4 Quality gate before commit

```bash
npm run lint
npm run build
```

---

## 8. Dependencies (roles, concise)

| Package | Role in this app |
|---------|-------------------|
| `react`, `react-dom` | UI framework. |
| `react-router-dom` | Client routes (`BrowserRouter`, `Routes`, `Navigate`, `Link`). |
| `@tensorflow/tfjs` | TensorFlow.js runtime (WebGL/CPU backends). |
| `@tensorflow-models/pose-detection` | MoveNet (and API for other models). |
| `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` | Native shell and sync tooling for Android. |
| `@tanstack/react-query` | Query client (infrastructure; not central to current features). |
| `tailwindcss`, `class-variance-authority`, `tailwind-merge`, `clsx` | Styling utilities. |
| Radix UI packages under `@radix-ui/*` | Accessible primitives used by shadcn **`components/ui`**. |
| `lucide-react` | Icons. |
| `zod`, `react-hook-form`, `@hookform/resolvers` | Available for forms; login uses controlled inputs + context. |
| `vite`, `@vitejs/plugin-react-swc` | Build tool and fast React refresh. |
| `typescript`, `eslint`, `typescript-eslint` | Types and linting. |

`@mediapipe/pose` is listed in **`package.json`** but the **implemented** pose pipeline uses **MoveNet via `@tensorflow-models/pose-detection`**, not MediaPipe in application code.

---

## 9. Security and privacy notes (for documentation accuracy)

- **No server verification** of passwords; **`login`** is suitable only for demos or prototypes.
- **User profile** lives in **`localStorage`**; clearing site data removes the session.
- **Camera** video is processed locally for pose estimation; no upload path is implemented in this repo.

---

## 10. Related files

- **[README.md](./README.md)** — shorter product overview and quick start.
- **`android/app/src/main/AndroidManifest.xml`** — Android permissions (including **`CAMERA`**).

---

*Generated to match the repository layout and scripts as of this guide’s authoring; if you add routes, scripts, or native modules, update this document in the same sections.*
