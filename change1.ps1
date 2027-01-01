# change7.ps1 - Bubble Pricing Card draft ko 21st par publish karta hai
# Usage: .\change7.ps1   (Components folder se)

$dir = Join-Path $PSScriptRoot "BubblePricingCard"
$file = "publish/bubble-pricing-card.tsx"
$demo = "publish/bubble-pricing-card.demo.tsx"
$draft = "draft:2e55301e-dc5e-4611-aedc-2a7f9bf6720c"
$description = "Melting liquid pricing card with morphing blobs, gooey drips and a monthly/yearly toggle"
$cli = "@21st-dev/cli@latest"

if (-not (Test-Path (Join-Path $dir $file))) {
    Write-Host "ERROR: Pehle change5.ps1 run karein, aur script Components folder mein rakhein." -ForegroundColor Red
    exit 1
}
Set-Location -LiteralPath $dir

Write-Host "`n1) Account" -ForegroundColor Cyan
npx -y $cli whoami

Write-Host "`n2) Pehle se publish to nahi?" -ForegroundColor Cyan
$published = (npx -y $cli components --status published) | Out-String
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: List nahi mili. Login check karein." -ForegroundColor Red
    exit 1
}
Write-Host $published
if ($published -match "bubble[ -]pricing[ -]card") {
    Write-Host "Bubble Pricing Card pehle se published hai. Dobara publish nahi kiya." -ForegroundColor Green
    exit 0
}

Write-Host "`n3) Purana draft publish" -ForegroundColor Cyan
npx -y $cli publish $file --demo $demo --draft $draft --auto --no-push --description $description
if ($LASTEXITCODE -eq 0) {
    Write-Host "Publish ho gaya." -ForegroundColor Green
    exit 0
}

Write-Host "`n4) Purana draft publish nahi hua." -ForegroundColor Yellow
$answer = Read-Host "Is account par naya draft bana kar review karein? (y/n)"
if ($answer -ne "y") { exit 1 }

# Naya draft: CLI jo review link print kare, wahi poora link kholein
npx -y $cli publish $file --demo $demo --description $description
if ($LASTEXITCODE -ne 0) {
    Write-Host "Publish complete nahi hua. Poora output bhejein." -ForegroundColor Red
    exit 1
}