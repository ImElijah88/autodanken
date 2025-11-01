param(
    [string]$Prompt
)

Set-StrictMode -Version Latest

$scriptDir = $PSScriptRoot
$envPath = Join-Path $scriptDir ".env"

if (-not (Test-Path $envPath)) {
    Write-Error "Missing .env file at $envPath. Create it before running."
    exit 1
}

# Load key=value pairs from .env into the current PowerShell process.
Get-Content $envPath |
    Where-Object { $_ -and ($_ -notmatch '^\s*#') } |
    ForEach-Object {
        if ($_ -match '^\s*([^=]+?)\s*=\s*(.*)\s*$') {
            $name = $matches[1]
            $value = $matches[2]
            [Environment]::SetEnvironmentVariable($name, $value, 'Process')
        }
    }

$venvPython = Join-Path $scriptDir ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPython)) {
    Write-Error "Python virtual environment not found at .venv. Run python -m venv .venv first."
    exit 1
}

$argsList = @((Join-Path $scriptDir "tri_team.py"))
if ($Prompt) {
    $argsList += $Prompt
}

& $venvPython $argsList
