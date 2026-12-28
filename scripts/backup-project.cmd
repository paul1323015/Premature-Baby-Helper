@echo off
setlocal
set "SOURCE=C:\Users\User\Documents\GitHub\Premature-Baby-Helper"
set "DEST=C:\Users\User\Documents\GitHub"
set "WINRAR=C:\Program Files\WinRAR\WinRAR.exe"

if not exist "%WINRAR%" goto :winrar_missing
if not exist "%SOURCE%\" goto :source_missing

for /f "delims=" %%I in ('powershell.exe -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "STAMP=%%I"
if not defined STAMP goto :timestamp_failed

set "ARCHIVE=%DEST%\Premature-Baby-Helper-backup-%STAMP%.zip"
if exist "%ARCHIVE%" goto :archive_exists

pushd "%DEST%" || goto :destination_failed
start "" /wait "%WINRAR%" a -afzip -r -x*\.git\ "%ARCHIVE%" "Premature-Baby-Helper"
if errorlevel 1 goto :compression_failed

start "" /wait "%WINRAR%" t "%ARCHIVE%"
if errorlevel 1 goto :verification_failed

popd
echo.
echo Backup created and verified:
echo %ARCHIVE%
pause
exit /b 0

:winrar_missing
echo WinRAR was not found at:
echo %WINRAR%
goto :failed

:source_missing
echo Project folder was not found:
echo %SOURCE%
goto :failed

:timestamp_failed
echo Could not generate the timestamp.
goto :failed

:archive_exists
echo An archive with this timestamp already exists. Wait a second and try again.
echo %ARCHIVE%
goto :failed

:destination_failed
echo Could not access the backup destination:
echo %DEST%
goto :failed

:compression_failed
popd
echo ZIP creation failed. The existing backups were not changed.
goto :failed

:verification_failed
popd
echo ZIP verification failed. The existing backups were not changed.
goto :failed

:failed
echo.
pause
exit /b 1
