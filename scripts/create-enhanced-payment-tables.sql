-- Tabelas para sistema de pagamentos melhorado

-- Tabela para pagamentos com cartão
CREATE TABLE IF NOT EXISTS card_payments (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    card_number VARCHAR(20) NOT NULL, -- Apenas últimos 4 dígitos
    card_holder VARCHAR(255) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    gateway ENUM('stripe', 'mercadopago', 'pagseguro') NOT NULL,
    transaction_id VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabela para saques
CREATE TABLE IF NOT EXISTS withdrawals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method ENUM('pix', 'bank_transfer') NOT NULL,
    details JSON NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'rejected') DEFAULT 'pending',
    admin_notes TEXT,
    processed_by VARCHAR(36),
    processed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (processed_by) REFERENCES users(id)
);

-- Tabela para configurações da plataforma
CREATE TABLE IF NOT EXISTS platform_settings (
    id VARCHAR(36) PRIMARY KEY,
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_by VARCHAR(36),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Inserir configurações padrão
INSERT IGNORE INTO platform_settings (id, setting_key, setting_value, description) VALUES
('pix-account', 'pix_account_number', '12997286840', 'Conta PIX principal da plataforma'),
('min-deposit', 'min_deposit_amount', '10.00', 'Valor mínimo de depósito'),
('max-deposit', 'max_deposit_amount', '50000.00', 'Valor máximo de depósito'),
('min-withdrawal', 'min_withdrawal_amount', '20.00', 'Valor mínimo de saque'),
('max-withdrawal', 'max_withdrawal_amount', '25000.00', 'Valor máximo de saque'),
('platform-name', 'platform_name', 'Casino Platform Pro', 'Nome da plataforma'),
('support-email', 'support_email', 'suporte@casinoplataforma.com', 'Email de suporte'),
('maintenance-mode', 'maintenance_mode', 'false', 'Modo de manutenção');

-- Índices para performance
CREATE INDEX idx_card_payments_user_id ON card_payments(user_id);
CREATE INDEX idx_card_payments_status ON card_payments(status);
CREATE INDEX idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);
