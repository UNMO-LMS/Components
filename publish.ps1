# publish.ps1 - kisi bhi component ko 21st par khud publish/update karta hai
# Usage: .\publish.ps1 SnowPricingCard
#        .\publish.ps1 BubblePricingCard -Description "Naya description"
param(
    [Parameter(Mandatory = $true)][string]$Folder,
    [string]$Description
)

function Stop-WithError($text) {
    Write-Host "ERROR: $text" -ForegroundColor Red
    exit 1
}

$Folder = $Folder.Trim(".", "\", "/")
$dir = Join-Path $PSScriptRoot $Folder
$source = Join-Path $dir "$Folder.tsx"
if (-not (Test-Path $source)) { Stop-WithError "File nahi mili: $source" }

# SnowPricingCard -> snow-pricing-card
$slug = ($Folder -creplace "(?<=[a-z0-9])([A-Z])", '-$1').ToLower()
$out = Join-Path $dir "publish"
New-Item -ItemType Directory -Path $out -Force | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)

[IO.File]::WriteAllText((Join-Path $out "$slug.tsx"), [IO.File]::ReadAllText($source), $utf8)
$demoPath = Join-Path $out "$slug.demo.tsx"
if (-not (Test-Path $demoPath)) {
    $demo = @"
import $Folder from "@/components/ui/$slug";

export default function Demo() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-zinc-100 dark:bg-zinc-900">
      <$Folder />
    </div>
  );
}
"@
    [IO.File]::WriteAllText($demoPath, $demo, $utf8)
}

# Description ek dafa poochi jati hai, phir yaad rehti hai
$descFile = Join-Path $out "description.txt"
if (-not $Description -and (Test-Path $descFile)) { $Description = [IO.File]::ReadAllText($descFile).Trim() }
if (-not $Description) { $Description = Read-Host "Component ki ek line description (10+ characters)" }
if ($Description.Length -lt 10) { Stop-WithError "Description kam az kam 10 characters ki ho." }
[IO.File]::WriteAllText($descFile, $Description, $utf8)

Set-Location -LiteralPath $dir
$cli = "@21st-dev/cli@latest"

npx -y $cli whoami
if ($LASTEXITCODE -ne 0) {
    npx -y $cli login
    if ($LASTEXITCODE -ne 0) { Stop-WithError "Login fail ho gaya." }
}

# Pehle se publish hai to usi ko update karein, duplicate na bane
$json = (npx -y $cli components --status published --scope personal --json) | Out-String
if ($LASTEXITCODE -ne 0) { Stop-WithError "Components ki list nahi mili." }
try { $data = $json | ConvertFrom-Json } catch { Stop-WithError "List samajh nahi aayi:`n$json" }

function Find-Component($node) {
    if ($node -is [array]) { foreach ($item in $node) { Find-Component $item } }
    elseif ($node -is [pscustomobject]) {
        if ($node.slug -eq $slug -and $node.ref -like "component:*") { $node.ref }
        else { foreach ($p in $node.PSObject.Properties) { Find-Component $p.Value } }
    }
}
$existing = @(Find-Component $data) | Select-Object -First 1

$publishArgs = @("publish", "publish/$slug.tsx", "--demo", "publish/$slug.demo.tsx",
                 "--description", $Description, "--auto")
if ($existing) {
    Write-Host "Update ho raha hai: $existing" -ForegroundColor Cyan
    $publishArgs += @("--component", $existing)
}
else {
    Write-Host "Naya component publish ho raha hai: $slug" -ForegroundColor Cyan
}

npx -y $cli @publishArgs
if ($LASTEXITCODE -ne 0) { Stop-WithError "Publish fail hua. Check: npx -y $cli components --status all" }
Write-Host "Publish ho gaya: $Folder" -ForegroundColor Green