@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
set "URL=https://github.com/armandkoffi/ESS-training-app.git"

echo ==============================================
echo   Publication de ESS Learning sur GitHub
echo   %URL%
echo ==============================================
echo.

rem --- Remplacement de l'ancienne version (v1) et nettoyage des doublons ---
if exist "ESS-Learning-new.exe" (
  echo Fermeture des anciennes versions en cours d'execution...
  taskkill /f /im ESS-Learning.exe >nul 2>nul
  taskkill /f /im ESS-Learning-v2.exe >nul 2>nul
  timeout /t 2 /nobreak >nul
  move /y "ESS-Learning-new.exe" "ESS-Learning.exe" >nul 2>nul
  if exist "ESS-Learning-new.exe" (echo [!] Impossible de remplacer ESS-Learning.exe : ferme-le puis relance.) else (echo Nouvelle version installee : ESS-Learning.exe)
)
if exist "ESS-Learning-v2.exe" (
  del /f /q "ESS-Learning-v2.exe" >nul 2>nul
  if exist "ESS-Learning-v2.exe" (echo [!] Ferme ESS-Learning-v2.exe puis relance ce script pour le supprimer.) else (echo Doublon ESS-Learning-v2.exe supprime.)
)

where git >nul 2>nul
if errorlevel 1 (
  echo [ERREUR] Git n'est pas installe : https://git-scm.com/download/win
  pause
  exit /b 1
)

for /f "delims=" %%e in ('git config --global user.email 2^>nul') do set "GMAIL=%%e"
if not defined GMAIL (
  set /p "GNAME=Ton nom pour les commits : "
  set /p "GMAIL=Ton e-mail GitHub : "
  git config --global user.name "!GNAME!"
  git config --global user.email "!GMAIL!"
)

if not exist ".git" (
  git init -b main >nul
  git remote add origin "%URL%"
) else (
  git remote set-url origin "%URL%" >nul 2>nul || git remote add origin "%URL%"
)

rem --- Si le depot GitHub contient deja des commits (README...), on s'aligne dessus ---
git fetch origin >nul 2>nul
git rev-parse --verify --quiet origin/main >nul 2>nul
if not errorlevel 1 git reset --mixed origin/main >nul 2>nul

git add -A
git commit -m "ESS Learning 2.1 - guide interactif batteries et stockage" >nul 2>nul
if errorlevel 1 (echo Rien de nouveau a enregistrer.) else (echo Commit cree.)
git branch -M main
git push -u origin main
if errorlevel 1 goto FAIL

where gh >nul 2>nul
if not errorlevel 1 (
  gh api -X POST "repos/armandkoffi/ESS-training-app/pages" -f "source[branch]=main" -f "source[path]=/docs" >nul 2>nul
  gh release view v2.1.0 -R armandkoffi/ESS-training-app >nul 2>nul || gh release create v2.1.0 "ESS-Learning.exe" -R armandkoffi/ESS-training-app --title "ESS Learning 2.1" --notes "Application Windows autonome : double-clic pour ouvrir le guide, partage mobile sur le meme Wi-Fi." >nul 2>nul
)

echo.
echo Depot    : https://github.com/armandkoffi/ESS-training-app
echo Site web : https://armandkoffi.github.io/ESS-training-app/
echo.
echo Si le site n'est pas encore actif : sur GitHub, Settings ^> Pages ^>
echo   Source "Deploy from a branch", Branch "main", dossier "/docs", Save.
echo   Le site est en ligne 1 a 2 minutes apres.
goto END

:FAIL
echo.
echo [ERREUR] L'envoi a echoue. Verifie que tu es connecte a GitHub sur ce PC
echo (Git Credential Manager ou GitHub Desktop), puis relance ce script.

:END
echo.
pause
