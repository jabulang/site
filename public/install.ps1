$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$repo = "jabulang/jabu"
$dir = if ($env:JABU_INSTALL) { $env:JABU_INSTALL } else { Join-Path $env:USERPROFILE ".jabu" }
$bin = Join-Path $dir "bin"

$release = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest"
$asset = $release.assets | Where-Object { $_.name -like "*windows-x86_64.zip" } | Select-Object -First 1
if (-not $asset) { throw "No Windows download was found in the latest Jabu release." }

Write-Host "Installing Jabu $($release.tag_name)..."

$tmp = Join-Path $env:TEMP ("jabu-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
    Invoke-WebRequest -Uri $asset.browser_download_url -OutFile (Join-Path $tmp "jabu.zip")
    Expand-Archive -Path (Join-Path $tmp "jabu.zip") -DestinationPath $tmp
    $source = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1

    if (Test-Path $bin) { Remove-Item -Recurse -Force $bin }
    New-Item -ItemType Directory -Force -Path $bin | Out-Null
    Copy-Item -Recurse -Path (Join-Path $source.FullName "*") -Destination $bin
}
finally {
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $userPath) { $userPath = "" }
if (($userPath -split ";") -notcontains $bin) {
    [Environment]::SetEnvironmentVariable("Path", ($userPath.TrimEnd(";") + ";" + $bin).TrimStart(";"), "User")
}
if (($env:Path -split ";") -notcontains $bin) { $env:Path += ";$bin" }

Write-Host ""
Write-Host "Jabu $($release.tag_name) was installed in $bin"
Write-Host ""
Write-Host "Try it:"
Write-Host "  jabu run `"$bin\examples\hello.jabu`""
