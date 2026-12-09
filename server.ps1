param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DbDir = Join-Path $RootDir "db"
$DbFile = Join-Path $DbDir "registrations.json"

if (-not (Test-Path $DbDir)) {
    New-Item -ItemType Directory -Path $DbDir | Out-Null
}
if (-not (Test-Path $DbFile)) {
    "[]" | Set-Content -Path $DbFile -Encoding UTF8
}

$OrganizerUser = "admin@robofiesta"
$OrganizerKey = "robo2026"
$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".webmanifest" = "application/manifest+json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".ico"  = "image/x-icon"
}

function Read-Db {
    $raw = Get-Content -Path $DbFile -Raw -Encoding UTF8
    if ([string]::IsNullOrWhiteSpace($raw)) { return @() }
    $parsed = $raw | ConvertFrom-Json
    if ($null -eq $parsed) { return @() }
    if ($parsed -is [System.Array]) { return @($parsed) }
    return @($parsed)
}

function Write-Db($items) {
    $arr = @($items)
    $json = ConvertTo-Json -InputObject $arr -Depth 6
    if ($arr.Count -eq 0) { $json = "[]" }
    elseif ($arr.Count -eq 1 -and -not $json.TrimStart().StartsWith("[")) {
        $json = "[" + $json + "]"
    }
    $tmp = "$DbFile.tmp"
    [System.IO.File]::WriteAllText($tmp, $json, [System.Text.Encoding]::UTF8)
    Move-Item -Path $tmp -Destination $DbFile -Force
}

function Send-Json($res, [int]$statusCode, $obj) {
    $res.StatusCode = $statusCode
    $res.ContentType = "application/json; charset=utf-8"
    $res.Headers.Add("Cache-Control", "no-store")
    $json = $obj | ConvertTo-Json -Depth 6
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
    $res.Close()
}

$listener = $null
$selectedPort = $Port
for ($p = $Port; $p -le ($Port + 10); $p++) {
    $tryListener = New-Object System.Net.HttpListener
    $tryListener.Prefixes.Add("http://localhost:$p/")
    try {
        $tryListener.Start()
        $listener = $tryListener
        $selectedPort = $p
        break
    } catch {
        $tryListener.Close()
    }
}

if ($null -eq $listener) {
    Write-Error "Could not bind to any port between $Port and $($Port + 10)."
    exit 1
}

Write-Host "RoboFiesta server running at http://localhost:$selectedPort/"
Write-Host "Database file: $DbFile"
Write-Host "Press Ctrl+C to stop."

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        try {
            $path = $req.Url.AbsolutePath
            $method = $req.HttpMethod.ToUpperInvariant()

            if ($path -eq "/api/health" -and $method -eq "GET") {
                $rows = Read-Db
                Send-Json $res 200 @{ ok = $true; database = "db/registrations.json"; count = $rows.Count }
                continue
            }

            if ($path -eq "/api/organizer/login" -and $method -eq "POST") {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $data = ($reader.ReadToEnd()) | ConvertFrom-Json
                $u = if ($data.username) { $data.username.Trim().ToLowerInvariant() } else { "" }
                $p = if ($data.passkey) { $data.passkey.Trim() } else { "" }
                if (($u -eq $OrganizerUser -or $u -eq "organizer") -and $p -eq $OrganizerKey) {
                    Send-Json $res 200 @{ ok = $true; role = "organizer"; username = $OrganizerUser }
                } else {
                    Send-Json $res 401 @{ error = "Invalid organizer credentials." }
                }
                continue
            }

            if ($path -eq "/api/stats" -and $method -eq "GET") {
                $rows = Read-Db
                $counts = @{}
                foreach ($r in $rows) {
                    if ($r.status -eq "Cancelled") { continue }
                    foreach ($ev in $r.events) {
                        if (-not $counts.ContainsKey($ev)) { $counts[$ev] = 0 }
                        $counts[$ev]++
                    }
                }
                Send-Json $res 200 @{ totalRegistrations = $rows.Count; byEvent = $counts }
                continue
            }

            if ($path -eq "/api/registrations") {
                if ($method -eq "GET") {
                    $key = $req.Headers["X-Organizer-Key"]
                    if ([string]::IsNullOrWhiteSpace($key)) { $key = $req.QueryString["key"] }
                    if ($key -ne $OrganizerKey) {
                        Send-Json $res 401 @{ error = "Invalid organizer passkey." }
                        continue
                    }
                    $rows = Read-Db
                    Send-Json $res 200 @{ registrations = @($rows) }
                    continue
                }

                if ($method -eq "POST") {
                    $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                    $body = $reader.ReadToEnd()
                    $data = $body | ConvertFrom-Json

                    if ([string]::IsNullOrWhiteSpace($data.fullName) -or
                        [string]::IsNullOrWhiteSpace($data.email) -or
                        [string]::IsNullOrWhiteSpace($data.phone) -or
                        [string]::IsNullOrWhiteSpace($data.college) -or
                        $null -eq $data.events -or $data.events.Count -eq 0) {
                        Send-Json $res 400 @{ error = "Missing required registration fields." }
                        continue
                    }

                    if ($data.email -notmatch "^[^@\s]+@[^@\s]+\.[^@\s]+$") {
                        Send-Json $res 400 @{ error = "Invalid email format." }
                        continue
                    }

                    $digits = ($data.phone -replace "\D", "")
                    if ($digits.Length -lt 10 -or $digits.Length -gt 13) {
                        Send-Json $res 400 @{ error = "Phone number must have 10 to 13 digits." }
                        continue
                    }

                    $rows = New-Object System.Collections.ArrayList
                    foreach ($item in (Read-Db)) { [void]$rows.Add($item) }

                    $rand = Get-Random -Minimum 1000 -Maximum 9999
                    $regId = "RF26-$rand"
                    while ($rows | Where-Object { $_.id -eq $regId }) {
                        $rand = Get-Random -Minimum 1000 -Maximum 9999
                        $regId = "RF26-$rand"
                    }

                    $cityVal = if ($data.city) { $data.city.Trim() } else { "" }
                    $teamNameVal = if ($data.teamName) { $data.teamName.Trim() } else { "Solo Entry" }
                    $teamSizeVal = if ($data.teamSize) { [int]$data.teamSize } else { 1 }
                    $teammatesVal = if ($data.teammates) { @($data.teammates) } else { @() }
                    $hardwareVal = if ($data.hardwareNote) { $data.hardwareNote.Trim() } else { "" }

                    $record = [PSCustomObject]@{
                        id           = $regId
                        fullName     = $data.fullName.Trim()
                        email        = $data.email.Trim().ToLowerInvariant()
                        phone        = $digits
                        college      = $data.college.Trim()
                        city         = $cityVal
                        teamName     = $teamNameVal
                        teamSize     = $teamSizeVal
                        teammates    = $teammatesVal
                        events       = @($data.events)
                        hardwareNote = $hardwareVal
                        status       = "Confirmed"
                        createdAt    = (Get-Date).ToString("o")
                    }

                    [void]$rows.Add($record)
                    Write-Db $rows.ToArray()
                    Send-Json $res 201 @{ ok = $true; registration = $record }
                    continue
                }

                if ($method -eq "PATCH") {
                    $key = $req.Headers["X-Organizer-Key"]
                    if ($key -ne $OrganizerKey) {
                        Send-Json $res 401 @{ error = "Unauthorized" }
                        continue
                    }
                    $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                    $data = ($reader.ReadToEnd()) | ConvertFrom-Json
                    $rows = @(Read-Db)
                    $updated = $null
                    foreach ($r in $rows) {
                        if ($r.id -eq $data.id) {
                            $r.status = $data.status
                            $updated = $r
                        }
                    }
                    if ($null -eq $updated) {
                        Send-Json $res 404 @{ error = "Registration ID not found" }
                        continue
                    }
                    Write-Db $rows
                    Send-Json $res 200 @{ ok = $true; registration = $updated }
                    continue
                }

                if ($method -eq "DELETE") {
                    $key = $req.Headers["X-Organizer-Key"]
                    if ($key -ne $OrganizerKey) {
                        Send-Json $res 401 @{ error = "Unauthorized" }
                        continue
                    }
                    $id = $req.QueryString["id"]
                    $rows = @(Read-Db | Where-Object { $_.id -ne $id })
                    Write-Db $rows
                    Send-Json $res 200 @{ ok = $true }
                    continue
                }
            }

            if ($path -eq "/api/registrations/export" -and $method -eq "GET") {
                $key = $req.Headers["X-Organizer-Key"]
                if ([string]::IsNullOrWhiteSpace($key)) { $key = $req.QueryString["key"] }
                if ($key -ne $OrganizerKey) {
                    Send-Json $res 401 @{ error = "Invalid organizer passkey." }
                    continue
                }
                $rows = Read-Db
                $sb = New-Object System.Text.StringBuilder
                [void]$sb.AppendLine("ID,FullName,Email,Phone,College,City,TeamName,TeamSize,Events,Status,CreatedAt")
                foreach ($r in $rows) {
                    $evStr = ($r.events -join "; ") -replace '"', '""'
                    $line = '"{0}","{1}","{2}","{3}","{4}","{5}","{6}",{7},"{8}","{9}","{10}"' -f `
                        ($r.id -replace '"','""'), `
                        ($r.fullName -replace '"','""'), `
                        ($r.email -replace '"','""'), `
                        ($r.phone -replace '"','""'), `
                        ($r.college -replace '"','""'), `
                        ($r.city -replace '"','""'), `
                        ($r.teamName -replace '"','""'), `
                        $r.teamSize, `
                        $evStr, `
                        ($r.status -replace '"','""'), `
                        ($r.createdAt -replace '"','""')
                    [void]$sb.AppendLine($line)
                }
                $res.StatusCode = 200
                $res.ContentType = "text/csv; charset=utf-8"
                $res.Headers.Add("Content-Disposition", "attachment; filename=robofiesta-registrations.csv")
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($sb.ToString())
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
                $res.Close()
                continue
            }

            # Static file serving
            $relPath = if ($path -eq "/") { "index.html" } else { $path.TrimStart("/") -replace "/", "\" }
            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $relPath))
            if (-not $fullPath.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
                $res.StatusCode = 403
                $res.Close()
                continue
            }
            if ((Test-Path $fullPath) -and -not (Get-Item $fullPath).PSIsContainer) {
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
                $res.ContentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                $res.StatusCode = 200
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
                $res.Close()
            } else {
                $res.StatusCode = 404
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
                $res.Close()
            }
        } catch {
            try {
                Send-Json $res 500 @{ error = $_.Exception.Message }
            } catch {
                try { $res.Close() } catch {}
            }
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
