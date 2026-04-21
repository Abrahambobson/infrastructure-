-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK (role IN ('government', 'engineer', 'ngo', 'admin')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Infrastructure Assets Table
CREATE TABLE assets (
    id TEXT PRIMARY KEY, -- e.g. B001, D001
    name TEXT NOT NULL,
    asset_type TEXT NOT NULL, -- bridge, dam, road
    status TEXT DEFAULT 'safe',
    risk_score INT DEFAULT 0,
    location_lat DECIMAL,
    location_lng DECIMAL,
    last_maintenance DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Sensor Data Table
CREATE TABLE sensor_data (
    id BIGSERIAL PRIMARY KEY,
    asset_id TEXT REFERENCES assets(id),
    sensor_type TEXT NOT NULL, -- vibration, water_level, stress
    value DECIMAL NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT now()
);

-- Alerts Table
CREATE TABLE alerts (
    id BIGSERIAL PRIMARY KEY,
    asset_id TEXT REFERENCES assets(id),
    severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT,
    is_resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Blockchain Logs Cache
CREATE TABLE blockchain_logs (
    id SERIAL PRIMARY KEY,
    tx_hash TEXT UNIQUE,
    asset_id TEXT,
    event_type TEXT,
    description TEXT,
    data_hash TEXT,
    timestamp TIMESTAMPTZ
);
