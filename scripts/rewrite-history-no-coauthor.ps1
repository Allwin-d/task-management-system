# Rewrites local git history to remove Co-authored-by lines (Cursor/Grok agent).
# Run inside task-management-system/

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$root = git rev-list --max-parents=0 HEAD
Write-Host "Rewriting commits: $root..HEAD" -ForegroundColor Cyan

$env:FILTER_BRANCH_SQUELCH_WARNING = "1"
# Requires Git for Windows (grep in PATH)
git filter-branch -f --msg-filter "grep -vi '^Co-authored-by:'" "$root..HEAD"

Write-Host "`nLatest commits:" -ForegroundColor Green
git log -5 --format="%h %s%n%b---"

Write-Host "Enable local hook: git config core.hooksPath .githooks" -ForegroundColor Yellow
Write-Host "If already pushed: git push --force-with-lease origin main" -ForegroundColor Yellow