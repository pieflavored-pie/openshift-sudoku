# Sudoku on OpenShift Developer Sandbox — Plan

## Goal

A minimal single-player Sudoku game in Python (Flask), deployable as one
container on the Red Hat OpenShift Developer Sandbox (free, no credit card).

Decisions taken:

- Minimal feature set: generate puzzle, play, conflict highlight, check, win
  detection, timer, new game with easy/medium/hard.
- No accounts, no database, no persistence, no uniqueness guarantee.
- Validation happens in the browser using the solution returned by the API
  (acceptable for this lab; stated in the report).
- English documentation; solo project.
- The app stays portable: plain Flask, so it can also run locally or be moved
  to GAE later by adding `app.yaml`.

## Architecture

```
Browser (HTML/CSS/JS)
        |
        | HTTPS
        v
OpenShift Route
        |
        v
Pod: gunicorn + Flask (port 8080)
        |
        v
sudoku.py (pure Python logic, no framework)
```

Stateless: every request for a puzzle generates one on the fly. No volumes,
no database, nothing to clean up when the sandbox expires.

## Repository layout

```
sudoku/
├── PLAN.md                  # this plan
├── README.md                # run/deploy instructions
├── app.py                   # Flask routes: /, /api/puzzle, /healthz
├── sudoku.py                # generator + conflict detection
├── requirements.txt         # flask, gunicorn
├── requirements-dev.txt     # pytest
├── Dockerfile
├── .dockerignore
├── .gitignore
├── templates/index.html
├── static/style.css
├── static/sudoku.js
└── tests/test_sudoku.py
```

## Phases

### 1. Core logic (`sudoku.py`)

- [x] Randomized backtracking generator (`generate_solution`).
- [x] `make_puzzle(solution, clues)` removes cells to reach a clue count
      (easy 40, medium 32, hard 26).
- [x] `find_conflicts(grid)` returns conflicting `(row, col)` positions.
- [x] `is_valid(grid)` convenience wrapper.

### 2. Flask API (`app.py`)

- [x] `GET /` renders the board.
- [x] `GET /api/puzzle?difficulty=...` returns `{puzzle, solution}` as 9×9
      integer arrays (0 = empty).
- [x] `GET /healthz` for the OpenShift readiness probe.
- [x] Listens on `0.0.0.0:8080`.

### 3. Frontend

- [x] 9×9 grid of single-character inputs; givens locked and styled.
- [x] Live row/column/box conflict highlighting.
- [x] Check button compares against the solution and marks wrong cells.
- [x] Win banner with completion time; timer; New Game; Reset.

### 4. Tests

- [x] Generated solution is complete and valid.
- [x] Puzzle matches the requested clue count and is a subset of the solution.
- [x] Conflict detection finds row, column and box duplicates.

### 5. Container

- [x] `Dockerfile` based on `python:3.12-slim`, gunicorn on port 8080.
- [x] `HOME=/tmp`, no runtime writes (OpenShift runs a random non-root UID).

### 6. Local verification

- [x] `python -m venv .venv`, install requirements.
- [x] `pytest`.
- [x] `gunicorn -b 127.0.0.1:8080 app:app` + curl the three routes.

### 7. Deploy to OpenShift Developer Sandbox

1. Create a Red Hat account and activate the 30-day sandbox
   (<https://sandbox.redhat.com>); phone verification is required.
2. Push this directory to a **public** GitHub repository (user action).
3. Log in with `oc login --token=... --server=...` (copy from the console),
   or stay in the web console.
4. Deploy from Git:

   ```bash
   oc new-app --name sudoku https://github.com/<user>/sudoku.git
   oc expose svc/sudoku
   oc set resources deployment/sudoku \
     --requests=cpu=50m,memory=64Mi --limits=cpu=200m,memory=256Mi
   oc rollout status deployment/sudoku
   oc get route sudoku
   ```

   Or in the console: **+Add → Import from Git → Create** (Dockerfile is
   detected automatically; a Route is created).
5. Open the Route URL, play one puzzle, take screenshots.

### 8. Report (`07.sudoku.tex`, pushed to the forked course repo)

- Objective, architecture diagram (browser → Route → gunicorn/Flask).
- Key snippets: generator/backtracking, conflict detection, Dockerfile,
  `oc` commands.
- Deployment screenshots: game, `oc get pods`, `oc get route`.
- Deviation note: GAE requires a billing account; the same Flask app was
  deployed on the free OpenShift Developer Sandbox instead. Mention that the
  app remains GAE-portable (`app.yaml` would be the only addition).
- Solo work statement; lessons learned.

## Operational notes

- Sandbox pods are deleted after ~12 h of continuous running: on demo day run
  `oc rollout restart deployment/sudoku` and reload the Route.
- The sandbox expires after 30 days: the Git repository is the source of
  truth, redeployment takes a few minutes.
- Do not listen on port 80 and do not write to the container filesystem at
  runtime; both break on OpenShift's arbitrary UID model.
- Sandbox quotas are small; the requests/limits above fit comfortably.

## Definition of done

- `pytest` green locally.
- App served locally by gunicorn.
- Container image builds and runs (optional local Docker check).
- Deployed on the sandbox with a working Route.
- `README.md` and `07.sudoku.tex` describe how it was built and deployed.
