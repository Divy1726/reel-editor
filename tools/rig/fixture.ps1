param([switch]$Acting)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$lines=@("My phone says I walked five thousand steps before breakfast.","That's impressive. Where did you go?","Absolutely nowhere. I slept until eleven.","Then who had your phone?","I put it on the robot vacuum.","Finally. Someone in this house is getting exercise.")
$dir=Join-Path $PWD '.local/audit'
if($Acting){
  $dir=Join-Path $PWD '.local/acting'
  $lines=@(
    "I saved you the last slice.",
    "Then why is the box empty?",
    "I said saved. I never said for how long.",
    "Fantastic. A hero.",
    "You sold my tickets?",
    "Calm down. I bought two more.",
    "Those are for yesterday!",
    "Oh. That explains the discount.",
    "I kept your old collar.",
    "I thought you threw it away.",
    "I tried. I missed you.",
    "Come here. I missed you too."
  )
  $speakers=0,1,0,1,1,0,1,0,1,0,1,0
}
New-Item -ItemType Directory -Force -Path $dir | Out-Null
for($i=0;$i -lt $lines.Count;$i++){
$voiceIndex=if($Acting){$speakers[$i]}else{$i%2}
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$v.SelectVoice(@('Microsoft David Desktop','Microsoft Zira Desktop')[$voiceIndex])
$v.Rate=if($i -eq 0){2}else{0}
$v.SetOutputToWaveFile("$dir/$i.wav")
$v.Speak($lines[$i])
$v.Dispose()
Set-Content -Path "$dir/$i.txt" -Value $lines[$i] -Encoding ascii
& .local/ai/rhubarb/rhubarb.exe -q -f json -d "$dir/$i.txt" -o "$dir/$i.json" "$dir/$i.wav"
if($LASTEXITCODE){throw "Rhubarb failed"}
(Get-Content -Raw "$dir/$i.json"|ConvertFrom-Json).metadata.duration
}