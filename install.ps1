# install.ps1 — Ranqueado V2 (versão 2.0)
# Clique direito no arquivo → "Executar com PowerShell"

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Instalando Ranqueado V2" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Pasta raiz do pacote (mesma pasta do install.ps1)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Destinos globais do Claude
$agentsDest = "$env:USERPROFILE\.claude\agents"
$skillsDest  = "$env:USERPROFILE\.claude\skills"

# Criar pastas se nao existirem
New-Item -ItemType Directory -Force $agentsDest | Out-Null
New-Item -ItemType Directory -Force $skillsDest  | Out-Null

# 1. Copiar agentes
Write-Host "Instalando agentes..." -ForegroundColor Yellow
$agentsSource = Join-Path $root "ranqueado\agents"
Get-ChildItem "$agentsSource\*.md" | ForEach-Object {
    Copy-Item $_.FullName -Destination $agentsDest -Force
    Write-Host "  + $($_.Name)" -ForegroundColor Gray
}

# 2. Copiar skills
Write-Host "Instalando skills..." -ForegroundColor Yellow
$skillsSource = Join-Path $root "ranqueado\skills"
Get-ChildItem $skillsSource -Directory | ForEach-Object {
    $dest = Join-Path $skillsDest $_.Name
    if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
    Copy-Item $_.FullName -Destination $skillsDest -Recurse -Force
    Write-Host "  + $($_.Name)" -ForegroundColor Gray
}

# 2b. Scripts de conferencia (preflight e checkers) -> ~/.claude/skills/ranqueado/scripts
#     O orquestrador e os agentes checker procuram os scripts nesse caminho.
$scriptsSource = Join-Path $root "ranqueado\scripts"
$scriptsDest   = Join-Path $skillsDest "ranqueado\scripts"
if (Test-Path $scriptsSource) {
    New-Item -ItemType Directory -Force $scriptsDest | Out-Null
    Copy-Item "$scriptsSource\*.py" -Destination $scriptsDest -Force
    Write-Host "  + ranqueado\scripts (preflight e checkers)" -ForegroundColor Gray
}

# 3. SiteFlow (site do blog + painel) -> ~\.claude\ranqueado-siteflow
#    Preserva node_modules e o .env.local de uma instalacao anterior.
Write-Host "Instalando o SiteFlow (site do blog e painel)..." -ForegroundColor Yellow
$sfSource = Join-Path $root "ranqueado\siteflow"
$sfDest   = "$env:USERPROFILE\.claude\ranqueado-siteflow"
if (Test-Path $sfSource) {
    robocopy $sfSource $sfDest /E /XD node_modules .next dist .astro /XF .env.local /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "Falha ao copiar o SiteFlow (robocopy $LASTEXITCODE)" }
    Write-Host "  + $sfDest" -ForegroundColor Gray

    $envLocal = Join-Path $sfDest "painel\.env.local"
    if (-not (Test-Path $envLocal)) {
        $hex = { -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) }) }
        $conteudo = Get-Content (Join-Path $sfDest "painel\.env.example") -Raw
        $conteudo = $conteudo -replace "NEXTAUTH_SECRET=troque-por-um-secret-seguro", "NEXTAUTH_SECRET=$(& $hex)"
        $conteudo = $conteudo -replace "PAINEL_API_KEY=troque-por-uma-chave-segura", "PAINEL_API_KEY=$(& $hex)"
        $conteudo = $conteudo -replace "NEXTAUTH_URL=https://painel.seudominio.com.br", "NEXTAUTH_URL=http://localhost:3241"
        [System.IO.File]::WriteAllText($envLocal, $conteudo, (New-Object System.Text.UTF8Encoding $false))
        Write-Host "  + painel\.env.local (chaves geradas)" -ForegroundColor Gray
    }

    if (Get-Command npm -ErrorAction SilentlyContinue) {
        Write-Host "  Instalando dependencias do painel (pode levar alguns minutos)..." -ForegroundColor Gray
        Push-Location (Join-Path $sfDest "painel")
        $ErrorActionPreference = "Continue"
        npm install --no-fund --no-audit --loglevel=error | Out-Null
        $codigo = $LASTEXITCODE
        $ErrorActionPreference = "Stop"
        Pop-Location
        if ($codigo -ne 0) { Write-Host "  ! npm install do painel falhou. Rode depois: cd `"$sfDest\painel`"; npm install" -ForegroundColor Red }
    } else {
        Write-Host "  ! Node.js nao encontrado. O site do blog e o painel precisam dele: instale em nodejs.org (LTS) e rode este instalador de novo." -ForegroundColor Red
    }
} else {
    Write-Host "  ! Pasta ranqueado\siteflow nao encontrada no pacote - SiteFlow nao instalado." -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Instalacao concluida!" -ForegroundColor Green
Write-Host ""
Write-Host "  Proximo passo:" -ForegroundColor Green
Write-Host "  Abra o Claude Desktop, comece uma" -ForegroundColor Green
Write-Host "  conversa nova e digite /ranqueado" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Pressione qualquer tecla para fechar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
