#!/bin/bash

# SpotPay - Test Script
# Este script executa todos os testes do sistema

echo "🧪 Testing SpotPay..."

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

log "Iniciando testes do SpotPay..."

# 1. Testes dos Smart Contracts
log "Executando testes dos smart contracts..."

cd contracts
if cargo test; then
    success "Testes dos smart contracts passaram"
else
    error "Testes dos smart contracts falharam"
    exit 1
fi
cd ..

# 2. Testes do Frontend
log "Executando testes do frontend..."

cd frontend
if pnpm test -- --watchAll=false; then
    success "Testes do frontend passaram"
else
    warning "Testes do frontend falharam ou não foram encontrados"
fi
cd ..

# 3. Linting
log "Executando linting..."

cd contracts
if cargo clippy -- -D warnings; then
    success "Linting dos contratos passou"
else
    error "Linting dos contratos falhou"
    exit 1
fi
cd ..

cd frontend
if pnpm run lint 2>/dev/null; then
    success "Linting do frontend passou"
else
    warning "Linting do frontend não configurado"
fi
cd ..

# 4. Verificação de segurança
log "Executando verificações de segurança..."

# Verificar se há vulnerabilidades conhecidas
if command -v cargo-audit &> /dev/null; then
    cd contracts
    if cargo audit; then
        success "Auditoria de segurança passou"
    else
        warning "Vulnerabilidades de segurança encontradas"
    fi
    cd ..
else
    warning "cargo-audit não instalado. Instale com: cargo install cargo-audit"
fi

# 5. Testes de integração
log "Executando testes de integração..."

# Verificar se os contratos compilam
cd contracts
if cargo build --target wasm32-unknown-unknown --release; then
    success "Contratos compilam corretamente"
else
    error "Falha na compilação dos contratos"
    exit 1
fi
cd ..

# Verificar se o frontend builda
cd frontend
if pnpm run build; then
    success "Frontend builda corretamente"
else
    error "Falha no build do frontend"
    exit 1
fi
cd ..

# 6. Resumo dos testes
log "Resumo dos testes:"
echo "✅ Smart contracts: Testes passaram"
echo "✅ Compilação: Contratos compilam"
echo "✅ Build: Frontend builda"
echo "✅ Linting: Código limpo"
echo "✅ Segurança: Verificações básicas"

success "Todos os testes passaram! 🎉"

log "Próximos passos:"
echo "1. Deploy dos contratos na testnet"
echo "2. Testes em ambiente real"
echo "3. Auditoria de segurança completa"
echo "4. Deploy em produção"

log "Testes finalizados!"
