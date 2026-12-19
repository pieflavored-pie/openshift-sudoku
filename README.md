# Sudoku

A minimal single-player Sudoku game: Flask backend that generates puzzles and
serves a small HTML/CSS/JS board. One container, no database, no accounts.

Built to run on the Red Hat OpenShift Developer Sandbox (free tier, no credit
card), but it runs anywhere Python 3 runs.

## Features

- Easy / medium / hard puzzles (40 / 32 / 26 clues).
- Locked givens, live row/column/box conflict highlighting.
- Check button marks wrong cells; win banner with completion time.
- Timer, New Game, Reset.

## Layout

```
app.py               Flask routes
sudoku.py            puzzle generator + conflict detection
templates/           index.html
static/              style.css, sudoku.js
tests/               pytest tests for the core logic
Dockerfile           gunicorn image on port 8080
PLAN.md              implementation and deployment plan
```

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
gunicorn -b 127.0.0.1:8080 app:app
```

Open <http://127.0.0.1:8080>. For development with reload:

```bash
flask --app app run --debug
```

## Run with Docker

```bash
docker build -t sudoku .
docker run --rm -p 8080:8080 sudoku
```

## Deploy to OpenShift Developer Sandbox

1. Create a Red Hat account and start the free 30-day sandbox at
   <https://sandbox.redhat.com> (phone verification required).
2. Push this directory to a **public** GitHub repository. The sandbox can
   clone public repositories without credentials.
3. Log in from the CLI (token and server are shown by the console's
   "Copy login command"):

   ```bash
   oc login --token=<token> --server=https://api.<cluster>:6443
   ```

4. Create the application from your repository:

   ```bash
   oc new-app --name sudoku https://github.com/<user>/sudoku.git
   oc expose svc/sudoku
   oc set resources deployment/sudoku \
     --requests=cpu=50m,memory=64Mi --limits=cpu=200m,memory=256Mi
   oc rollout status deployment/sudoku
   oc get route sudoku
   ```

   In the web console instead: **Developer → +Add → Import from Git**, paste
   the repository URL, keep the detected Dockerfile, and click **Create**.
   The console creates the Deployment, Service and Route for you.

5. Open the Route URL printed by `oc get route sudoku`.

Useful commands:

```bash
oc get pods
oc logs deploy/sudoku
oc rollout restart deployment/sudoku
```

### Sandbox caveats

- The sandbox is a 30-day trial; export or redeploy from Git when it ends.
- Pods are deleted after ~12 hours of continuous running. On demo day run
  `oc rollout restart deployment/sudoku` a few minutes before showing the app.
- The container must not listen on port 80 or write to its filesystem at
  runtime; OpenShift runs images with a random non-root UID.

## API

- `GET /api/puzzle?difficulty=easy|medium|hard` →
  `{"puzzle": [[...]], "solution": [[...]]}` (0 = empty).
- `GET /healthz` → `{"status": "ok"}`.

The solution is sent to the browser because checking is done client-side.
This is a deliberate simplification for the lab, not a security model.

## Notes for the report

The lab sheet asks for GAE, which requires a billing account with a payment
method even for the free tier. The same Flask application is therefore
deployed on the free OpenShift Developer Sandbox and the substitution is
documented in `07.sudoku.tex`. The app stays GAE-portable: deploying to App
Engine standard would only need an `app.yaml` and `main.py` entrypoint.

## Git

This directory is ready to become a repository (`.gitignore` included). No
Git commands have been run.

```bash
git init
git add .
git commit -m "Sudoku game for OpenShift Developer Sandbox"
git remote add origin https://github.com/<user>/sudoku.git
git push -u origin main
```
