param(
  [string]$Root = $PSScriptRoot,
  [int]$Port = 8790,
  [switch]$OpenBrowser
)
if ([string]::IsNullOrEmpty($Root)) { $Root = Split-Path -Parent $MyInvocation.MyCommand.Path }
$tcp = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
try {
  $tcp.Start()
} catch {
  if ($OpenBrowser) { Start-Process "http://127.0.0.1:$Port/" }
  Write-Output "Server sudah aktif di http://127.0.0.1:$Port/"
  exit 0
}
Write-Output "READY http://127.0.0.1:$Port/"
if ($OpenBrowser) { Start-Process "http://127.0.0.1:$Port/" }
$mime = @{
  '.html'='text/html; charset=utf-8';
  '.css'='text/css; charset=utf-8';
  '.js'='application/javascript; charset=utf-8';
  '.svg'='image/svg+xml';
  '.png'='image/png';
  '.jpg'='image/jpeg';
  '.json'='application/json; charset=utf-8'
}
$saveFile = Join-Path $Root 'project-save.json'

function Send-Response($stream, [int]$code, [string]$statusText, [string]$contentType, [byte[]]$body) {
  $hdr = "HTTP/1.1 $code $statusText`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($hdr)
  $stream.Write($hb, 0, $hb.Length)
  if ($body.Length -gt 0) { $stream.Write($body, 0, $body.Length) }
  $stream.Flush()
}

while ($true) {
  $client = $tcp.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $buf = New-Object byte[] 65536
    $ms = New-Object System.IO.MemoryStream
    $stream.ReadTimeout = 3000
    # Read headers first
    while ($true) {
      $read = $stream.Read($buf, 0, $buf.Length)
      if ($read -le 0) { break }
      $ms.Write($buf, 0, $read)
      $txt = [System.Text.Encoding]::ASCII.GetString($ms.GetBuffer(), 0, [int]$ms.Length)
      $hdrEnd = $txt.IndexOf("`r`n`r`n")
      if ($hdrEnd -ge 0) {
        $hdrPart = $txt.Substring(0, $hdrEnd)
        $clMatch = [regex]::Match($hdrPart, '(?im)^Content-Length:\s*(\d+)')
        $contentLen = if ($clMatch.Success) { [int]$clMatch.Groups[1].Value } else { 0 }
        $bodyOffset = $hdrEnd + 4
        while ($ms.Length - ($bodyOffset) -lt $contentLen) {
          $r2 = $stream.Read($buf, 0, $buf.Length)
          if ($r2 -le 0) { break }
          $ms.Write($buf, 0, $r2)
        }
        break
      }
    }

    $allBytes = $ms.ToArray()
    $rawHeader = [System.Text.Encoding]::ASCII.GetString($allBytes, 0, [Math]::Min($allBytes.Length, 8192))
    $hdrEndIdx = $rawHeader.IndexOf("`r`n`r`n")
    $headerLines = ($rawHeader.Substring(0, [Math]::Max(0, $hdrEndIdx))) -split "`r`n"
    $reqParts = $headerLines[0] -split ' '
    $method = if ($reqParts.Length -ge 1) { $reqParts[0].ToUpper() } else { 'GET' }
    $rawPath = if ($reqParts.Length -ge 2) { ($reqParts[1] -split '\?')[0] } else { '/' }

    if ($rawPath -eq '/api/save-project-file' -and $method -eq 'POST') {
      $bodyStart = $hdrEndIdx + 4
      $bodyLen = [Math]::Max(0, $allBytes.Length - $bodyStart)
      $jsonText = [System.Text.Encoding]::UTF8.GetString($allBytes, $bodyStart, $bodyLen)
      [System.IO.File]::WriteAllText($saveFile, $jsonText, [System.Text.Encoding]::UTF8)
      $okBytes = [System.Text.Encoding]::UTF8.GetBytes('{"ok":true}')
      Send-Response $stream 200 'OK' 'application/json; charset=utf-8' $okBytes
    } elseif ($rawPath -eq '/api/save-project-file' -and $method -eq 'DELETE') {
      if (Test-Path $saveFile) { Remove-Item $saveFile -Force }
      $okBytes = [System.Text.Encoding]::UTF8.GetBytes('{"deleted":true}')
      Send-Response $stream 200 'OK' 'application/json; charset=utf-8' $okBytes
    } else {
      $rel = $rawPath.TrimStart('/')
      if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
      $filePath = Join-Path $Root $rel
      if (Test-Path $filePath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
        $ct = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        $body = [System.IO.File]::ReadAllBytes($filePath)
        Send-Response $stream 200 'OK' $ct $body
      } else {
        $nf = [System.Text.Encoding]::ASCII.GetBytes('Not Found')
        Send-Response $stream 404 'Not Found' 'text/plain' $nf
      }
    }
  } catch {} finally { $client.Close() }
}
