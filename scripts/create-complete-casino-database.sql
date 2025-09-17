-- Complete casino database schema with all necessary tables

-- Users table with enhanced fields
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    cpf VARCHAR(14) UNIQUE,
    password_hash VARCHAR(255),
    role ENUM('admin', 'user') DEFAULT 'user',
    balance DECIMAL(15,2) DEFAULT 0.00,
    total_deposits DECIMAL(15,2) DEFAULT 0.00,
    total_withdrawals DECIMAL(15,2) DEFAULT 0.00,
    total_bonus DECIMAL(15,2) DEFAULT 0.00,
    vip_level INT DEFAULT 0,
    loyalty_points INT DEFAULT 0,
    kyc_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Preferences
    language ENUM('pt', 'en', 'es') DEFAULT 'pt',
    notifications BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    theme ENUM('dark', 'light') DEFAULT 'dark',
    
    -- Statistics
    games_played INT DEFAULT 0,
    total_wins INT DEFAULT 0,
    total_losses INT DEFAULT 0,
    biggest_win DECIMAL(15,2) DEFAULT 0.00,
    favorite_game VARCHAR(100),
    play_time INT DEFAULT 0, -- in minutes
    
    INDEX idx_email (email),
    INDEX idx_cpf (cpf),
    INDEX idx_kyc_status (kyc_status),
    INDEX idx_vip_level (vip_level)
);

-- Payment methods table
CREATE TABLE IF NOT EXISTS payment_methods (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    type ENUM('pix', 'credit_card', 'debit_card', 'crypto', 'bank_transfer') NOT NULL,
    
    -- PIX data
    pix_key VARCHAR(255),
    pix_name VARCHAR(255),
    pix_cpf VARCHAR(14),
    
    -- Card data
    card_name VARCHAR(255),
    card_number_masked VARCHAR(20),
    card_brand VARCHAR(20),
    card_expiry VARCHAR(7),
    
    -- Crypto data
    crypto_type VARCHAR(20),
    crypto_address VARCHAR(255),
    
    -- Bank data
    bank_code VARCHAR(10),
    bank_name VARCHAR(100),
    account_type ENUM('checking', 'savings'),
    account_number VARCHAR(20),
    agency VARCHAR(10),
    
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type)
);

-- Deposits table with enhanced tracking
CREATE TABLE IF NOT EXISTS deposits (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    bonus_amount DECIMAL(15,2) DEFAULT 0.00,
    method ENUM('pix', 'credit_card', 'debit_card', 'crypto', 'bank_transfer') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    
    -- Transaction details
    transaction_id VARCHAR(100) UNIQUE,
    external_id VARCHAR(100),
    gateway VARCHAR(50),
    fees DECIMAL(15,2) DEFAULT 0.00,
    net_amount DECIMAL(15,2) NOT NULL,
    
    -- PIX specific
    pix_key VARCHAR(255),
    pix_qr_code TEXT,
    pix_tx_id VARCHAR(100),
    
    -- Card specific
    card_brand VARCHAR(20),
    card_last_four VARCHAR(4),
    authorization_code VARCHAR(50),
    
    -- Crypto specific
    crypto_type VARCHAR(20),
    crypto_address VARCHAR(255),
    crypto_tx_hash VARCHAR(255),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    
    -- Failure details
    failure_reason TEXT,
    failure_code VARCHAR(20),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_method (method),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_created_at (created_at)
);

-- Withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    method ENUM('pix', 'bank_transfer', 'crypto') NOT NULL,
    status ENUM('pending', 'processing', 'approved', 'completed', 'rejected', 'cancelled') DEFAULT 'pending',
    
    -- Transaction details
    transaction_id VARCHAR(100) UNIQUE,
    external_id VARCHAR(100),
    fees DECIMAL(15,2) DEFAULT 0.00,
    net_amount DECIMAL(15,2) NOT NULL,
    
    -- PIX/Bank details
    pix_key VARCHAR(255),
    bank_code VARCHAR(10),
    account_number VARCHAR(20),
    agency VARCHAR(10),
    account_holder VARCHAR(255),
    
    -- Crypto details
    crypto_type VARCHAR(20),
    crypto_address VARCHAR(255),
    crypto_tx_hash VARCHAR(255),
    
    -- Admin details
    approved_by VARCHAR(50),
    approved_at TIMESTAMP NULL,
    rejection_reason TEXT,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_method (method),
    INDEX idx_created_at (created_at)
);

-- Games table
CREATE TABLE IF NOT EXISTS games (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category ENUM('slots', 'crash', 'mines', 'plinko', 'blackjack', 'roulette', 'baccarat', 'poker', 'live') NOT NULL,
    provider ENUM('pragmatic', 'evolution', 'playngo', 'netent', 'spribe', 'internal') NOT NULL,
    image_url VARCHAR(500),
    rtp DECIMAL(5,2) NOT NULL,
    min_bet DECIMAL(10,2) NOT NULL,
    max_bet DECIMAL(15,2) NOT NULL,
    max_win DECIMAL(15,2) NOT NULL,
    jackpot DECIMAL(15,2) DEFAULT 0.00,
    
    -- Game properties
    volatility ENUM('low', 'medium', 'high') DEFAULT 'medium',
    paylines INT,
    reels INT,
    
    -- Status flags
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    demo_available BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    description TEXT,
    features JSON,
    popularity INT DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_category (category),
    INDEX idx_provider (provider),
    INDEX idx_is_active (is_active),
    INDEX idx_is_featured (is_featured),
    INDEX idx_popularity (popularity)
);

-- Game sessions table
CREATE TABLE IF NOT EXISTS game_sessions (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    game_id VARCHAR(50) NOT NULL,
    provider VARCHAR(20) NOT NULL,
    balance DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'BRL',
    language VARCHAR(2) DEFAULT 'pt',
    return_url VARCHAR(500),
    lobby_url VARCHAR(500),
    status ENUM('active', 'expired', 'closed') DEFAULT 'active',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    closed_at TIMESTAMP NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_game_id (game_id),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
);

-- Game results table
CREATE TABLE IF NOT EXISTS game_results (
    id VARCHAR(50) PRIMARY KEY,
    session_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    game_id VARCHAR(50) NOT NULL,
    provider VARCHAR(20) NOT NULL,
    
    -- Bet details
    bet_amount DECIMAL(15,2) NOT NULL,
    win_amount DECIMAL(15,2) DEFAULT 0.00,
    balance_before DECIMAL(15,2) NOT NULL,
    balance_after DECIMAL(15,2) NOT NULL,
    
    -- Game specific
    game_round VARCHAR(100),
    game_data JSON,
    
    -- Transaction
    transaction_id VARCHAR(100) UNIQUE,
    external_transaction_id VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_game_id (game_id),
    INDEX idx_created_at (created_at)
);

-- Bonuses table
CREATE TABLE IF NOT EXISTS bonuses (
    id VARCHAR(50) PRIMARY KEY,
    type ENUM('welcome', 'deposit', 'cashback', 'loyalty', 'tournament', 'referral', 'birthday', 'reload') NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Bonus rules
    percentage DECIMAL(5,2) DEFAULT 0.00,
    fixed_amount DECIMAL(15,2) DEFAULT 0.00,
    max_amount DECIMAL(15,2) DEFAULT 0.00,
    min_deposit DECIMAL(15,2) DEFAULT 0.00,
    
    -- Requirements
    wagering_requirement INT DEFAULT 0,
    valid_days INT DEFAULT 30,
    max_bet DECIMAL(10,2) DEFAULT 0.00,
    
    -- Restrictions
    game_restrictions JSON,
    country_restrictions JSON,
    vip_level_min INT DEFAULT 0,
    vip_level_max INT DEFAULT 5,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    auto_apply BOOLEAN DEFAULT FALSE,
    
    -- Limits
    max_uses_per_user INT DEFAULT 1,
    max_total_uses INT DEFAULT 0,
    current_uses INT DEFAULT 0,
    
    -- Dates
    starts_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_type (type),
    INDEX idx_is_active (is_active),
    INDEX idx_expires_at (expires_at)
);

-- User bonuses table
CREATE TABLE IF NOT EXISTS user_bonuses (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    bonus_id VARCHAR(50) NOT NULL,
    
    -- Bonus details
    bonus_amount DECIMAL(15,2) NOT NULL,
    wagering_requirement DECIMAL(15,2) NOT NULL,
    wagering_completed DECIMAL(15,2) DEFAULT 0.00,
    
    -- Status
    status ENUM('active', 'completed', 'expired', 'cancelled', 'forfeited') DEFAULT 'active',
    
    -- Dates
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    completed_at TIMESTAMP NULL,
    
    -- Related deposit
    deposit_id VARCHAR(50),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (bonus_id) REFERENCES bonuses(id) ON DELETE CASCADE,
    FOREIGN KEY (deposit_id) REFERENCES deposits(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_bonus_id (bonus_id),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
);

-- Tournaments table
CREATE TABLE IF NOT EXISTS tournaments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Tournament settings
    game_ids JSON, -- Array of game IDs
    entry_fee DECIMAL(15,2) DEFAULT 0.00,
    prize_pool DECIMAL(15,2) NOT NULL,
    max_participants INT DEFAULT 0,
    min_participants INT DEFAULT 2,
    
    -- Dates
    registration_starts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    registration_ends TIMESTAMP NOT NULL,
    starts_at TIMESTAMP NOT NULL,
    ends_at TIMESTAMP NOT NULL,
    
    -- Status
    status ENUM('upcoming', 'registration', 'active', 'finished', 'cancelled') DEFAULT 'upcoming',
    
    -- Leaderboard settings
    leaderboard_type ENUM('highest_win', 'biggest_multiplier', 'total_wins', 'most_rounds') DEFAULT 'highest_win',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_status (status),
    INDEX idx_starts_at (starts_at),
    INDEX idx_ends_at (ends_at)
);

-- Tournament participants table
CREATE TABLE IF NOT EXISTS tournament_participants (
    id VARCHAR(50) PRIMARY KEY,
    tournament_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    
    -- Performance
    score DECIMAL(15,2) DEFAULT 0.00,
    position INT DEFAULT 0,
    prize_won DECIMAL(15,2) DEFAULT 0.00,
    
    -- Participation
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_tournament_user (tournament_id, user_id),
    INDEX idx_tournament_id (tournament_id),
    INDEX idx_user_id (user_id),
    INDEX idx_score (score)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50),
    type ENUM('info', 'success', 'warning', 'error', 'promotion') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Metadata
    action_url VARCHAR(500),
    image_url VARCHAR(500),
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_global BOOLEAN DEFAULT FALSE,
    
    -- Targeting
    vip_level_min INT DEFAULT 0,
    vip_level_max INT DEFAULT 5,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_is_read (is_read),
    INDEX idx_is_global (is_global),
    INDEX idx_created_at (created_at)
);

-- KYC documents table
CREATE TABLE IF NOT EXISTS kyc_documents (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    type ENUM('identity', 'address', 'income', 'selfie') NOT NULL,
    
    -- Document details
    document_number VARCHAR(50),
    document_type VARCHAR(20), -- CPF, RG, CNH, etc.
    file_url VARCHAR(500) NOT NULL,
    file_name VARCHAR(255),
    file_size INT,
    
    -- Verification
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    reviewed_by VARCHAR(50),
    reviewed_at TIMESTAMP NULL,
    rejection_reason TEXT,
    
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_status (status)
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50),
    admin_id VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(50),
    
    -- Details
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_admin_id (admin_id),
    INDEX idx_action (action),
    INDEX idx_entity_type (entity_type),
    INDEX idx_created_at (created_at)
);

-- System settings table
CREATE TABLE IF NOT EXISTS system_settings (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    key_name VARCHAR(100) NOT NULL,
    value TEXT,
    data_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    description TEXT,
    
    is_public BOOLEAN DEFAULT FALSE,
    updated_by VARCHAR(50),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_category_key (category, key_name),
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_category (category),
    INDEX idx_is_public (is_public)
);

-- Insert default games
INSERT IGNORE INTO games (id, name, category, provider, image_url, rtp, min_bet, max_bet, max_win, jackpot, volatility, is_featured, is_new, description) VALUES
('gates-of-olympus', 'Gates of Olympus', 'slots', 'pragmatic', '/gates-of-olympus-slot-game.jpg', 96.50, 0.20, 125.00, 5000.00, 125000.00, 'high', TRUE, FALSE, 'Jogue com os deuses do Olimpo neste slot épico com multiplicadores até 500x!'),
('sweet-bonanza', 'Sweet Bonanza', 'slots', 'pragmatic', '/sweet-bonanza-slot.png', 96.48, 0.20, 125.00, 21100.00, 75000.00, 'high', TRUE, FALSE, 'Doces prêmios te esperam neste slot colorido e divertido!'),
('crash-game', 'Crash Game', 'crash', 'spribe', '/generic-crash-game.png', 99.00, 1.00, 1000.00, 1000.00, 0.00, 'high', TRUE, FALSE, 'Aposte e retire antes do crash! Multiplicadores até 1000x!'),
('mines', 'Mines', 'mines', 'spribe', '/mines-casino-game.jpg', 97.00, 1.00, 100.00, 5000.00, 50000.00, 'medium', FALSE, TRUE, 'Encontre os diamantes e evite as minas neste jogo de estratégia!'),
('plinko', 'Plinko', 'plinko', 'spribe', '/plinko-casino-game.jpg', 98.00, 1.00, 100.00, 1000.00, 75000.00, 'medium', FALSE, FALSE, 'Solte a bola e torça para ela cair no melhor multiplicador!'),
('lightning-roulette', 'Lightning Roulette', 'live', 'evolution', '/lightning-roulette-live-casino.jpg', 97.30, 1.00, 5000.00, 500.00, 200000.00, 'medium', TRUE, FALSE, 'Roleta ao vivo com multiplicadores de raio até 500x!');

-- Insert default bonuses
INSERT IGNORE INTO bonuses (id, type, name, description, percentage, max_amount, min_deposit, wagering_requirement, valid_days, is_active) VALUES
('welcome-100', 'welcome', 'Bônus de Boas-vindas 100%', 'Dobre seu primeiro depósito até R$ 1.000', 100.00, 1000.00, 50.00, 35, 30, TRUE),
('deposit-50', 'deposit', 'Bônus de Depósito 50%', '50% de bônus em todos os depósitos', 50.00, 500.00, 100.00, 25, 7, TRUE),
('cashback-10', 'cashback', 'Cashback Semanal 10%', '10% de cashback nas suas perdas semanais', 10.00, 200.00, 0.00, 1, 7, TRUE);

-- Insert default system settings
INSERT IGNORE INTO system_settings (id, category, key_name, value, data_type, description, is_public) VALUES
('min-deposit', 'payments', 'min_deposit_amount', '10.00', 'number', 'Valor mínimo de depósito', TRUE),
('max-deposit', 'payments', 'max_deposit_amount', '50000.00', 'number', 'Valor máximo de depósito', TRUE),
('min-withdrawal', 'payments', 'min_withdrawal_amount', '20.00', 'number', 'Valor mínimo de saque', TRUE),
('max-withdrawal', 'payments', 'max_withdrawal_amount', '10000.00', 'number', 'Valor máximo de saque', TRUE),
('pix-account', 'payments', 'pix_account', '12997286840', 'string', 'Conta PIX para recebimento', FALSE),
('site-name', 'general', 'site_name', 'Next Bet', 'string', 'Nome da plataforma', TRUE),
('support-email', 'general', 'support_email', 'suporte@nextbet.com', 'string', 'Email de suporte', TRUE),
('kyc-required', 'security', 'kyc_required_for_withdrawal', 'true', 'boolean', 'KYC obrigatório para saques', TRUE);
