-- Criação das tabelas para sistema de bônus e promoções

-- Tabela de bônus
CREATE TABLE IF NOT EXISTS bonuses (
    id VARCHAR(36) PRIMARY KEY,
    type ENUM('welcome', 'deposit', 'cashback', 'vip', 'promo_code', 'tournament', 'referral', 'birthday') NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    amount DECIMAL(10,2) DEFAULT 0,
    percentage DECIMAL(5,2) DEFAULT 0,
    min_deposit DECIMAL(10,2),
    max_bonus DECIMAL(10,2),
    wagering_requirement INT DEFAULT 1,
    valid_from DATETIME NOT NULL,
    valid_to DATETIME NOT NULL,
    is_active BOOLEAN DEFAULT true,
    promo_code VARCHAR(50),
    usage_limit INT,
    used_count INT DEFAULT 0,
    conditions JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de bônus dos usuários
CREATE TABLE IF NOT EXISTS user_bonuses (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    bonus_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    wagering_required DECIMAL(10,2) NOT NULL,
    wagering_completed DECIMAL(10,2) DEFAULT 0,
    status ENUM('active', 'completed', 'expired', 'cancelled') DEFAULT 'active',
    granted_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (bonus_id) REFERENCES bonuses(id)
);

-- Tabela de torneios
CREATE TABLE IF NOT EXISTS tournaments (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    game_id VARCHAR(36),
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    entry_fee DECIMAL(10,2) DEFAULT 0,
    prize_pool DECIMAL(10,2) NOT NULL,
    max_participants INT DEFAULT 100,
    status ENUM('upcoming', 'active', 'completed', 'cancelled') DEFAULT 'upcoming',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de participantes dos torneios
CREATE TABLE IF NOT EXISTS tournament_participants (
    id VARCHAR(36) PRIMARY KEY,
    tournament_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    joined_at DATETIME NOT NULL,
    score DECIMAL(10,2) DEFAULT 0,
    position INT,
    prize_won DECIMAL(10,2) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY unique_tournament_user (tournament_id, user_id)
);

-- Adicionar colunas VIP na tabela users se não existirem
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS vip_points INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS vip_level INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS bonus_balance DECIMAL(10,2) DEFAULT 0;

-- Inserir bônus padrão
INSERT IGNORE INTO bonuses (id, type, name, description, amount, percentage, wagering_requirement, valid_from, valid_to, is_active) VALUES
('welcome-bonus-1', 'welcome', 'Bônus de Boas-vindas', 'Receba R$ 100 de bônus ao se cadastrar!', 100.00, 0, 35, '2024-01-01 00:00:00', '2025-12-31 23:59:59', true),
('deposit-bonus-1', 'deposit', 'Bônus de Primeiro Depósito', 'Ganhe 100% até R$ 500 no seu primeiro depósito!', 0, 100, 40, '2024-01-01 00:00:00', '2025-12-31 23:59:59', true),
('promo-vip100', 'promo_code', 'Código VIP', 'Bônus especial de R$ 200 para membros VIP', 200.00, 0, 30, '2024-01-01 00:00:00', '2025-12-31 23:59:59', true);

UPDATE bonuses SET promo_code = 'VIP100' WHERE id = 'promo-vip100';
UPDATE bonuses SET max_bonus = 500.00, min_deposit = 50.00 WHERE id = 'deposit-bonus-1';
