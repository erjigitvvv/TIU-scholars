$ErrorActionPreference = "Stop"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Docker Desktop is not installed or 'docker' is not in PATH." -ForegroundColor Red
    Write-Host "Install Docker Desktop for Windows (https://www.docker.com/products/docker-desktop/), start it, then re-run: npm run db:docker:connect" -ForegroundColor Yellow
    exit 1
}

Write-Host "1/5 Starting Docker PostgreSQL & pgAdmin containers..." -ForegroundColor Cyan
docker compose up -d

$pgUrl = "postgresql://tiu_admin:tiu_secret_2026@localhost:5432/tiu_scholars?schema=public"
$env:DATABASE_URL = $pgUrl

Write-Host "2/5 Updating .env with Docker DATABASE_URL..." -ForegroundColor Cyan
$envFile = ".env"
if (Test-Path $envFile) {
    $lines = Get-Content $envFile | Where-Object { $_ -notmatch '^DATABASE_URL=' }
    $lines += "DATABASE_URL=`"$pgUrl`""
    Set-Content -Path $envFile -Value $lines -Encoding UTF8
} else {
    Set-Content -Path $envFile -Value "DATABASE_URL=`"$pgUrl`"" -Encoding UTF8
}

Write-Host "3/5 Switching Prisma schema to PostgreSQL and pushing tables..." -ForegroundColor Cyan
Copy-Item "prisma\schema.prisma" "prisma\schema.sqlite.bak.prisma" -Force
Copy-Item "prisma\schema.postgres.prisma" "prisma\schema.prisma" -Force
npx prisma db push --skip-generate

Write-Host "4/5 Migrating all existing SQLite data to PostgreSQL..." -ForegroundColor Cyan
python scripts/migrate-sqlite-to-postgres.py

Write-Host "5/5 Generating Prisma Client for PostgreSQL..." -ForegroundColor Cyan
npx prisma generate

Write-Host "`nDONE! Docker PostgreSQL is connected. Restart Next.js & Django dev servers." -ForegroundColor Green
