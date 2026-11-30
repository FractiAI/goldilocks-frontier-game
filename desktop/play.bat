@echo off
rem Opens the game in a browser window of its own, with no address bar, when Edge or Chrome
rem is installed; otherwise in your default browser.
setlocal
set "HERE=%~dp0"
set "URL=file:///%HERE:\=/%game.html"
for %%B in (
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
) do (
  if exist %%B (
    start "" %%B --app="%URL%" --window-size=960,640
    exit /b 0
  )
)
start "" "%~dp0game.html"
