#!/bin/sh
# Opens the game in a browser window of its own, with no address bar, when Chrome, Chromium,
# Edge or Brave is installed; otherwise in your default browser.
cd "$(dirname "$0")" || exit 1
HERE=$(pwd)
ENCODED=$(printf '%s' "$HERE" | sed -e 's/%/%25/g' -e 's/ /%20/g' -e 's/#/%23/g' -e 's/?/%3F/g')
URL="file://$ENCODED/game.html"
for BROWSER in google-chrome google-chrome-stable chromium chromium-browser microsoft-edge microsoft-edge-stable brave-browser; do
  if command -v "$BROWSER" >/dev/null 2>&1; then
    exec "$BROWSER" --app="$URL" --window-size=960,640
  fi
done
if command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$URL"
fi
echo "No browser was found. Open game.html in a browser yourself: $HERE/game.html" >&2
exit 1
