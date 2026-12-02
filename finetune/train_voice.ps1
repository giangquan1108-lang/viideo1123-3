# Fine-tune LoRA VieNeu-TTS v3 Turbo cho MOT giong.
# Chay tu thu muc goc du an:
#   .\finetune\train_voice.ps1 -Speaker cuong -Name "Cường tỏi" -RefClip giong\cuong\cuong_mau_1.wav
#
# Dau vao:  finetune\<Speaker>\metadata.csv (file_name|text) + audio trong giong\<Speaker>\
# Dau ra:   finetune\output\<Speaker>\merged   (dung: Vieneu(mode="v3turbo", backbone_repo=...))
param(
    [Parameter(Mandatory)] [string] $Speaker,
    [Parameter(Mandatory)] [string] $Name,
    [Parameter(Mandatory)] [string] $RefClip,
    [double] $Epochs = 3,
    [int] $Rank = 16
)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:PYTHONIOENCODING = "utf-8"
$env:HF_HUB_DISABLE_PROGRESS_BARS = "1"
$py = ".venv\Scripts\python.exe"
$ft = "vendor\VieNeu-TTS\finetune"
$ds = "finetune\$Speaker"
$out = "finetune\output\$Speaker"

function Invoke-Step($label, [string[]] $argv) {
    Write-Host "== $label"
    & $py @argv 2>&1 | Where-Object { "$_" -notmatch 'Xet Storage|hf_xet|FutureWarning|warnings.warn|^\s*$' } | ForEach-Object { Write-Host "$_" }
    if ($LASTEXITCODE -ne 0) { throw "$label failed (exit $LASTEXITCODE)" }
}

# 1. Gom audio duoc liet ke trong metadata.csv vao raw_audio
New-Item -ItemType Directory -Force "$ds\raw_audio" | Out-Null
$missing = @()
Get-Content "$ds\metadata.csv" -Encoding UTF8 | Select-Object -Skip 1 | Where-Object { $_.Trim() } | ForEach-Object {
    $f = $_.Split('|')[0].Trim()
    $src = "giong\$Speaker\$f"
    if (Test-Path $src) { Copy-Item $src "$ds\raw_audio\$f" -Force } else { $missing += $f }
}
if ($missing) { Write-Host "Thieu $($missing.Count) file (bo qua): $($missing -join ', ')" }

Invoke-Step "Chuan bi du lieu" @("$ft\prepare_dataset.py", "--dataset-dir", $ds)
Invoke-Step "Train LoRA" @("$ft\train_lora.py", "--data", "$ds\train.parquet", "--run", $Speaker,
    "--output-dir", "finetune\output", "--epochs", "$Epochs", "--r", "$Rank", "--num-workers", "0", "--merge")
Invoke-Step "Dang ky giong" @("$ft\make_voice.py", "--audio", $RefClip, "--name", $Name,
    "--no-denoise", "--out", "$out\merged")
Write-Host "Xong: $out\merged  (voice='$Name')"
