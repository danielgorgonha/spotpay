#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, String};

// ============================================================================
// FUNÇÕES AUXILIARES PARA TESTES
// ============================================================================

fn create_token_contract(e: &Env) -> Address {
    // Simular um token USDC para testes
    Address::generate(e)
}

fn create_spotpay_contract(e: &Env) -> Address {
    e.register_contract(None, SpotPay)
}

fn create_admin(e: &Env) -> Address {
    Address::generate(e)
}

fn create_user(e: &Env) -> Address {
    Address::generate(e)
}


// ============================================================================
// TESTES BÁSICOS
// ============================================================================

#[test]
fn test_initialize() {
    let e = Env::default();
    let admin = create_admin(&e);
    let token = create_token_contract(&e);
    let contract = create_spotpay_contract(&e);
    
    let client = SpotPayClient::new(&e, &contract);
    client.initialize(&admin, &token);
    
    // Verificar se foi inicializado
    assert_eq!(client.get_session_count(), 0);
    assert_eq!(client.get_location_count(), 0);
}

#[test]
fn test_get_session_count() {
    let e = Env::default();
    let admin = create_admin(&e);
    let token = create_token_contract(&e);
    let contract = create_spotpay_contract(&e);
    
    let client = SpotPayClient::new(&e, &contract);
    client.initialize(&admin, &token);
    
    // Verificar contador inicial
    assert_eq!(client.get_session_count(), 0);
}

#[test]
fn test_get_location_count() {
    let e = Env::default();
    let admin = create_admin(&e);
    let token = create_token_contract(&e);
    let contract = create_spotpay_contract(&e);
    
    let client = SpotPayClient::new(&e, &contract);
    client.initialize(&admin, &token);
    
    // Verificar contador inicial
    assert_eq!(client.get_location_count(), 0);
}

// ============================================================================
// TESTES DE FUNCIONALIDADE (SEM AUTENTICAÇÃO)
// ============================================================================

#[test]
fn test_contract_compiles() {
    // Teste básico para verificar se o contrato compila
    let e = Env::default();
    let contract = create_spotpay_contract(&e);
    let _client = SpotPayClient::new(&e, &contract);
    
    // Se chegou até aqui, o contrato compilou com sucesso
    assert!(true);
}


// ============================================================================
// TESTES DE ESTRUTURAS DE DADOS
// ============================================================================

#[test]
fn test_parking_session_structure() {
    let e = Env::default();
    let user = create_user(&e);
    
    let session = ParkingSession {
        id: 1,
        user: user.clone(),
        location_id: 1,
        start_time: 1000,
        end_time: None,
        amount_paid: 1100i128,
        status: String::from_str(&e, "active"),
    };
    
    assert_eq!(session.id, 1);
    assert_eq!(session.user, user);
    assert_eq!(session.location_id, 1);
    assert_eq!(session.amount_paid, 1100i128);
    assert_eq!(session.status, String::from_str(&e, "active"));
}

#[test]
fn test_location_structure() {
    let e = Env::default();
    let owner = create_user(&e);
    
    let location = Location {
        id: 1,
        name: String::from_str(&e, "Test Location"),
        owner: owner.clone(),
        hourly_rate: 550i128,
        is_active: true,
        total_slots: 10,
        available_slots: 10,
    };
    
    assert_eq!(location.id, 1);
    assert_eq!(location.name, String::from_str(&e, "Test Location"));
    assert_eq!(location.owner, owner);
    assert_eq!(location.hourly_rate, 550i128);
    assert!(location.is_active);
    assert_eq!(location.total_slots, 10);
    assert_eq!(location.available_slots, 10);
}

// ============================================================================
// TESTES DE VALIDAÇÃO
// ============================================================================

#[test]
fn test_constants() {
    // Verificar se as constantes estão definidas corretamente
    assert_eq!(SYSTEM_FEE_RATE, 50); // 0.5%
    assert_eq!(LOCATION_FEE_RATE, 500); // 5%
}

#[test]
fn test_symbol_constants() {
    let _e = Env::default();
    
    // Verificar se os símbolos estão definidos
    let _usdc_token = symbol_short!("USDC");
    let _admin = symbol_short!("ADMIN");
    let _sessions = symbol_short!("SESSIONS");
    let _locations = symbol_short!("LOCATIONS");
    
    // Se chegou até aqui, os símbolos estão definidos
    assert!(true);
}