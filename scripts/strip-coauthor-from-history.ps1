# Removes "Co-authored-by: ..." lines from all commits after the initial commit.
# Run from task-management-system/ in Git Bash OR PowerShell (needs git in PATH).
#
# Usage:
#   cd task-management-system
#   .\scripts\strip-coauthor-from-history.ps1
#
# If you already pushed: git push --force-with-lease origin main

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$initial = git rev-list --max-parents=0 HEAD
Write-Host "Rewriting commits after: $initial" -ForegroundColor Cyan

$filter = @'
$input | ForEach-Object {
  if ($_ -match '^\s*Co-authored-by:\s*') { return }
  $_
}
'@

# git filter-branch msg-filter must be a single command; use sed via Git Bash style
# Works in Git for Windows:
$env:FILTER_BRANCH_SQUELCH_WARNING = "1"
git filter-branch -f --msg-filter "grep -vi '^Co-authored-by:'" "$initial..HEAD"

if ($LASTEXITCODE -ne 0) {
  Write-Host "filter-branch failed. Try in Git Bash:" -ForegroundColor Yellow
  Write-Host "  FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f --msg-filter `"grep -vi '^Co-authored-by:'`" $initial..HEAD"
  exit 1
}

Write-Host "`nVerify latest commit:" -ForegroundColor Green
git log -3 --format=full
Write-Host "`nIf clean and remote exists: git push --force-with-lease origin main" -ForegroundColor Yellow