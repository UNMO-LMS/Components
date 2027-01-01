# change3.ps1 - UNMO-LMS par repo banata hai aur Components folder push karta hai
# Usage: .\change3.ps1            (Private repo)
#        .\change3.ps1 -Public    (Public repo, sirf nayi repo banate waqt)
param(
    [string]$RepoName = "Components",
    [string]$Message = "Update components $(Get-Date -Format 'yyyy-MM-dd HH:mm')",
    [switch]$Public
)

$owner = "UNMO-LMS"
$fullName = "$owner/$RepoName"
$url = "https://github.com/$fullName.git"

function Stop-WithError($text) {
    Write-Host "ERROR: $text" -ForegroundColor Red
    exit 1
}

if (-not $PSScriptRoot) { Stop-WithError "Script ko file ke tor par run karein." }
Set-Location -LiteralPath $PSScriptRoot

# 1) Git aur GitHub CLI
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Stop-WithError "Git install nahi hai: https://git-scm.com/download/win"
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Stop-WithError "GitHub CLI install karein: https://cli.github.com"
    }
    winget install --id GitHub.cli -e
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
                [Environment]::GetEnvironmentVariable("Path", "User")
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
        Stop-WithError "PowerShell band karke dobara kholein, phir script run karein."
    }
}

# 2) UNMO-LMS account se login
$login = gh api user --jq .login 2>$null
if ($login -ne $owner) {
    gh auth switch --hostname github.com --user $owner 2>$null
    $login = gh api user --jq .login 2>$null
}
if ($login -ne $owner) {
    Write-Host "Browser mein $owner account se login karein." -ForegroundColor Cyan
    gh auth login --hostname github.com --git-protocol https --web
    $login = gh api user --jq .login 2>$null
}
if ($login -ne $owner) { Stop-WithError "Login '$login' hai, '$owner' chahiye." }
gh auth setup-git --hostname github.com
if ($LASTEXITCODE -ne 0) { Stop-WithError "Git login setup fail ho gaya." }

# 3) Alag .git wale sub-folders check
$nested = Get-ChildItem -Directory | Where-Object { Test-Path (Join-Path $_.FullName ".git") }
if ($nested) {
    Stop-WithError "In folders mein alag .git hai: $($nested.Name -join ', ')."
}

# 4) .gitignore aur README
$ignore = @("node_modules/", "dist/", ".env", ".env.*", "*.log", ".DS_Store", "Thumbs.db")
$current = @()
if (Test-Path .gitignore) { $current = @(Get-Content .gitignore) }
$missing = @($ignore | Where-Object { $current -notcontains $_ })
if ($missing.Count -gt 0) {
    Add-Content -Path .gitignore -Value (@("") + $missing) -Encoding ascii
}
if (-not (Test-Path README.md)) {
    @("# Components", "", "- BubblePricingCard", "- PricingCard") |
        Set-Content -Path README.md -Encoding ascii
}

# 5) Local repo aur commit
if (-not (Test-Path .git)) {
    git init
    if ($LASTEXITCODE -ne 0) { Stop-WithError "git init fail ho gaya." }
    git symbolic-ref HEAD refs/heads/main
}
if (-not (git config user.name))  { git config user.name $owner }
if (-not (git config user.email)) { git config user.email (Read-Host "GitHub email likhein") }

git add -A
if ($LASTEXITCODE -ne 0) { Stop-WithError "git add fail ho gaya." }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
    git commit -m $Message
    if ($LASTEXITCODE -ne 0) { Stop-WithError "Commit fail ho gaya." }
}

# 6) GitHub repo
$hasOrigin = @(git remote) -contains "origin"
$originUrl = ""
if ($hasOrigin) { $originUrl = git remote get-url origin }

gh repo view $fullName *> $null
if ($LASTEXITCODE -ne 0) {
    $visibility = "--private"
    if ($Public) { $visibility = "--public" }
    gh repo create $fullName $visibility
    if ($LASTEXITCODE -ne 0) { Stop-WithError "Repo nahi bani." }
}
elseif ($originUrl -ne $url) {
    $answer = Read-Host "$fullName pehle se hai. Is mein push karein? (y/n)"
    if ($answer -ne "y") { Stop-WithError "Dusra naam dein: .\change3.ps1 -RepoName NayaNaam" }
}

if ($hasOrigin) { git remote set-url origin $url }
else { git remote add origin $url }

# 7) Push
$branch = git branch --show-current
if (-not $branch) { Stop-WithError "Koi branch checkout nahi hai." }

git ls-remote --exit-code --heads origin $branch | Out-Null
$remoteCheck = $LASTEXITCODE
if ($remoteCheck -eq 0) {
    git pull --rebase origin $branch
    if ($LASTEXITCODE -ne 0) {
        git rebase --abort
        Stop-WithError "GitHub aur local code mein conflict hai."
    }
}
elseif ($remoteCheck -ne 2) {
    Stop-WithError "Repo tak access nahi hua."
}

git push -u origin $branch
if ($LASTEXITCODE -ne 0) { Stop-WithError "Push fail ho gaya." }

Write-Host "Done! https://github.com/$fullName" -ForegroundColor Green