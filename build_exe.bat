@echo off
REM Recompile ESS-Learning.exe apres modification de docs\index.html (Go requis : https://go.dev/dl/)
cd /d "%~dp0"
set GOOS=windows
set GOARCH=amd64
set CGO_ENABLED=0
go build -trimpath -ldflags "-s -w" -o ESS-Learning.exe .
if errorlevel 1 (echo Echec de la compilation.) else (echo ESS-Learning.exe mis a jour.)
pause
