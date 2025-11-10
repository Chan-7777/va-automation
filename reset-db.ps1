Write-Host "Stopping backend server..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "*hedgefunds*" } | Stop-Process -Force
Start-Sleep -Seconds 2

Write-Host "Removing database..." -ForegroundColor Yellow
Remove-Item -Path "data\database.sqlite" -Force -ErrorAction SilentlyContinue

Write-Host "Recreating empty database..." -ForegroundColor Green
npm run db:migrate

Write-Host "`nDatabase reset complete! Start the server with: npm run dev:server" -ForegroundColor Green
