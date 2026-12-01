#!/bin/bash
# Runs Mendil the way Pterodactyl does with examples/pterodactyl/egg-mendil-nodejs.json, for the
# end-to-end test (CI job "egg"). Needs Docker and jq.
#
#   test/e2e/pterodactyl.sh install    the egg's install script in its install container, then
#                                       this checkout's code on top (the script installs a release)
#   test/e2e/pterodactyl.sh [run]      Mendil in the egg's image as an unprivileged user, with the
#                                       egg's startup command (the MENDIL_LAUNCHER of native-e2e.mjs)
#
# SERVER_DIR is the server folder (/mnt/server while installing, /home/container when running).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
EGG="$ROOT/examples/pterodactyl/egg-mendil-nodejs.json"
: "${SERVER_DIR:?set SERVER_DIR to an empty folder}"
# Wings runs servers as its own user, 988:988 unless configured otherwise.
USER_ID="${USER_ID:-988}"

case "${1:-}" in
  install)
    script="$(jq -r .scripts.installation.script "$EGG")"
    image="$(jq -r .scripts.installation.container "$EGG")"
    docker run --rm -v "$SERVER_DIR:/mnt/server" -e VERSION="${VERSION:-latest}" "$image" bash -c "$script"
    # Test this checkout, not the release the script downloaded. Then hand the folder to the
    # server's user, as Wings does after an install.
    docker run --rm -v "$SERVER_DIR:/mnt/server" -v "$ROOT:/checkout:ro" -w /mnt/server "$image" bash -c "
      set -e
      rm -rf src && cp -r /checkout/src /checkout/package.json /checkout/package-lock.json .
      npm ci --omit=dev --no-audit --no-fund
      chown -R $USER_ID:$USER_ID ."
    ;;
  run|'')
    image="${EGG_IMAGE:-$(jq -r '.docker_images | to_entries[0].value' "$EGG")}"
    startup="$(jq -r .startup "$EGG")"
    # The environment native-e2e.mjs sets, minus the paths and port Pterodactyl decides here.
    pass=()
    for name in TS3_HOST TS3_PORT BOT_NICKNAME BOT_LANGUAGE ALLOW_PRIVATE_URLS YTDLP_AUTO_UPDATE \
                CHANNEL_HINTS LOG_LEVEL PANEL_HOST PANEL_PASSWORD RADIO_STATIONS; do
      [ -n "${!name:-}" ] && pass+=(-e "$name")
    done
    exec docker run --rm --name mendil-egg --network host --user "$USER_ID:$USER_ID" \
      -v "$SERVER_DIR:/home/container" \
      -e P_SERVER_UUID=e2e -e SERVER_PORT="${PANEL_PORT:?}" -e STARTUP="$startup" \
      "${pass[@]}" "$image"
    ;;
  *)
    echo "usage: SERVER_DIR=... $0 install|run" >&2
    exit 2
    ;;
esac
