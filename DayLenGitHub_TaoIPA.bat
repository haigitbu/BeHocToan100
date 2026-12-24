@echo off
chcp 65001 >nul
title Bé Học Toán 100 — Đẩy lên GitHub để tạo file .ipa cho iPadOS 15
cd /d "%~dp0"

echo ====================================================================
echo   TAO FILE BeHocToan100.ipa TU DONG TREN GITHUB (MIEN PHI)
echo ====================================================================
echo.
echo Buoc 1: Neu chua tao kho (repository) trong tren GitHub,
echo         hay truy cap: https://github.com/new
echo         Dat ten kho vi du: BeHocToan100  (de trong, khong tick README)
echo         roi bam "Create repository" va sao chep duong dan .git.
echo.
set /p REPO_URL="Dan link repo GitHub cua ban vao day (vd https://github.com/ten/BeHocToan100.git): "

if "%REPO_URL%"=="" (
    echo Ban chua nhap link repo. Huy thao tac.
    pause
    exit /b 1
)

echo.
echo Dang dong bo ma nguon len GitHub...
git add .
git diff --cached --quiet || git commit -m "Cap nhat Be Hoc Toan 100"
git remote remove origin 2>nul
git remote add origin "%REPO_URL%"
git branch -M main
git push -u origin main

if errorlevel 1 (
    echo.
    echo [LOI] Khong day duoc len GitHub. Hay kiem tra lai link repo va dang nhap GitHub.
    pause
    exit /b 1
)

set "ACTIONS_URL=%REPO_URL:.git=%/actions"
echo.
echo ====================================================================
echo   THANH CONG! GitHub dang tu dong build file BeHocToan100.ipa...
echo   Hay cho khoang 2-3 phut tren trang Actions, sau do bam tai muc:
echo   Artifacts ^> BeHocToan100-iPadOS15-IPA
echo ====================================================================
start "" "%ACTIONS_URL%"
pause
