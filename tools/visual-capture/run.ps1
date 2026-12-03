param(
    [Parameter(Mandatory=$true)][string]$Scenario,
    [Parameter(Mandatory=$true)][string]$OutputDirectory
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$target = [IO.Path]::GetFullPath((Join-Path $root $OutputDirectory))
if (-not $target.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Output must be inside the repository' }
$scenarioFile = (Resolve-Path (Join-Path $root $Scenario)).Path
if (-not $scenarioFile.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Scenario must be inside the repository' }
New-Item -ItemType Directory -Force -Path $target | Out-Null
$image = 'security-vibe-coding-visual-capture:latest'
$imageId = docker image inspect $image --format '{{.Id}}'
if ($LASTEXITCODE -ne 0) { throw 'Finman visual capture image is unavailable' }
Write-Host "Visual capture image: $imageId"
docker run --rm --network vibetesting-clicon_app_network --shm-size 1g --env "VISUAL_IMAGE_ID=$imageId" --mount "type=bind,source=$root,target=/workspace,readonly" --mount "type=bind,source=$target,target=/output" --entrypoint node $image /workspace/tools/visual-capture/capture.cjs $Scenario
if ($LASTEXITCODE -ne 0) { throw 'Visual capture failed' }
