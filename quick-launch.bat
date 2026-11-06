@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul || (echo Node.js 22+ is required.& exit /b 1)
where npm >nul 2>nul || (echo npm is required.& exit /b 1)
where wsl.exe >nul 2>nul || (echo WSL2 is required for Docker Compose.& exit /b 1)
node -e "if (+process.versions.node.split('.')[0] < 22) process.exit(1)" || (echo Node.js 22+ is required.& exit /b 1)

if not exist "src\backend\.env" (
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('src/backend/.env.example','utf8');s=s.replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+c.randomBytes(32).toString('hex'));fs.writeFileSync('src/backend/.env',s)" || exit /b 1
  echo Created src\backend\.env with a local JWT secret.
)

echo Starting PostgreSQL through WSL2 Docker Compose...
echo Starting the default WSL distro...
for /f "delims=" %%I in ('wsl.exe --exec wslpath -a "%CD%"') do set "WSL_ROOT=%%I"
if not defined WSL_ROOT (echo Could not translate the repository path for WSL2.& exit /b 1)
echo Opening a WSL2 terminal. Keep it open while Nexus CRM is running.
start "Nexus CRM WSL2 Runtime" wsl.exe --cd "%WSL_ROOT%" -- bash -lc "echo 'Nexus CRM is using Docker in this WSL distro. Keep this terminal open while the CRM is running.'; exec bash"
echo Waiting for the Docker engine in WSL2...
wsl.exe --user root --cd "%WSL_ROOT%" -- bash -lc "if ! docker info >/dev/null 2>&1; then if [ -d /run/systemd/system ] && command -v systemctl >/dev/null 2>&1; then systemctl start docker.service >/dev/null 2>&1 || true; elif [ -x /etc/init.d/docker ] && command -v service >/dev/null 2>&1; then service docker start >/dev/null 2>&1 || true; fi; fi"
wsl.exe --cd "%WSL_ROOT%" -- bash -lc "for i in {1..45}; do docker info >/dev/null 2>&1 && exit 0; sleep 1; done; echo 'Docker engine is not available.' >&2; exit 1"
if errorlevel 1 (echo Start Docker Desktop with WSL integration, or ensure the Docker service is running in your WSL distro.& exit /b 1)
wsl.exe --cd "%WSL_ROOT%" -- docker compose up -d db || exit /b 1
wsl.exe --cd "%WSL_ROOT%" -- bash -lc "for i in {1..60}; do docker compose exec -T db pg_isready -U crm -d edu_crm && exit 0; sleep 1; done; exit 1" || (echo PostgreSQL did not become ready.& exit /b 1)
echo Checking that Windows can reach PostgreSQL on localhost:5432...
for /L %%I in (1,1,20) do (
  node --env-file=src/backend/.env -e "const u=new URL(process.env.DATABASE_URL);const s=require('node:net').connect(Number(u.port||5432),u.hostname);s.setTimeout(1000,()=>{s.destroy();process.exit(1)});s.once('connect',()=>{s.destroy();process.exit(0)});s.once('error',()=>process.exit(1))" && goto db_port_ready
  timeout /t 1 /nobreak >nul
)
echo PostgreSQL is running in WSL, but Windows cannot reach localhost:5432. Check Docker port publishing and WSL localhost forwarding.
exit /b 1
:db_port_ready

if not exist "src\backend\node_modules" (
  call npm --prefix src\backend ci
  if errorlevel 1 exit /b 1
)
if not exist "src\frontend\node_modules" (
  call npm --prefix src\frontend ci
  if errorlevel 1 exit /b 1
)

call npm --prefix src\backend run db:migrate
if errorlevel 1 exit /b 1
set "ALLOW_DEMO_SEED=true"
call npm --prefix src\backend run db:seed
if errorlevel 1 exit /b 1

start "Nexus CRM API" /D "%~dp0src\backend" cmd /k "npm run dev"
start "Nexus CRM Web" /D "%~dp0src\frontend" cmd /k "npm run dev"
echo CRM is starting. Open http://localhost:5173
echo Demo logins (password for each: synthetic-demo-password):
echo   Admin:     admin@demo.vn
echo   Manager:   manager@demo.vn
echo   Counselor: tvv@demo.vn
endlocal
