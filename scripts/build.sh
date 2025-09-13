#!/bin/bash

# SpotPay - Build Script
# Este script compila todos os contratos e prepara o frontend

echo "🅿️ Building SpotPay..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para log
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar se estamos no diretório correto
if [ ! -f "README.md" ]; then
    error "Execute este script a partir do diretório raiz do projeto"
    exit 1
fi

log "Iniciando build do SpotPay..."

# 1. Compilar contratos Rust
log "Compilando smart contracts..."

# SpotPay Contract
log "Compilando SpotPay contract..."
cd contracts
if cargo build --target wasm32-unknown-unknown --release; then
    success "SpotPay contract compilado com sucesso"
else
    error "Falha ao compilar SpotPay contract"
    exit 1
fi
cd ..

# 2. Instalar dependências do frontend
log "Instalando dependências do frontend..."
cd frontend
if pnpm install; then
    success "Dependências do frontend instaladas"
else
    error "Falha ao instalar dependências do frontend"
    exit 1
fi

# 3. Build do frontend
log "Fazendo build do frontend..."
if pnpm run build; then
    success "Frontend buildado com sucesso"
else
    error "Falha ao buildar frontend"
    exit 1
fi
cd ..

# 4. Criar diretório de distribuição
log "Criando diretório de distribuição..."
mkdir -p dist/contracts
mkdir -p dist/frontend

# 5. Copiar arquivos compilados
log "Copiando arquivos compilados..."

# Contratos
cp contracts/target/wasm32-unknown-unknown/release/spotpay.wasm dist/contracts/

# Frontend
cp -r frontend/.next/* dist/frontend/

success "Build concluído com sucesso!"

# 6. Mostrar resumo
log "Resumo do build:"
echo "📁 Contratos compilados:"
echo "   - spotpay.wasm"
echo ""
echo "🌐 Frontend buildado em: dist/frontend/"
echo ""
echo "🚀 Próximos passos:"
echo "   1. Deploy dos contratos na Stellar testnet"
echo "   2. Configurar endereços dos contratos no frontend"
echo "   3. Testar integração completa"
echo "   4. Deploy em produção"

log "Build finalizado! 🎉"
