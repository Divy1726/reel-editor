param([ValidateSet("guard","export","hook","failed")][string]$Action)
$ErrorActionPreference = "Stop"
if ($Action -eq "guard") {
 Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public static class RenderPower {
 [DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint state);
 public static void Hold() {
   if (SetThreadExecutionState(0x80000001)==0) return;
   try { System.Console.WriteLine("awake"); System.Console.In.ReadToEnd(); }
   finally { SetThreadExecutionState(0x80000000); }
 }
}
"@
 [RenderPower]::Hold()
 exit
}
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$icon=New-Object System.Windows.Forms.NotifyIcon
try {
 $icon.Icon=[System.Drawing.SystemIcons]::Information
 $icon.Visible=$true
 $message=switch ($Action){
 "hook" {"Opening rendered. Return to ReelForge to finish the timeline."}
 "failed" {"Rendering stopped. Open the ReelForge queue to retry."}
 "export" {"Your MP4 is ready. Open the ReelForge queue to download."}
 }
 $icon.ShowBalloonTip(6000,"ReelForge",$message,[System.Windows.Forms.ToolTipIcon]::Info)
 [Console]::WriteLine("submitted")
 Start-Sleep -Seconds 7
} finally { $icon.Dispose() }
