$path = "C:\Users\ADMIN\antigravity\frontend\src\pages\student\StudentPages.tsx"
$lines = Get-Content $path
$profileLine = ($lines | Select-String -Pattern "^export function StudentProfile\(\)").LineNumber
Write-Host "Found StudentProfile at line: $profileLine"
$keep1 = $lines[0..431]
$keep2 = $lines[($profileLine - 2)..($lines.Length - 1)]
$result = $keep1 + @("") + @("// -- Student Profile --") + $keep2
Set-Content -Path $path -Value $result -Encoding UTF8
Write-Host "Done. New line count: $($result.Length)"
