$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$lines=@("My phone says I walked five thousand steps before breakfast.","That's impressive. Where did you go?","Absolutely nowhere. I slept until eleven.","Then who had your phone?","I put it on the robot vacuum.","Finally. Someone in this house is getting exercise.")
$dir=Join-Path $PWD '.local/audit'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
for($i=0;$i -lt $lines.Count;$i++){
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$v.SelectVoice(@('Microsoft David Desktop','Microsoft Zira Desktop')[$i%2])
$v.Rate=if($i -eq 0){2}else{0}
$v.SetOutputToWaveFile("$dir/$i.wav")
$v.Speak($lines[$i])
$v.Dispose()
Set-Content -Path "$dir/$i.txt" -Value $lines[$i] -Encoding ascii
& .local/ai/rhubarb/rhubarb.exe -q -f json -d "$dir/$i.txt" -o "$dir/$i.json" "$dir/$i.wav"
if($LASTEXITCODE){throw "Rhubarb failed"}
(Get-Content -Raw "$dir/$i.json"|ConvertFrom-Json).metadata.duration
}