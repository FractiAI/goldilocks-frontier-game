#!/bin/sh
# Opens the game in a browser window of its own, with no address bar, when Chrome, Edge,
# Brave or Chromium is installed; otherwise in your default browser.
cd "$(dirname "$0")" || exit 1
HERE=$(pwd)
ENCODED=$(printf '%s' "$HERE" | sed -e 's/%/%25/g' -e 's/ /%20/g' -e 's/#/%23/g' -e 's/?/%3F/g')
URL="file://$ENCODED/game.html"
for APP in "Google Chrome" "Microsoft Edge" "Brave Browser" "Chromium"; do
  for DIR in /Applications "$HOME/Applications"; do
    if [ -d "$DIR/$APP.app" ]; then
      exec open -na "$DIR/$APP.app" --args --app="$URL" --window-size=960,640
    fi
  done
done
exec open "$URL"
