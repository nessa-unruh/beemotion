@echo off
setlocal
set "BEEMOTION_RAIZ=%~dp0."
if exist "%~dp0sistema\node\node.exe" (
  "%~dp0sistema\node\node.exe" "%~dp0sistema\beemotion.mjs" %*
) else (
  node "%~dp0sistema\beemotion.mjs" %*
)
exit /b %errorlevel%
