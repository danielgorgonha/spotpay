# 🎯 SpotPay - Casos de Uso

## 📋 **Diagrama de Casos de Uso**

```mermaid
graph TB
    %% Atores
    Usuario[👤 Usuário]
    Estabelecimento[🏢 Estabelecimento]
    Admin[👨‍💼 Administrador]
    Sistema[🤖 Sistema SpotPay]
    
    %% Casos de Uso do Usuário
    Usuario --> UC1[Estacionar Veículo]
    Usuario --> UC2[Finalizar Estacionamento]
    Usuario --> UC3[Resgatar Cashback]
    Usuario --> UC4[Ver Perfil]
    Usuario --> UC5[Ver Histórico]
    
    %% Casos de Uso do Estabelecimento
    Estabelecimento --> UC6[Registrar Localização]
    Estabelecimento --> UC7[Gerenciar Vagas]
    Estabelecimento --> UC8[Ver Relatórios]
    Estabelecimento --> UC9[Receber Pagamentos]
    
    %% Casos de Uso do Admin
    Admin --> UC10[Gerenciar Sistema]
    Admin --> UC11[Retirar Fundos]
    Admin --> UC12[Configurar Tiers]
    
    %% Casos de Uso do Sistema
    Sistema --> UC13[Calcular Recompensas]
    Sistema --> UC14[Distribuir Pagamentos]
    Sistema --> UC15[Validar Transações]
    Sistema --> UC16[Gerenciar Sessões]
    
    %% Relacionamentos
    UC1 --> UC13
    UC2 --> UC13
    UC2 --> UC14
    UC6 --> UC15
    UC7 --> UC16
```

---

## 👤 **Casos de Uso do Usuário**

### **UC1: Estacionar Veículo**
**Descrição:** Usuário inicia uma sessão de estacionamento
**Pré-condições:** Usuário tem saldo USDC suficiente
**Fluxo Principal:**
1. Usuário abre o app
2. Escolhe localização e vaga
3. Estima tempo de estacionamento
4. Sistema calcula valor a pagar
5. Usuário confirma pagamento
6. Sistema transfere USDC
7. Vaga é ocupada
8. Sessão é criada

**Pós-condições:** Vaga ocupada, sessão ativa, pagamento processado

---

### **UC2: Finalizar Estacionamento**
**Descrição:** Usuário finaliza sessão e recebe ajuste de pagamento
**Pré-condições:** Sessão ativa existe
**Fluxo Principal:**
1. Usuário abre o app
2. Seleciona sessão ativa
3. Confirma saída
4. Sistema calcula tempo real
5. Sistema recalcula valor
6. Sistema ajusta pagamento
7. Sistema calcula pontos e cashback
8. Vaga é liberada
9. Pagamento é distribuído

**Pós-condições:** Sessão finalizada, vaga liberada, recompensas aplicadas

---

### **UC3: Resgatar Cashback**
**Descrição:** Usuário resgata cashback acumulado
**Pré-condições:** Usuário tem cashback disponível
**Fluxo Principal:**
1. Usuário abre o app
2. Vai para seção de recompensas
3. Visualiza cashback disponível
4. Clica em "Resgatar"
5. Sistema transfere USDC
6. Cashback é zerado

**Pós-condições:** Cashback resgatado, saldo atualizado

---

### **UC4: Ver Perfil**
**Descrição:** Usuário visualiza seu perfil e estatísticas
**Fluxo Principal:**
1. Usuário abre o app
2. Acessa seção de perfil
3. Visualiza dados pessoais
4. Vê nível atual e pontos
5. Verifica progresso para próximo nível

**Pós-condições:** Usuário visualiza informações do perfil

---

### **UC5: Ver Histórico**
**Descrição:** Usuário visualiza histórico de estacionamentos
**Fluxo Principal:**
1. Usuário abre o app
2. Acessa seção de histórico
3. Visualiza sessões passadas
4. Filtra por data ou localização
5. Vê detalhes de cada sessão

**Pós-condições:** Usuário visualiza histórico completo

---

## 🏢 **Casos de Uso do Estabelecimento**

### **UC6: Registrar Localização**
**Descrição:** Estabelecimento registra nova localização
**Pré-condições:** Estabelecimento tem conta ativa
**Fluxo Principal:**
1. Estabelecimento acessa dashboard
2. Clica em "Nova Localização"
3. Preenche dados (nome, endereço, preço)
4. Define número de vagas
5. Sistema valida dados
6. Localização é registrada
7. Todas as vagas ficam disponíveis

**Pós-condições:** Localização ativa no sistema

---

### **UC7: Gerenciar Vagas**
**Descrição:** Estabelecimento gerencia vagas da localização
**Fluxo Principal:**
1. Estabelecimento acessa dashboard
2. Seleciona localização
3. Visualiza status das vagas
4. Pode desativar/ativar vagas
5. Ajusta preços se necessário
6. Sistema atualiza disponibilidade

**Pós-condições:** Vagas gerenciadas conforme necessário

---

### **UC8: Ver Relatórios**
**Descrição:** Estabelecimento visualiza relatórios de uso
**Fluxo Principal:**
1. Estabelecimento acessa dashboard
2. Vai para seção de relatórios
3. Seleciona período
4. Visualiza métricas:
   - Ocupação por hora/dia
   - Receita total
   - Usuários únicos
   - Tempo médio de estacionamento
5. Exporta dados se necessário

**Pós-condições:** Relatórios visualizados

---

### **UC9: Receber Pagamentos**
**Descrição:** Estabelecimento recebe pagamentos automaticamente
**Fluxo Principal:**
1. Usuário finaliza estacionamento
2. Sistema calcula valor devido
3. Sistema transfere USDC automaticamente
4. Estabelecimento recebe notificação
5. Saldo é atualizado no dashboard

**Pós-condições:** Pagamento recebido automaticamente

---

## 👨‍💼 **Casos de Uso do Administrador**

### **UC10: Gerenciar Sistema**
**Descrição:** Admin gerencia configurações do sistema
**Fluxo Principal:**
1. Admin acessa painel administrativo
2. Visualiza métricas gerais
3. Ajusta configurações do sistema
4. Monitora transações
5. Resolve problemas se necessário

**Pós-condições:** Sistema gerenciado conforme necessário

---

### **UC11: Retirar Fundos**
**Descrição:** Admin retira taxas acumuladas
**Fluxo Principal:**
1. Admin acessa painel administrativo
2. Vai para seção financeira
3. Visualiza fundos disponíveis
4. Define valor a retirar
5. Confirma operação
6. Sistema transfere USDC

**Pós-condições:** Fundos retirados

---

### **UC12: Configurar Tiers**
**Descrição:** Admin configura níveis de recompensa
**Fluxo Principal:**
1. Admin acessa painel administrativo
2. Vai para seção de recompensas
3. Ajusta níveis e benefícios
4. Define pontos necessários
5. Configura multiplicadores
6. Sistema atualiza configurações

**Pós-condições:** Tiers configurados

---

## 🤖 **Casos de Uso do Sistema**

### **UC13: Calcular Recompensas**
**Descrição:** Sistema calcula pontos e cashback
**Fluxo Principal:**
1. Usuário finaliza estacionamento
2. Sistema obtém perfil do usuário
3. Determina tier atual
4. Calcula pontos baseados no gasto
5. Aplica multiplicador do tier
6. Calcula cashback
7. Atualiza perfil do usuário

**Pós-condições:** Recompensas calculadas e aplicadas

---

### **UC14: Distribuir Pagamentos**
**Descrição:** Sistema distribui pagamentos automaticamente
**Fluxo Principal:**
1. Usuário finaliza estacionamento
2. Sistema calcula valor total
3. Calcula taxas do sistema (0.5%)
4. Calcula taxa da localização (10%)
5. Calcula valor para o dono (89.5%)
6. Transfere USDC para cada parte
7. Registra transação

**Pós-condições:** Pagamento distribuído automaticamente

---

### **UC15: Validar Transações**
**Descrição:** Sistema valida todas as transações
**Fluxo Principal:**
1. Transação é iniciada
2. Sistema verifica autenticação
3. Valida dados de entrada
4. Verifica saldo suficiente
5. Confirma permissões
6. Executa transação
7. Registra log

**Pós-condições:** Transação validada e executada

---

### **UC16: Gerenciar Sessões**
**Descrição:** Sistema gerencia sessões de estacionamento
**Fluxo Principal:**
1. Sessão é criada
2. Sistema monitora status
3. Atualiza vagas disponíveis
4. Controla tempo de sessão
5. Finaliza quando necessário
6. Libera recursos

**Pós-condições:** Sessões gerenciadas eficientemente

---

## 🎯 **Fluxo Principal do Sistema**

```mermaid
sequenceDiagram
    participant U as Usuário
    participant A as App
    participant S as SpotPay
    participant E as Estabelecimento
    
    U->>A: Abre app
    A->>S: Busca localizações
    S-->>A: Lista localizações
    A-->>U: Mostra opções
    
    U->>A: Escolhe vaga
    A->>S: Inicia estacionamento
    S->>S: Valida dados
    S->>S: Transfere USDC
    S->>S: Ocupa vaga
    S-->>A: Confirma sessão
    A-->>U: Sessão ativa
    
    Note over U,E: Usuário estaciona...
    
    U->>A: Finaliza estacionamento
    A->>S: Finaliza sessão
    S->>S: Calcula tempo real
    S->>S: Ajusta pagamento
    S->>S: Calcula recompensas
    S->>E: Transfere pagamento
    S->>S: Libera vaga
    S-->>A: Sessão finalizada
    A-->>U: Confirmação + recompensas
```

---

## 📊 **Métricas de Casos de Uso**

### **Frequência de Uso:**
- **UC1 (Estacionar)**: 1000x/dia
- **UC2 (Finalizar)**: 1000x/dia
- **UC3 (Resgatar)**: 100x/dia
- **UC6 (Registrar)**: 10x/mês
- **UC9 (Receber)**: 1000x/dia

### **Tempo de Resposta:**
- **Transações**: < 3 segundos
- **Consultas**: < 1 segundo
- **Relatórios**: < 5 segundos

### **Disponibilidade:**
- **Sistema**: 99.9% uptime
- **Transações**: 24/7
- **Suporte**: 8h-18h

---

*Documentação de casos de uso do SpotPay*  
*Sistema de pagamento inteligente para vagas de estacionamento*
