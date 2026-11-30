#!/bin/bash
# install.sh — Ranqueado V2 (versão 2.0, Mac e Linux)
# Uso: bash install.sh
#
# Faz o mesmo que o install.ps1 do Windows:
#   agentes  -> ~/.claude/agents
#   skills   -> ~/.claude/skills (uma pasta por skill)
#   scripts  -> ~/.claude/skills/ranqueado/scripts (preflight e checkers)
#   SiteFlow -> ~/.claude/ranqueado-siteflow (site do blog + painel)
# Rode de dentro da pasta do pacote, baixada e descompactada.

set -e

AGENTS_DEST="$HOME/.claude/agents"
SKILLS_DEST="$HOME/.claude/skills"
SF_DEST="$HOME/.claude/ranqueado-siteflow"

echo ""
echo "========================================"
echo "  Instalando Ranqueado V2"
echo "========================================"
echo ""

# 1. Pasta do pacote: a mesma deste script
ROOT="$(cd "$(dirname "$0")" && pwd)"
if [ ! -d "$ROOT/ranqueado/agents" ]; then
    echo "! Rode este instalador de dentro da pasta do Ranqueado V2 (baixada e descompactada)."
    exit 1
fi

mkdir -p "$AGENTS_DEST" "$SKILLS_DEST"

# 2. Agentes
echo "Instalando agentes..."
for f in "$ROOT"/ranqueado/agents/*.md; do
    cp "$f" "$AGENTS_DEST/"
    echo "  + $(basename "$f")"
done

# 3. Skills (cada uma substitui a versao anterior)
echo "Instalando skills..."
for d in "$ROOT"/ranqueado/skills/*/; do
    nome="$(basename "$d")"
    rm -rf "$SKILLS_DEST/$nome"
    cp -R "$d" "$SKILLS_DEST/$nome"
    echo "  + $nome"
done

# 3b. Scripts de conferencia (preflight e checkers): o orquestrador e os
#     agentes checker procuram em ~/.claude/skills/ranqueado/scripts
if [ -d "$ROOT/ranqueado/scripts" ]; then
    mkdir -p "$SKILLS_DEST/ranqueado/scripts"
    cp "$ROOT"/ranqueado/scripts/*.py "$SKILLS_DEST/ranqueado/scripts/"
    echo "  + ranqueado/scripts (preflight e checkers)"
fi

# 4. SiteFlow (site do blog + painel). Preserva node_modules e o .env.local.
if [ -d "$ROOT/ranqueado/siteflow" ]; then
    echo "Instalando o SiteFlow em: $SF_DEST"
    mkdir -p "$SF_DEST"
    (cd "$ROOT/ranqueado/siteflow" && tar cf - --exclude=node_modules --exclude=.next --exclude=dist --exclude=.astro --exclude=.env.local --exclude=__pycache__ .) | (cd "$SF_DEST" && tar xf -)
    if [ ! -f "$SF_DEST/painel/.env.local" ]; then
        sed -e "s/NEXTAUTH_SECRET=troque-por-um-secret-seguro/NEXTAUTH_SECRET=$(openssl rand -hex 32)/" \
            -e "s/PAINEL_API_KEY=troque-por-uma-chave-segura/PAINEL_API_KEY=$(openssl rand -hex 32)/" \
            -e "s#NEXTAUTH_URL=https://painel.seudominio.com.br#NEXTAUTH_URL=http://localhost:3241#" \
            "$SF_DEST/painel/.env.example" > "$SF_DEST/painel/.env.local"
        echo "  + painel/.env.local (chaves geradas)"
    fi
    if command -v npm >/dev/null 2>&1; then
        echo "Instalando dependencias do painel (pode levar alguns minutos)..."
        (cd "$SF_DEST/painel" && npm install --no-fund --no-audit --loglevel=error) \
            || echo "! npm install do painel falhou. Rode depois: cd \"$SF_DEST/painel\" && npm install"
    else
        echo "! Node.js nao encontrado. O site do blog e o painel precisam dele (nodejs.org, versao LTS)."
    fi
fi

echo ""
echo "========================================"
echo "  Instalacao concluida!"
echo "  Abra o Claude Code numa conversa nova"
echo "  e digite /ranqueado"
echo "========================================"
echo ""
