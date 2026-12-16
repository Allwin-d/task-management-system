# Run from: task-management-system/
# Usage: .\scripts\commit-by-feature.ps1

Set-Location $PSScriptRoot\..

function Commit-Feature {
    param([string[]]$Paths, [string]$Message)
    git add @Paths
    git commit -m $Message
}

Commit-Feature @(
    "docker-compose.yml",
    ".env.example",
    ".vscode/settings.json"
) "chore: add Docker Compose and environment templates"

Commit-Feature @(
    "server/package.json",
    "server/tsconfig.json",
    "server/.env.example",
    "server/prisma"
) "feat(server): add Prisma schema, migrations, and seed data"

Commit-Feature @(
    "server/src"
) "feat(server): implement JWT auth, RBAC, tasks, users, and dashboard APIs"

Commit-Feature @(
    "client"
) "feat(client): add React dashboard, task management UI, and API integration"

Commit-Feature @(
    "README.md"
) "docs: add setup instructions and API documentation"

Write-Host "`nDone. Log:" -ForegroundColor Green
git log --oneline -5