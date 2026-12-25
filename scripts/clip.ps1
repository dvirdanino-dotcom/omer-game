# Saves the picture on the clipboard as art-src\<name>.png
param([string]$name)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$img = [System.Windows.Forms.Clipboard]::GetImage()
if (-not $img) { Write-Output "no image for $name"; exit 1 }
$img.Save("$PSScriptRoot\..\art-src\$name.png", [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output "$name $($img.Width)x$($img.Height)"
