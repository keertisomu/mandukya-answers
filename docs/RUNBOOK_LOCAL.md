# Run Turiya on your computer

How to launch the Turiya app on your own computer, on an Android emulator, an Android phone or an
iPhone, and try its features.

> **Where the code is.** Setup and foundations (tasks T001–T021) are on the branch
> **`impl/setup-foundations`** and not yet merged into `main`. Until they are, run these steps on that
> branch (see step 2). At this stage the app opens to an empty Learn tab; lessons and the other
> features arrive as later tasks are built. Until reviewed lessons arrive, lessons are **drafts**
> marked "DRAFT — not reviewed".

---

## 1. What you need

| Tool | Why | Get it |
|---|---|---|
| **Git** | To download the code | git-scm.com |
| **Node.js 24 LTS** | Runs the app's tools | nodejs.org |
| **pnpm** | Installs the app's packages | Comes with Node: run `corepack enable` |
| **Android Studio** | Gives you an Android emulator (Windows, Mac or Linux) | developer.android.com/studio |
| **Xcode 26** *(Mac only, optional)* | Gives you an iPhone simulator | Mac App Store |

Check them in a terminal (PowerShell on Windows):

```powershell
git --version
node --version     # should start with v24
corepack enable
pnpm --version
```

**On Windows, run once** to avoid two common errors:

```powershell
git config --global core.longpaths true                 # long file paths
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned     # lets pnpm run
```

---

## 2. Get the code

First time:

```powershell
git clone https://github.com/keertisomu/mandukya-answers.git
cd mandukya-answers
```

Already have it? Update it:

```powershell
cd mandukya-answers
git checkout main
git pull
```

**Until the app is merged into `main`**, switch to the branch that has it:

```powershell
git fetch origin
git checkout impl/setup-foundations
git pull
```

If git says the branch is "already checked out at …", it's open in a worktree folder. Run the
remaining steps from the folder it names instead.

---

## 3. Install

From the `mandukya-answers` folder:

```powershell
pnpm install
pnpm content:check      # checks the lesson files; should report no errors
```

---

## 4. Launch the app

Turiya stores your progress with a library that needs its own app build, so it **does not open
in Expo Go**. Use one of the options below. The first launch builds the app and takes several
minutes; later launches take seconds.

### Option A: Android emulator (Windows, Mac or Linux)

1. Open **Android Studio** → **Device Manager** → **Create device**. Pick a recent phone and
   finish the wizard.
2. Press **▶** to start the emulator, and wait until its home screen appears.
3. In your terminal:
   ```powershell
   pnpm --filter @turiya/mobile android
   ```
   Turiya installs on the emulator and opens.

### Option B: your Android phone

1. On the phone, turn on **Developer options → USB debugging**.
2. Connect it by USB and accept the "Allow USB debugging?" prompt.
3. Run `pnpm --filter @turiya/mobile android`.

### Option C: iPhone simulator (Mac only)

```bash
pnpm --filter @turiya/mobile ios
```

### Option D: your iPhone, from Windows

iPhone builds can't be made on Windows, so Expo's free cloud build service makes one for you:
1. Create a free account at **expo.dev**.
2. Run:
   ```powershell
   npx eas-cli build --profile development --platform ios
   ```
3. Open the link it gives you on your iPhone to install the app.

**Live changes**: while the app is open, the terminal keeps running. Press **r** in it to reload
the app, or **Ctrl+C** to stop.

---

## 5. Take a tour

The app works **fully offline**. Turn on airplane mode if you want to prove it.

### Learn (opens first)
1. **Lesson 1** opens straight away. At the top is the verse, with each phrase's **English
   pronunciation underneath** — read it aloud.
2. **Tap a phrase**. The **Phrases** tab below shows its transliteration, meaning and a short note.
   Use **Previous / Next** to go through them all.
3. **Finish the lesson**, then choose **Next lesson** or stop. Progress shows as "Lesson 2 of N".

### Mantra 7 and Gauḍapāda
1. Keep going to **mantra 7**. It's spread over **3 lessons**: "Not the knower", "Not the known"
   and "What it is".
2. On part 3, open the **Gauḍapāda** tab. One kārikā is featured; tap **More from Gauḍapāda** to
   read the others **one at a time**.
3. Open **Mantra & reflect** for the whole mantra, a short summary and a "live it today" prompt.

### Saved
- On any lesson you've reached, tap **☆ Save**. It now sits at the **top of Learn**, two taps from
  opening the app — handy for re-reading mantra 7 each morning.

### Journal
1. Under a lesson's prompt, write a few lines and tap **Save to journal**.
2. Open the **Journal** tab: your reply is there, newest first. Tap it to read it and jump back to
   the lesson.
3. To change a reply, edit it from the lesson. The Journal itself is read-only.

### Support (top of every screen)
1. Tap **Support** → **Mental health support**. You'll see services for your phone's region
   (Australia or India), with a switch between the two.
2. Tap **Support** → **Give feedback**. Your email app opens with a message addressed to the team.
   Nothing is sent unless you send it.

### Daily reminder
- In **Settings**, turn on the reminder and pick a time a couple of minutes ahead. Don't read a
  lesson, and a gentle reminder arrives. On a day you've read a lesson, it stays quiet.

### What you won't see in v1
Ask (reflections on everyday problems), accounts, sync, streaks or audio. They're planned for
later (see `docs/ROADMAP.md`).

---

## 6. Start over

Everything is stored **only on the device**:
- **To reset**: uninstall the app (or wipe the emulator's data in Android Studio's Device Manager),
  then launch it again.
- **To see the app as a new user would**: do the same.

---

## 7. If something goes wrong

| Problem | Fix |
|---|---|
| "No package.json found" or "No package found in this workspace" | You're on a branch without the app code, probably `main` before the merge. Switch to `impl/setup-foundations` (step 2). |
| `pnpm` isn't recognised | Run `corepack enable`, then open a new terminal window. |
| "running scripts is disabled on this system" (Windows) | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| "Filename too long" during install (Windows) | `git config --global core.longpaths true`, delete `node_modules`, then `pnpm install` again. |
| The app opens in **Expo Go** and crashes | Expected. Use `pnpm --filter @turiya/mobile android` (or `ios`) instead of Expo Go. |
| "No Android connected device found" | Start the emulator first (step 4A), or reconnect your phone and accept the USB prompt. |
| "SDK location not found" | In Android Studio, open **SDK Manager** and install the latest SDK, then restart the terminal. |
| The app shows lessons marked "DRAFT" | Expected until the reviewed lessons are added. |
| `pnpm content:check` reports errors | A lesson file is malformed; the message names the file and field. |
| The reminder never arrives | Allow notifications for Turiya in the phone's settings, and check you haven't read a lesson today. |

To check the app against everything it's meant to do, see the 17 scenarios in
`specs/001-turiya-learn/quickstart.md`.
