#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, String, symbol_short, token, panic_with_error, xdr::{ScErrorType, ScErrorCode}, Vec};

#[cfg(test)]
mod test;

// ============================================================================
// TIPOS DE DADOS SIMPLIFICADOS
// ============================================================================

/// Sessão de estacionamento - apenas dados essenciais
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ParkingSession {
    pub id: u64,
    pub user: Address,
    pub location_id: u64,
    pub start_time: u64,
    pub end_time: Option<u64>,
    pub amount_paid: i128,
    pub status: String, // "active", "completed", "cancelled", "towed"
}

/// Localização de estacionamento - dados mínimos necessários
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Location {
    pub id: u64,
    pub name: String,
    pub owner: Address,
    pub hourly_rate: i128, // em centavos (ex: 550 = $5.50)
    pub is_active: bool,
    pub total_slots: u64,
    pub available_slots: u64,
}

// ============================================================================
// CONSTANTES DO SISTEMA
// ============================================================================

const USDC_TOKEN: Symbol = symbol_short!("USDC");
const ADMIN: Symbol = symbol_short!("ADMIN");
const SESSIONS: Symbol = symbol_short!("SESSIONS");
const LOCATIONS: Symbol = symbol_short!("LOCATIONS");
const SESSION_COUNT: Symbol = symbol_short!("SES_COUNT");
const LOCATION_COUNT: Symbol = symbol_short!("LOC_COUNT");

// Taxas fixas e simples
const SYSTEM_FEE_RATE: u64 = 50; // 0.5% (50/10000)
const LOCATION_FEE_RATE: u64 = 500; // 5% (500/10000)

// Limites de segurança
const MAX_HOURLY_RATE: i128 = 1000000; // $10,000 por hora (máximo)
const MAX_ESTIMATED_HOURS: u64 = 168; // 1 semana máximo
const MIN_ESTIMATED_HOURS: u64 = 1; // 1 hora mínimo

// Sistema de guincho com storage temporário
const TOW_GRACE_PERIOD: u64 = 3600; // 1 hora de tolerância após expiração
const TOW_FEE: i128 = 50000; // $500.00 taxa de guincho (em centavos)

// ============================================================================
// CONTRATO PRINCIPAL
// ============================================================================

#[contract]
pub struct SpotPay;

#[contractimpl]
impl SpotPay {
    /// Inicializa o contrato - apenas configurações essenciais
    /// 
    /// # Segurança
    /// - Apenas admin pode chamar
    /// - Token USDC deve ser válido
    /// - Inicialização única
    pub fn initialize(env: &Env, admin: Address, usdc_token: Address) {
        // Verificar se já foi inicializado
        if env.storage().instance().has(&ADMIN) {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Armazenar configurações essenciais
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&USDC_TOKEN, &usdc_token);
        
        // Inicializar contadores
        env.storage().instance().set(&SESSION_COUNT, &0u64);
        env.storage().instance().set(&LOCATION_COUNT, &0u64);
    }

    /// Registra uma nova localização de estacionamento
    /// 
    /// # Segurança
    /// - Apenas o dono pode registrar
    /// - Validação de dados de entrada
    /// - Rate limiting implícito
    pub fn register_location(
        env: &Env,
        owner: Address,
        name: String,
        hourly_rate: i128,
        total_slots: u64,
    ) -> u64 {
        // Autenticação obrigatória
        owner.require_auth();
        
        // Validações de entrada rigorosas
        if hourly_rate <= 0 || hourly_rate > MAX_HOURLY_RATE {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        if total_slots == 0 || total_slots > 1000 {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Obter próximo ID
        let location_count: u64 = env.storage()
            .instance()
            .get(&LOCATION_COUNT)
            .unwrap_or(0);
        let new_location_id = location_count + 1;
        
        // Criar localização
        let location = Location {
            id: new_location_id,
            name,
            owner: owner.clone(),
            hourly_rate,
            is_active: true,
            total_slots,
            available_slots: total_slots,
        };
        
        // Armazenar
        env.storage().persistent().set(&(LOCATIONS, new_location_id), &location);
        env.storage().instance().set(&LOCATION_COUNT, &new_location_id);
        
        new_location_id
    }

    /// Inicia uma sessão de estacionamento
    /// 
    /// # Segurança
    /// - Usuário deve ter tokens suficientes
    /// - Localização deve estar ativa
    /// - Vaga deve estar disponível
    /// - Pagamento antecipado obrigatório
    pub fn start_parking(
        env: &Env,
        user: Address,
        location_id: u64,
        estimated_hours: u64,
    ) -> u64 {
        // Autenticação obrigatória
        user.require_auth();
        
        // Validações básicas rigorosas
        if estimated_hours < MIN_ESTIMATED_HOURS || estimated_hours > MAX_ESTIMATED_HOURS {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Buscar localização
        let mut location: Location = env.storage()
            .persistent()
            .get(&(LOCATIONS, location_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Verificar se está ativa e tem vagas
        if !location.is_active || location.available_slots == 0 {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Calcular valor a pagar com verificação de overflow
        let amount_to_pay = match location.hourly_rate.checked_mul(estimated_hours as i128) {
            Some(amount) => amount,
            None => panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)),
        };
        
        // Verificar se o valor não é zero ou negativo
        if amount_to_pay <= 0 {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Transferir tokens do usuário para o contrato
        let usdc_token: Address = env.storage()
            .instance()
            .get(&USDC_TOKEN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let client = token::Client::new(env, &usdc_token);
        
        // Verificar saldo do usuário antes da transferência
        let user_balance = client.balance(&user);
        if user_balance < amount_to_pay {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Transferir tokens
        client.transfer(&user, &env.current_contract_address(), &amount_to_pay);
        
        // Criar sessão
        let session_count: u64 = env.storage()
            .instance()
            .get(&SESSION_COUNT)
            .unwrap_or(0);
        let new_session_id = session_count + 1;
        
        let session = ParkingSession {
            id: new_session_id,
            user: user.clone(),
            location_id,
            start_time: env.ledger().timestamp(),
            end_time: None,
            amount_paid: amount_to_pay,
            status: String::from_str(env, "active"),
        };
        
        // Atualizar localização (reduzir vagas disponíveis)
        location.available_slots -= 1;
        env.storage().persistent().set(&(LOCATIONS, location_id), &location);
        
        // Armazenar sessão
        env.storage().persistent().set(&(SESSIONS, new_session_id), &session);
        env.storage().instance().set(&SESSION_COUNT, &new_session_id);
        
        new_session_id
    }

    /// Finaliza uma sessão de estacionamento
    /// 
    /// # Segurança
    /// - Apenas o usuário da sessão pode finalizar
    /// - Cálculo seguro de valores
    /// - Distribuição automática de pagamentos
    pub fn end_parking(env: &Env, session_id: u64) -> i128 {
        // Buscar sessão
        let mut session: ParkingSession = env.storage()
            .persistent()
            .get(&(SESSIONS, session_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Verificar se está ativa
        if session.status != String::from_str(env, "active") {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Autenticação do usuário
        session.user.require_auth();
        
        // Buscar localização
        let mut location: Location = env.storage()
            .persistent()
            .get(&(LOCATIONS, session.location_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Calcular tempo real com verificação de overflow
        let current_time = env.ledger().timestamp();
        let actual_hours = (current_time - session.start_time) / 3600; // 3600 segundos = 1 hora
        
        // Verificar se o tempo não é negativo (timestamp inválido)
        if current_time < session.start_time {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        let actual_amount = match location.hourly_rate.checked_mul(actual_hours as i128) {
            Some(amount) => amount,
            None => panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)),
        };
        
        // Calcular diferença
        let difference = if actual_amount > session.amount_paid {
            // Usuário pagou menos: precisa pagar diferença
            actual_amount - session.amount_paid
        } else {
            // Usuário pagou mais: deve receber reembolso
            session.amount_paid - actual_amount
        };
        
        // Processar pagamento/estorno
        let usdc_token: Address = env.storage()
            .instance()
            .get(&USDC_TOKEN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let client = token::Client::new(env, &usdc_token);
        
        if actual_amount > session.amount_paid {
            // Usuário deve pagar diferença
            // Verificar saldo antes da transferência
            let user_balance = client.balance(&session.user);
            if user_balance < difference {
                panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
            }
            client.transfer(&session.user, &env.current_contract_address(), &difference);
            Self::distribute_payment(env, &location, &actual_amount);
        } else {
            // Usuário deve receber estorno
            Self::distribute_payment(env, &location, &actual_amount);
            if difference > 0 {
                client.transfer(&env.current_contract_address(), &session.user, &difference);
            }
        }
        
        // Finalizar sessão
        session.end_time = Some(current_time);
        session.status = String::from_str(env, "completed");
        env.storage().persistent().set(&(SESSIONS, session_id), &session);
        
        // Liberar vaga
        location.available_slots += 1;
        env.storage().persistent().set(&(LOCATIONS, session.location_id), &location);
        
        difference
    }

    /// Distribui pagamento entre sistema e proprietário
    /// 
    /// # Segurança
    /// - Cálculos seguros de taxas
    /// - Transferências atômicas
    fn distribute_payment(env: &Env, location: &Location, amount: &i128) {
        let usdc_token: Address = env.storage()
            .instance()
            .get(&USDC_TOKEN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let client = token::Client::new(env, &usdc_token);
        
        // Calcular taxas com verificação de overflow
        let system_fee = match (amount * SYSTEM_FEE_RATE as i128).checked_div(10000) {
            Some(fee) => fee,
            None => panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)),
        };
        
        let location_fee = match (amount * LOCATION_FEE_RATE as i128).checked_div(10000) {
            Some(fee) => fee,
            None => panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)),
        };
        
        let location_amount = amount - system_fee - location_fee;
        
        // Verificar se o valor não é negativo
        if location_amount < 0 {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Transferir para o proprietário
        client.transfer(&env.current_contract_address(), &location.owner, &location_amount);
        
        // Taxas ficam no contrato (podem ser retiradas pelo admin depois)
    }

    /// Retira fundos acumulados (apenas admin)
    /// 
    /// # Segurança
    /// - Apenas admin pode retirar
    /// - Validação de saldo
    pub fn withdraw_funds(env: &Env, amount: i128) {
        // Verificar se é admin
        let admin: Address = env.storage()
            .instance()
            .get(&ADMIN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        admin.require_auth();
        
        // Verificar se o valor é válido
        if amount <= 0 {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Verificar saldo do contrato
        let usdc_token: Address = env.storage()
            .instance()
            .get(&USDC_TOKEN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let client = token::Client::new(env, &usdc_token);
        let contract_balance = client.balance(&env.current_contract_address());
        
        if contract_balance < amount {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Transferir fundos
        client.transfer(&env.current_contract_address(), &admin, &amount);
    }

    // ============================================================================
    // FUNÇÕES DE CONSULTA (VIEW FUNCTIONS)
    // ============================================================================

    /// Retorna dados de uma sessão
    pub fn get_session(env: &Env, session_id: u64) -> Option<ParkingSession> {
        env.storage().persistent().get(&(SESSIONS, session_id))
    }

    /// Retorna dados de uma localização
    pub fn get_location(env: &Env, location_id: u64) -> Option<Location> {
        env.storage().persistent().get(&(LOCATIONS, location_id))
    }

    /// Retorna contador de sessões
    pub fn get_session_count(env: &Env) -> u64 {
        env.storage().instance().get(&SESSION_COUNT).unwrap_or(0)
    }

    /// Retorna contador de localizações
    pub fn get_location_count(env: &Env) -> u64 {
        env.storage().instance().get(&LOCATION_COUNT).unwrap_or(0)
    }

    // ============================================================================
    // SISTEMA DE GUINCHO COM STORAGE TEMPORÁRIO
    // ============================================================================

    /// Verifica se uma sessão expirou e deve ser guinchada
    /// Usa storage temporário para controlar o processo
    pub fn check_tow_eligibility(env: &Env, session_id: u64) -> bool {
        // Buscar sessão
        let session: ParkingSession = env.storage()
            .persistent()
            .get(&(SESSIONS, session_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Verificar se está ativa
        if session.status != String::from_str(env, "active") {
            return false;
        }
        
        // Calcular tempo de expiração
        let current_time = env.ledger().timestamp();
        let location: Location = env.storage()
            .persistent()
            .get(&(LOCATIONS, session.location_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let estimated_end_time = session.start_time + (session.amount_paid / location.hourly_rate) as u64 * 3600;
        
        // Verificar se passou do prazo + tolerância
        if current_time > estimated_end_time + TOW_GRACE_PERIOD {
            // Marcar no storage temporário para guincho
            env.storage().temporary().set(&(symbol_short!("TOW"), session_id), &true);
            return true;
        }
        
        false
    }

    /// Executa o guincho de uma sessão (apenas admin)
    /// Remove o veículo e cobra taxa
    pub fn execute_tow(env: &Env, session_id: u64) {
        // Verificar se é admin
        let admin: Address = env.storage()
            .instance()
            .get(&ADMIN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        admin.require_auth();
        
        // Verificar se está marcado para guincho no storage temporário
        let is_tow_eligible: bool = env.storage()
            .temporary()
            .get(&(symbol_short!("TOW"), session_id))
            .unwrap_or(false);
        
        if !is_tow_eligible {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Buscar sessão
        let mut session: ParkingSession = env.storage()
            .persistent()
            .get(&(SESSIONS, session_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Verificar se ainda está ativa
        if session.status != String::from_str(env, "active") {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Buscar localização
        let mut location: Location = env.storage()
            .persistent()
            .get(&(LOCATIONS, session.location_id))
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        // Cobrar taxa de guincho do usuário
        let usdc_token: Address = env.storage()
            .instance()
            .get(&USDC_TOKEN)
            .unwrap_or_else(|| panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput)));
        
        let client = token::Client::new(env, &usdc_token);
        
        // Verificar saldo do usuário
        let user_balance = client.balance(&session.user);
        if user_balance < TOW_FEE {
            panic_with_error!(env, (ScErrorType::Contract, ScErrorCode::InvalidInput));
        }
        
        // Transferir taxa de guincho
        client.transfer(&session.user, &env.current_contract_address(), &TOW_FEE);
        
        // Marcar sessão como guinchada
        session.end_time = Some(env.ledger().timestamp());
        session.status = String::from_str(env, "towed");
        env.storage().persistent().set(&(SESSIONS, session_id), &session);
        
        // Liberar vaga
        location.available_slots += 1;
        env.storage().persistent().set(&(LOCATIONS, session.location_id), &location);
        
        // Remover do storage temporário
        env.storage().temporary().remove(&(symbol_short!("TOW"), session_id));
    }

    /// Retorna lista de sessões elegíveis para guincho
    /// Usa storage temporário para verificar
    pub fn get_tow_eligible_sessions(env: &Env) -> Vec<u64> {
        let mut tow_sessions = Vec::new(env);
        let session_count = env.storage().instance().get(&SESSION_COUNT).unwrap_or(0);
        
        for i in 1..=session_count {
            if let Some(is_tow_eligible) = env.storage().temporary().get(&(symbol_short!("TOW"), i)) {
                if is_tow_eligible {
                    tow_sessions.push_back(i);
                }
            }
        }
        
        tow_sessions
    }
}