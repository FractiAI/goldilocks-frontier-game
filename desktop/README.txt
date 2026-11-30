Goldilocks - desktop folder
===========================

What this is
  The game as one file, game.html, with the engine, the maps and the art inside it.
  Open it by double-clicking: it runs from your disk, offline, in a web browser.
  CREDITS.md and credits.json list who made what. LICENSE and NOTICE hold the Apache
  License 2.0 that covers the engine files in game.html. Keep all four with the game.

Ways to start it
  game.html     Double-click. Works in any current browser.
  play.command  macOS. Opens game.html in its own window when Chrome, Edge, Brave or
                Chromium is installed; otherwise in your default browser.
  play.sh       Linux and other Unix. The same, for Chrome, Chromium, Edge or Brave.
  play.bat      Windows. The same, for Edge or Chrome.
  serve.mjs     For people who have Node installed: run "node serve.mjs" in this folder,
                then open the address it prints. Serves only this folder, only to this
                computer.

What this is not
  It is not an installer and not a signed application. There is no browser inside it:
  it uses the one you already have. The first double-click of a .command or .sh file may
  ask you to allow it (macOS may need a right-click, Open); if a script will not run,
  open game.html directly. Nothing here has been tested on every browser and system.
