# Erstellt KI-Labor.zip im Projektordner mit index.html, css/, js/ und daten/.
# Aufruf: powershell -ExecutionPolicy Bypass -File werkzeuge\zip-erstellen.ps1
# Hinweis: System.IO.Compression statt Compress-Archive, weil Compress-Archive unter
# Windows PowerShell 5.1 Backslashes in die Eintragsnamen schreibt.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$projekt = Split-Path -Parent $PSScriptRoot
$ziel = Join-Path $projekt 'KI-Labor.zip'
if (Test-Path $ziel) { Remove-Item $ziel -Force }

$zip = [System.IO.Compression.ZipFile]::Open($ziel, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($teil in 'index.html', 'css', 'js', 'daten') {
        $pfad = Join-Path $projekt $teil
        if (-not (Test-Path $pfad)) { throw "Fehlt: $pfad" }
        $dateien = if (Test-Path $pfad -PathType Leaf) { @(Get-Item $pfad) } else { Get-ChildItem $pfad -Recurse -File }
        foreach ($d in $dateien) {
            $name = $d.FullName.Substring($projekt.Length + 1).Replace('\', '/')
            [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $d.FullName, $name, [System.IO.Compression.CompressionLevel]::Optimal)
        }
    }
}
finally {
    $zip.Dispose()
}
$mb = [math]::Round((Get-Item $ziel).Length / 1MB, 1)
Write-Output "$ziel ($mb MB)"
