@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================================
echo Nexus CRM - local development launcher
echo ============================================================
echo Prerequisites:
echo   - Windows 10/11 with WSL2 enabled and a Linux distro installed (WSL version 2)
echo   - Docker Engine and Docker Compose available inside that WSL distro,
echo     or Docker Desktop with WSL integration enabled for the default distro
echo   - Node.js 22 or newer and npm installed on Windows
echo   - Ports 4000, 5173, and 5432 available
echo.
echo This launcher starts PostgreSQL through Docker in WSL, runs database
echo migrations, then starts the API and web app in separate Windows terminals.
echo Check distro versions with: wsl --list --verbose
echo It does not install WSL, Docker, or Node.js for you.
echo.

where node >nul 2>nul || (echo ERROR: Install Node.js 22+ with npm, then reopen this terminal.& exit /b 1)
where npm >nul 2>nul || (echo ERROR: npm was not found. Reinstall Node.js with npm enabled.& exit /b 1)
where wsl.exe >nul 2>nul || (echo ERROR: WSL was not found. Install and configure WSL2 first.& exit /b 1)
node -e "if (+process.versions.node.split('.')[0] < 22) process.exit(1)" || (echo ERROR: Node.js 22+ is required.& exit /b 1)

wsl.exe --status >nul 2>nul || (echo ERROR: WSL is not ready. Install WSL2 and a Linux distro, then run this launcher again.& exit /b 1)

if not exist "src\backend\.env" (
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('src/backend/.env.example','utf8');s=s.replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+c.randomBytes(32).toString('hex'));fs.writeFileSync('src/backend/.env',s)" || (echo ERROR: Could not create src\backend\.env.& exit /b 1)
  echo Created src\backend\.env with a local JWT secret.
  echo Review DATABASE_URL and other local settings in that file if needed.
)

echo Starting PostgreSQL through Docker Compose in the default WSL distro...
for /f "delims=" %%I in ('wsl.exe --exec wslpath -a "%CD%" 2^>nul') do set "WSL_ROOT=%%I"
if not defined WSL_ROOT (echo ERROR: Could not find a ready default WSL2 distro. Install a distro such as Ubuntu and make it the default.& exit /b 1)

echo Opening a WSL2 terminal. Keep it open while Nexus CRM is running.
start "Nexus CRM WSL2 Runtime" wsl.exe --cd "%WSL_ROOT%" -- bash -lc "echo 'Nexus CRM is using Docker in this WSL distro. Keep this terminal open while the CRM is running.'; exec bash"
echo Waiting for the Docker engine in WSL2...
wsl.exe --user root --cd "%WSL_ROOT%" -- bash -lc "if ! docker info >/dev/null 2>&1; then if [ -d /run/systemd/system ] && command -v systemctl >/dev/null 2>&1; then systemctl start docker.service >/dev/null 2>&1 || true; elif [ -x /etc/init.d/docker ] && command -v service >/dev/null 2>&1; then service docker start >/dev/null 2>&1 || true; fi; fi"
wsl.exe --cd "%WSL_ROOT%" -- bash -lc "for i in {1..45}; do docker info >/dev/null 2>&1 && exit 0; sleep 1; done; echo 'Docker engine is not available in the default WSL distro.' >&2; exit 1"
if errorlevel 1 (echo ERROR: Start Docker Desktop with WSL integration for this distro, or install/start Docker Engine in WSL.& exit /b 1)
wsl.exe --cd "%WSL_ROOT%" -- docker compose up -d db || (echo ERROR: Docker Compose could not start PostgreSQL.& exit /b 1)
wsl.exe --cd "%WSL_ROOT%" -- bash -lc "for i in {1..60}; do docker compose exec -T db pg_isready -U crm -d edu_crm && exit 0; sleep 1; done; exit 1" || (echo ERROR: PostgreSQL did not become ready.& exit /b 1)

echo Checking that Windows can reach PostgreSQL on localhost:5432...
for /L %%I in (1,1,20) do (
  node --env-file=src/backend/.env -e "const u=new URL(process.env.DATABASE_URL);const s=require('node:net').connect(Number(u.port||5432),u.hostname);s.setTimeout(1000,()=>{s.destroy();process.exit(1)});s.once('connect',()=>{s.destroy();process.exit(0)});s.once('error',()=>process.exit(1))" && goto db_port_ready
  timeout /t 1 /nobreak >nul
)
echo ERROR: PostgreSQL is running in WSL, but Windows cannot reach localhost:5432. Check Docker port publishing and WSL localhost forwarding.
exit /b 1
:db_port_ready

if not exist "src\backend\node_modules" (
  echo Installing backend dependencies from the lockfile...
  call npm --prefix src\backend ci
  if errorlevel 1 (echo ERROR: Backend dependency installation failed.& exit /b 1)
)
if not exist "src\frontend\node_modules" (
  echo Installing frontend dependencies from the lockfile...
  call npm --prefix src\frontend ci
  if errorlevel 1 (echo ERROR: Frontend dependency installation failed.& exit /b 1)
)

echo Applying database migrations...
call npm --prefix src\backend run db:migrate
if errorlevel 1 (echo ERROR: Database migration failed. See the backend README for existing-database baseline guidance.& exit /b 1)

echo.
echo Do you want to add synthetic FG3 demo users and sample leads?
echo Yes adds synthetic demo records to the single development organization.
echo Choose No for real/shared data, or if you do not want demo records.
choice /C YN /N /M "Seed synthetic demo data? [Y/N] "
if errorlevel 2 goto skip_seed
set "ALLOW_DEMO_SEED=true"
set "ALLOW_DEMO_SEED_IN_EXISTING_ORG=true"
call npm --prefix src\backend run db:seed
set "SEED_EXIT=%ERRORLEVEL%"
set "ALLOW_DEMO_SEED="
set "ALLOW_DEMO_SEED_IN_EXISTING_ORG="
if not "%SEED_EXIT%"=="0" (echo ERROR: Demo seeding failed. See src\backend\README.md.& exit /b 1)
echo Demo seed complete. Logins (password: synthetic-demo-password):
echo   Admin:     admin@demo.vn
echo   Manager:   manager@demo.vn
echo   Counselor: tvv@demo.vn
echo   Counselor: tvv2@demo.vn
goto start_app

:skip_seed
echo Skipped demo seeding. Sign in with an account already present in your database.

:start_app
start "Nexus CRM API" /D "%~dp0src\backend" cmd /k "npm run dev"
start "Nexus CRM Web" /D "%~dp0src\frontend" cmd /k "npm run dev"
echo.
echo Nexus CRM is starting. Open http://localhost:5173
echo API: http://localhost:4000  ^|  PostgreSQL: localhost:5432
echo Close the API and Web terminals to stop the app. Stop the WSL runtime/DB separately when finished.
endlocal
exit /b 0
