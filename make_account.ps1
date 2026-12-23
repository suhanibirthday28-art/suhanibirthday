# Creates (once) Suhani's login account in Supabase.
# Type the username and secret word when asked. Nothing is saved to disk or printed.
$SUPABASE_URL = 'https://mhliacvhgknswgeriayt.supabase.co'
$KEY          = 'sb_publishable_sqeBDb8aXyztFD9N2FWMow_3a-ntRry'
$DOMAIN       = 'suhanibook.app'

function Plain($s){ $b=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($s); try{[Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b)} }

$u = Plain (Read-Host 'Username' -AsSecureString)
$p = Plain (Read-Host 'Secret word (min 6 chars)' -AsSecureString)
if ($p.Length -lt 6) { Write-Host 'Too short.'; exit 1 }

$sha  = [Security.Cryptography.SHA256]::Create()
$hex  = -join ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($u.Trim().ToLower())) | ForEach-Object { $_.ToString('x2') })
$mail = $hex.Substring(0,32) + '@' + $DOMAIN

$body = @{ email = $mail; password = $p } | ConvertTo-Json
try {
  Invoke-RestMethod -Method Post -Uri "$SUPABASE_URL/auth/v1/signup" -Headers @{ apikey = $KEY; 'Content-Type' = 'application/json' } -Body $body | Out-Null
  Write-Host 'Account created. You can now log in on the site.' -ForegroundColor Green
} catch {
  Write-Host ('Failed: ' + $_.Exception.Message) -ForegroundColor Red
  if ($_.ErrorDetails) { Write-Host $_.ErrorDetails.Message }
}
$u=$null;$p=$null;$body=$null
