# Runbook: working on Turiya on your own computer

How to build Turiya with Claude Code on your machine, and how to run the app once code exists.
Written for **Windows** (PowerShell), with notes where macOS differs.

| You want to… | Go to |
|---|---|
| Set up your computer once | [1. One-time setup](#1-one-time-setup) |
| Start building with Claude Code | [2. Build with Claude Code](#2-build-with-claude-code-in-a-worktree) |
| Run the app and its checks | [3. Run the app](#3-run-the-app-once-code-exists) |
| Finish and merge your work | [4. Finish a piece of work](#4-finish-a-piece-of-work) |
| Fix a problem | [5. Troubleshooting](#5-troubleshooting) |

> **Status**: the repo holds the plan (spec, plan, 80 tasks) but **no app code yet**. Part 3 works
> once setup and foundations (tasks T001–T021) are built.

---

## 1. One-time setup

### Tools

Open **PowerShell** and check each tool:

```powershell
git --version      # Git for Windows: git-scm.com
node --version     # Node.js 24 LTS: nodejs.org
corepack enable    # switches on pnpm, which comes with Node
pnpm --version
```

| Tool | Why | Install |
|---|---|---|
| Git for Windows | Version control. Claude Code on Windows also needs its Git Bash. | git-scm.com |
| Node.js 24 LTS | Runs the build, tests and Expo | nodejs.org |
| pnpm | The project's package manager | `corepack enable` |
| Claude Code | Does the building | See below |
| Android Studio | An Android emulator, for running the app (part 3) | developer.android.com/studio |

### Claude Code

Pick one:
- **Desktop app**: download the Claude desktop app from claude.ai, sign in, and use its **Code**
  tab.
- **Command line**: `npm install -g @anthropic-ai/claude-code`, then run `claude` in a folder and
  sign in when asked.

### Windows settings (once)

```powershell
git config --global core.longpaths true                    # node_modules paths get long
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned        # lets pnpm's scripts run
```

### Get the repo

If you don't have it yet:

```powershell
git clone https://github.com/keertisomu/mandukya-answers.git C:\per\mandukya-answers
```

---

## 2. Build with Claude Code in a worktree

A **worktree** is a second working folder for the same repo, on its own branch. Claude Code
builds there while your main folder stays on `main`, untouched. This project keeps worktrees
**inside** the project folder, under `.worktrees\` (already ignored by git).

### Step 1: start from the latest `main`

```powershell
cd C:\per\mandukya-answers
git checkout main
git pull
```

### Step 2: create the worktree

Pick a short branch name for the piece of work, e.g. `impl/setup-foundations`:

```powershell
git worktree add .worktrees\setup-foundations -b impl/setup-foundations main
```

### Step 3: open Claude Code in it

```powershell
cd C:\per\mandukya-answers\.worktrees\setup-foundations
claude
```

In the desktop app, open the folder `C:\per\mandukya-answers\.worktrees\setup-foundations`
instead.

### Step 4: tell it what to build

Work through the task list in phases (`specs/001-turiya-learn/tasks.md`). The first prompt:

```text
/speckit-implement Implement only Phase 1 (Setup) and Phase 2 (Foundational), tasks T001–T021,
from specs/001-turiya-learn/tasks.md. Read plan.md, research.md, data-model.md,
contracts/lesson-file.md, quickstart.md and .specify/memory/constitution.md first.
Write the content tests (T008, T009) before the schema and validator (T010, T011).
Draft lessons (T013) must be marked "DRAFT — not reviewed" with no reviewedBy.
No expo-updates, analytics or crash SDKs. Tick each finished task [X] in tasks.md.
Done when pnpm install, typecheck, lint, test and content:check all pass and the app
boots to an empty Learn tab. Commit in small steps on this branch and push it.
Don't merge or open a PR.
```

Later phases follow the same pattern, one phase per worktree and branch:

| Order | Phase | Tasks | Needs |
|---|---|---|---|
| 1 | Setup and foundations | T001–T021 | Nothing |
| 2 | US1 Learn (the MVP) | T022–T031 | 1 |
| 3 | US2 Saved | T032–T037 | 2 |
| 4 | US3 Journal | T038–T045 | 2 |
| 5 | US4 Safety and Support | T046–T060 | 4 for the reply crisis check |
| 6 | US5 Reminder | T061–T064 | 5 (settings screen) |
| 7 | Polish and release | T074–T080 | 2–5 and reviewed content |

Phase 8, the content track (T065–T073), is people's work: writing and reviewing lessons. It runs
alongside all of the above.

### Step 5: while it works

- **Approve commands** (like `pnpm install`) as Claude Code asks, or choose a more permissive mode.
- **The spec-kit scripts** under `.specify/scripts/powershell/` run on Windows as they are.
- **Check progress** in `specs/001-turiya-learn/tasks.md`: finished tasks are ticked `[X]`.

---

## 3. Run the app (once code exists)

These commands exist after tasks T001–T021. Run them from the worktree, or from the main folder
after merging.

### Install and check

```powershell
pnpm install
pnpm typecheck
pnpm lint
pnpm test                        # unit and screen tests
pnpm content:check               # every lesson file is valid
pnpm test:crisis                 # crisis test set (from US4)
pnpm content:check --release     # also needs every lesson reviewed (fails while drafts remain)
```

### See the app on Android (Windows)

The app uses MMKV storage, so it **doesn't run in Expo Go**. It needs a *development build*.

1. **Make an emulator**: in Android Studio, open **Device Manager → Create device**, pick a phone,
   then start it. Or plug in an Android phone with USB debugging on.
2. **Build and run**:
   ```powershell
   pnpm --filter mobile android
   ```
   The first build takes several minutes. After that, code changes reload in seconds.

### See the app on iPhone

- **On a Mac**: install Xcode 26, then run `pnpm --filter mobile ios`.
- **From Windows**: iOS builds need Expo's cloud build service (EAS). Create a free account at
  expo.dev, then run:
  ```powershell
  npx eas-cli build --profile development --platform ios
  ```
  Install the result on your iPhone from the link it gives.

### Check the app against the spec

`specs/001-turiya-learn/quickstart.md` lists 17 scenarios, each tied to a requirement. Examples:
- open the app in airplane mode;
- save mantra 7 and reopen it in two taps;
- write crisis wording in a journal reply and see mental health support open.

Run them before every release.

---

## 4. Finish a piece of work

1. **Push the branch** if Claude Code hasn't already:
   ```powershell
   git push -u origin impl/setup-foundations
   ```
2. **Open a pull request** on GitHub from that branch into `main`, or ask Claude Code to.
3. **Merge with "Create a merge commit"**, not "Squash and merge". Squashing leaves the branch
   looking unmerged, which causes push errors later.
4. **Update your main folder and remove the worktree**:
   ```powershell
   cd C:\per\mandukya-answers
   git checkout main
   git pull
   git worktree remove .worktrees\setup-foundations
   git branch -d impl/setup-foundations
   ```

---

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| `pnpm` isn't recognised | Run `corepack enable`, then open a new PowerShell window. |
| "running scripts is disabled on this system" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| "Filename too long" during install | `git config --global core.longpaths true`, then delete `node_modules` and reinstall. |
| `git worktree add` says the branch exists | Choose another branch name, or use `git worktree add .worktrees\<name> <existing-branch>`. |
| The app opens in Expo Go and crashes | Expected: MMKV needs a development build. Use `pnpm --filter mobile android`. |
| Android build can't find the SDK | In Android Studio, install the SDK (SDK Manager), and set `ANDROID_HOME` to its folder. |
| `content:check --release` fails | Expected until every lesson has `reviewedBy` and `reviewedOn`. Use `content:check` while developing. |
| Push rejected after a squash merge | Ask Claude Code to reconcile the branch with `main` using a merge, not a force push. |

---

## Where things are

| Path | Holds |
|---|---|
| `specs/001-turiya-learn/` | What v1 does (`spec.md`) and how it's built (`plan.md`, `tasks.md`, …) |
| `docs/` | Architecture, decisions, roadmap, this runbook |
| `.specify/` | spec-kit's constitution, templates and scripts |
| `design/` | The original visual design handoff |
| `apps/mobile`, `packages/shared`, `content/` | App code, shared code and lessons (created by T001–T021) |
