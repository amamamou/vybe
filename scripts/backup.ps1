
$ErrorActionPreference = "Stop"

$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"

# Nouveau dossier de sauvegardes, sans toucher a backups/
$backupDir = Join-Path $PSScriptRoot "..\vybe-backup-tests"
$backupDir = [System.IO.Path]::GetFullPath($backupDir)

New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

# Trouver le Pod PostgreSQL
$pod = kubectl get pods -n vybe -l app=postgres -o jsonpath="{.items[0].metadata.name}"

if (-not $pod) {
    throw "PostgreSQL Pod introuvable."
}

$remoteFile = "/tmp/vybe_backup_$timestamp.dump"
$backupFile = Join-Path $backupDir "vybe_$timestamp.dump"

Write-Host "Creation du backup..."

kubectl exec -n vybe $pod -- pg_dump -U vybe -d vybe_db -Fc -f $remoteFile

if ($LASTEXITCODE -ne 0) {
    throw "Echec de pg_dump."
}

Write-Host "Copie du backup vers Windows..."

kubectl cp "vybe/$($pod):$remoteFile" $backupFile

if ($LASTEXITCODE -ne 0) {
    throw "Echec de la copie."
}

kubectl exec -n vybe $pod -- rm -f $remoteFile

Write-Host "Backup cree avec succes : $backupFile"
