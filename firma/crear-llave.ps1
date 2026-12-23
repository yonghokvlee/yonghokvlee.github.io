# Crea la clave de subida de Google Play en esta computadora. No necesita Java.
# powershell -ExecutionPolicy Bypass -File crear-llave.ps1
param([string]$Carpeta = (Join-Path $HOME 'clave-google-play'), [securestring]$Clave)
$ErrorActionPreference = 'Stop'
$pfx = Join-Path $Carpeta 'clave-subida.pfx'
$b64 = Join-Path $Carpeta 'ANDROID_UPLOAD_KEY_BASE64.txt'
if (Test-Path $pfx) { throw "Ya existe $pfx. No se reemplaza: si la perdes, hay que pedirle a Google otra." }
if (-not $Clave) {
  $Clave = Read-Host 'Password (12+)' -AsSecureString
  $otra = Read-Host 'Password again' -AsSecureString
  $a = (New-Object Net.NetworkCredential('', $Clave)).Password
  if ($a.Length -lt 12) { throw 'Password: 12+ characters.' }
  if ($a -cne (New-Object Net.NetworkCredential('', $otra)).Password) { throw 'Passwords do not match.' }
}
New-Item -ItemType Directory -Force $Carpeta | Out-Null
$c = New-SelfSignedCertificate -Type Custom -Subject 'CN=Google Play upload key' -KeyAlgorithm RSA -KeyLength 4096 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -NotAfter (Get-Date).AddYears(30) -CertStoreLocation Cert:\CurrentUser\My
try { Export-PfxCertificate -Cert $c -FilePath $pfx -Password $Clave | Out-Null }
finally { Remove-Item "Cert:\CurrentUser\My\$($c.Thumbprint)" -DeleteKey }
[IO.File]::WriteAllText($b64, [Convert]::ToBase64String([IO.File]::ReadAllBytes($pfx)))
Write-Host "OK: $Carpeta"
