<#
.SYNOPSIS
    Starts / stops the local static server for the Lifebuoy ABA site.

    http://127.0.0.1:4174/  ->  lifebuoyaba (static clone)

    Only ONE Node server for this site may run. Other Node servers
    (e.g. the Book engine on port 4173) are never touched.
#>
param(
    [Parameter(Position = 0)]
    [ValidateSet('start', 'stop', 'status')]
    [string]$Action = 'start'
)

$ProgressPreference = 'SilentlyContinue'
$ErrorActionPreference = 'Continue'

$Root   = Split-Path -Parent $PSScriptRoot
$Serve  = Join-Path $Root 'serve.js'
$Port   = 4174
$Url    = "http://127.0.0.1:$Port/"
$Pages  = @('', 'about.html', 'services.html', 'qba-courses.html', 'contact.html')

function Fail([string]$Message) {
    Write-Host "[ERROR] $Message" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path -LiteralPath $Serve)) { Fail "Missing file: $Serve" }
$Node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $Node) { Fail 'node.exe not found on PATH' }

function Test-Port([int]$P) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $r = $client.BeginConnect('127.0.0.1', $P, $null, $null)
        if ($r.AsyncWaitHandle.WaitOne(700)) { $client.EndConnect($r); return $true }
        return $false
    } catch { return $false } finally { $client.Close() }
}

function Wait-ForPort([int]$P, [int]$TimeoutSec) {
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        if (Test-Port $P) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Get-OurProcesses {
    $all = @(Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {
        $_.CommandLine -and $_.CommandLine.Contains($Serve)
    })
    return @($all)
}

function Wait-ForExit([array]$Processes, [int]$TimeoutSec) {
    $ids = @($Processes | ForEach-Object { $_.ProcessId })
    if ($ids.Count -eq 0) { return $true }
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        $alive = @(Get-Process -Id $ids -ErrorAction SilentlyContinue)
        if ($alive.Count -eq 0) { return $true }
        Start-Sleep -Milliseconds 400
    }
    return $false
}

function Get-HttpStatus([string]$U) {
    try {
        $r = Invoke-WebRequest -Uri $U -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
        return [int]$r.StatusCode
    } catch {
        if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }
        return 0
    }
}

function Stop-OurServer {
    $procs = Get-OurProcesses
    if ($procs.Count -eq 0) {
        Write-Host '[STOP] Lifebuoy ABA server already stopped'
    } else {
        Write-Host '[STOP] stopping Lifebuoy ABA server...'
        foreach ($p in $procs) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
        if (-not (Wait-ForExit $procs 15)) {
            Write-Host '[WARNING] some server processes are still running' -ForegroundColor Yellow
        } else {
            Write-Host '[STOP] server stopped'
        }
    }
    Write-Host ("[STOP] port {0} = {1}" -f $Port, (Test-Port $Port))
}

function Start-OurServer {
    $procs = Get-OurProcesses
    if ($procs.Count -gt 0 -and (Test-Port $Port)) {
        Write-Host '[START] server already running'
    } else {
        if (Test-Port $Port) {
            Fail "port $Port is occupied by another process; not touching it"
        }
        Write-Host "[START] launching static server on port $Port ..."
        Start-Process -FilePath $Node -ArgumentList @("`"$Serve`"", "$Port") `
            -WorkingDirectory $Root -WindowStyle Hidden | Out-Null
        if (-not (Wait-ForPort $Port 30)) { Fail "server did not listen on port $Port" }
        Write-Host '[START] port ready'
    }

    $failed = 0
    foreach ($page in $Pages) {
        $code = 0
        for ($i = 1; $i -le 2 -and $code -ne 200; $i++) {
            $code = Get-HttpStatus ($Url + $page)
            if ($code -ne 200) { Start-Sleep -Seconds 1 }
        }
        $label = if ($code -eq 200) { 'OK' } else { 'FAIL' }
        Write-Host ("[{0}] {1}{2} => HTTP {3}" -f $label, $Url, $page, $code)
        if ($code -ne 200) { $failed++ }
    }

    Write-Host ''
    Write-Host '=================================================='
    if ($failed -eq 0) {
        Write-Host '  LIFEBUOY ABA SITE IS UP' -ForegroundColor Green
        Write-Host "  $Url"
        Write-Host '  Stop with: stop-local.bat'
    } else {
        Write-Host "  START INCOMPLETE - $failed page(s) did not return HTTP 200" -ForegroundColor Red
    }
    Write-Host '=================================================='
    if ($failed -eq 0) { exit 0 } else { exit 1 }
}

function Show-Status {
    Write-Host '== Processes =='
    $procs = Get-OurProcesses
    if ($procs.Count -eq 0) { Write-Host '  none' } else {
        $procs | Select-Object ProcessId, Name, CommandLine | Format-List | Out-Host
    }
    Write-Host ("== Port {0} = {1}" -f $Port, (Test-Port $Port))
    Write-Host '== Pages =='
    foreach ($page in $Pages) {
        Write-Host ("  {0,-20} HTTP {1}" -f ($Url + $page), (Get-HttpStatus ($Url + $page)))
    }
}

switch ($Action.ToLowerInvariant()) {
    'start'  { Start-OurServer }
    'stop'   { Stop-OurServer }
    'status' { Show-Status }
}
