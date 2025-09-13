#!/bin/bash

# SpotPay - Deploy Script
# Este script faz deploy dos contratos na Stellar

echo "🚀 Deploying SpotPay to Stellar..."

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

# Verificar se Soroban CLI está instalado
if ! command -v soroban &> /dev/null; then
    error "Soroban CLI não encontrado. Instale com: cargo install soroban-cli"
    exit 1
fi

# Verificar se estamos no diretório correto
if [ ! -f "README.md" ]; then
    error "Execute este script a partir do diretório raiz do projeto"
    exit 1
fi

# Configurações
NETWORK="testnet"  # ou "mainnet" para produção
ADMIN_ADDRESS=""   # Será solicitado durante o deploy

log "Iniciando deploy na rede: $NETWORK"

# Solicitar endereço do admin
read -p "Digite o endereço do admin (ex: GABC123...): " ADMIN_ADDRESS
if [ -z "$ADMIN_ADDRESS" ]; then
    error "Endereço do admin é obrigatório"
    exit 1
fi

# 1. Deploy SpotPay Contract
log "Deploying SpotPay contract..."
SPOTPAY_ADDRESS=$(soroban contract deploy \
    --wasm dist/contracts/spotpay.wasm \
    --source-account $ADMIN_ADDRESS \
    --network $NETWORK \
    --fee 1000000)

if [ $? -eq 0 ]; then
    success "SpotPay deployed: $SPOTPAY_ADDRESS"
else
    error "Falha no deploy do SpotPay"
    exit 1
fi

# 2. Inicializar SpotPay Contract
log "Inicializando SpotPay contract..."
soroban contract invoke \
    --id $SPOTPAY_ADDRESS \
    --source-account $ADMIN_ADDRESS \
    --network $NETWORK \
    -- \
    initialize \
    --admin $ADMIN_ADDRESS \
    --usdc-token "USDC_ADDRESS_HERE"

if [ $? -eq 0 ]; then
    success "SpotPay inicializado"
else
    error "Falha ao inicializar SpotPay"
    exit 1
fi

# 5. Criar arquivo de configuração
log "Criando arquivo de configuração..."
cat > dist/contract-addresses.json << EOF
{
  "network": "$NETWORK",
  "admin": "$ADMIN_ADDRESS",
  "contracts": {
    "spotpay": "$SPOTPAY_ADDRESS"
  },
  "deployedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

success "Arquivo de configuração criado: dist/contract-addresses.json"

# 6. Mostrar resumo
log "Deploy concluído com sucesso!"
echo ""
echo "📋 Resumo do Deploy:"
echo "   🌐 Rede: $NETWORK"
echo "   👤 Admin: $ADMIN_ADDRESS"
echo "   🅿️ SpotPay: $SPOTPAY_ADDRESS"
echo ""
echo "📁 Configuração salva em: dist/contract-addresses.json"
echo ""
echo "🚀 Próximos passos:"
echo "   1. Atualizar frontend com o endereço do contrato"
echo "   2. Testar funcionalidades básicas"
echo "   3. Registrar localizações de estacionamento"
echo "   4. Testar sistema de pagamento"
echo "   5. Integrar com sensores IoT"

log "Deploy finalizado! 🎉"
