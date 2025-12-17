@echo off
echo Initializing Git repository and pushing to GitHub...
echo.

REM Initialize git repository
git init

REM Add all files
git add .

REM Commit changes
git commit -m "Remove copyright and branding text from admin template"

REM Add remote origin (you need to replace with your actual GitHub repo URL)
echo Please replace YOUR_USERNAME and YOUR_REPO_NAME with actual values
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

REM Push to GitHub
git branch -M main
git push -u origin main

echo.
echo Done! Your code has been pushed to GitHub.
pause