$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$repo = "jabulang/jabu"
$dir = if ($env:JABU_INSTALL) { $env:JABU_INSTALL } else { Join-Path $env:USERPROFILE ".jabu" }
$bin = Join-Path $dir "bin"

[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

# github.com/<repo>/releases/latest answers with a redirect to .../releases/tag/v1.2.3. Unlike the
# GitHub API, it has no limit of requests per hour, so everyone behind the same IP can install.
function Get-LatestTag {
    try {
        $request = [System.Net.WebRequest]::Create("https://github.com/$repo/releases/latest")
        $request.AllowAutoRedirect = $false
        $request.UserAgent = "jabu-installer"
        $response = $request.GetResponse()
        $location = $response.Headers["Location"]
        $response.Close()
        if ($location -match "/releases/tag/([^/?#]+)") { return $Matches[1] }
    } catch { }
    try {
        return (Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest").tag_name
    } catch { }
    return $null
}

$tag = Get-LatestTag
if (-not $tag) { throw "Could not find the latest Jabu version. Check your internet and try again." }
$version = $tag.TrimStart("v")
$download = "https://github.com/$repo/releases/download/$tag/jabu-$version-windows-x86_64.zip"
$current = $env:JABU_CURRENT
if ($current -eq $version) {
    Write-Host "Jabu $version is already the latest version"
    return
}

if ($current) {
    Write-Host "Updating Jabu $current to $version..."
} else {
    Write-Host "Installing Jabu $version..."
}

$tmp = Join-Path $env:TEMP ("jabu-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
    Invoke-WebRequest -Uri $download -OutFile (Join-Path $tmp "jabu.zip") -UseBasicParsing
    Expand-Archive -Path (Join-Path $tmp "jabu.zip") -DestinationPath $tmp
    $source = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1

    New-Item -ItemType Directory -Force -Path $bin | Out-Null

    # A running jabu.exe (jabu update) can't be deleted, but it can be renamed.
    # It is left as jabu.old-*.exe and removed by the next install.
    Get-ChildItem -Path $bin -Filter "jabu.old-*.exe" | Remove-Item -Force -ErrorAction SilentlyContinue
    $exe = Join-Path $bin "jabu.exe"
    if (Test-Path $exe) { Rename-Item -Path $exe -NewName ("jabu.old-" + [guid]::NewGuid() + ".exe") }
    Get-ChildItem -Path $bin | Where-Object { $_.Name -notlike "jabu.old-*.exe" } | Remove-Item -Recurse -Force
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

# Smart App Control (Windows 11) blocks programs without a digital signature, Jabu included.
$sac = (Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy" -Name VerifiedAndReputablePolicyState -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState
if ($sac -eq 1) {
    Write-Host ""
    Write-Host "Attention: Smart App Control is on, and it will block jabu.exe and the programs it builds." -ForegroundColor Yellow
    Write-Host "Turn it off in: Windows Security > App & browser control > Smart App Control settings > Off" -ForegroundColor Yellow
}

if ($current) {
    Write-Host "Jabu was updated to $version"
    return
}

Write-Host ""
Write-Host "Jabu $version was installed in $bin"
Write-Host ""
Write-Host "Try it:"
Write-Host "  jabu run `"$bin\examples\hello.jabu`""
