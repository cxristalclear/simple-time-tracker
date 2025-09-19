@echo off
cd /d "%~dp0"
start "Time Tracker" /min cmd /c "npm start"
timeout /t 5
powershell -Command "$chrome = New-Object -ComObject 'Shell.Application'; $chrome.Windows() | Where-Object { $_.LocationName -like '*Time Tracker*' } | ForEach-Object { $_.Width = 50; $_.Height = 100; $_.Left = 50; $_.Top = 50 }"
