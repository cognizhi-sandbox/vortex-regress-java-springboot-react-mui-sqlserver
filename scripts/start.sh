#!/usr/bin/env bash
# The whole application on a throwaway database, for development, `start`, the preview and the
# end-to-end tests: the backend (./mvnw spring-boot:test-run, the throwaway profile), then the
# frontend's Vite dev server, which sends <base>api/ to the backend. Stopping this script stops
# both.
#
#   BACKEND_PORT   the backend's port, 8080 by default
#   FRONTEND_PORT  the frontend's port, 5173 by default: the one to open
#   FRONTEND_HOST  where Vite listens, 127.0.0.1 by default (the preview sets 0.0.0.0)
#   BASE_PATH      the path the app is served under, / by default
#   APP_PROFILE    one more Spring profile on top of throwaway, such as acceptance (the acceptance
#                  suite's): backend/src/test/resources/application-<profile>.properties is read
#   APP_LOG_FILE   when set, the backend's console output is also written to this file
set -euo pipefail
cd "$(dirname "$0")/.."
BACKEND_PORT=${BACKEND_PORT:-8080}
FRONTEND_PORT=${FRONTEND_PORT:-5173}
FRONTEND_HOST=${FRONTEND_HOST:-127.0.0.1}
BASE_PATH=${BASE_PATH:-/}
export BACKEND_PORT

ARGS="--server.port=$BACKEND_PORT${APP_PROFILE:+ --spring.profiles.active=$APP_PROFILE}"
if [ -n "${APP_LOG_FILE:-}" ]; then
  mkdir -p "$(dirname "$APP_LOG_FILE")"
  : >"$APP_LOG_FILE"
  (cd backend && exec ./mvnw -B -q spring-boot:test-run -Dspring-boot.run.arguments="$ARGS") \
    > >(tee -a "$APP_LOG_FILE") 2>&1 &
else
  (cd backend && exec ./mvnw -B -q spring-boot:test-run -Dspring-boot.run.arguments="$ARGS") &
fi
backend=$!
trap 'kill "$backend" 2>/dev/null || true' EXIT INT TERM

# The frontend starts once the backend answers, so the first page shows data, not an error.
for _ in $(seq 1 240); do
  if curl -fs -o /dev/null "http://127.0.0.1:$BACKEND_PORT/actuator/health"; then break; fi
  if ! kill -0 "$backend" 2>/dev/null; then echo "The backend stopped while starting." >&2; exit 1; fi
  sleep 1
done
curl -fs -o /dev/null "http://127.0.0.1:$BACKEND_PORT/actuator/health" ||
  { echo "The backend did not answer on :$BACKEND_PORT in 240 s." >&2; exit 1; }

cd frontend
npx vite --host "$FRONTEND_HOST" --port "$FRONTEND_PORT" --strictPort --base "$BASE_PATH"
