$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 4173

while ($true) {
  $tcp = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
  try {
    $tcp.Start()
    $tcp.Stop()
    break
  } catch {
    try { $tcp.Stop() } catch {}
    $Port++
  }
}

$Mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

$Listener = [System.Net.HttpListener]::new()
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()

Write-Host ""
Write-Host "Servidor Kerium activo:"
Write-Host "http://localhost:$Port/productos.html"
Write-Host ""
Write-Host "Presiona Ctrl+C para detenerlo."
Write-Host ""

Start-Process "http://localhost:$Port/productos.html"

while ($Listener.IsListening) {
  try {
    $Context = $Listener.GetContext()
    $RequestPath = [Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath.TrimStart("/"))
    if ([string]::IsNullOrWhiteSpace($RequestPath)) { $RequestPath = "Home.html" }

    $FullPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($Root, $RequestPath))

    if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $Context.Response.StatusCode = 403
      $Bytes = [Text.Encoding]::UTF8.GetBytes("Forbidden")
    } elseif ([System.IO.File]::Exists($FullPath)) {
      $Context.Response.StatusCode = 200
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      if ($Mime.ContainsKey($Ext)) { $Context.Response.ContentType = $Mime[$Ext] }
      $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
    } else {
      $Context.Response.StatusCode = 404
      $Bytes = [Text.Encoding]::UTF8.GetBytes("Not found")
    }

    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.OutputStream.Close()
  } catch {
    Start-Sleep -Milliseconds 100
  }
}
