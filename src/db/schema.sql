CREATE TABLE IF NOT EXISTS accounts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text NOT NULL,
  currency          text NOT NULL DEFAULT 'USD',

  starting_balance  numeric(16,2) NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trades (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id      uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,

  market          text NOT NULL CHECK (market IN ('forex', 'crypto', 'other')),
  symbol          text NOT NULL,                     
  direction       text NOT NULL CHECK (direction IN ('long', 'short')),

  entry_price     numeric(20,8) NOT NULL CHECK (entry_price > 0),
  exit_price      numeric(20,8) CHECK (exit_price > 0),
  stop_loss       numeric(20,8) CHECK (stop_loss > 0),
  take_profit     numeric(20,8) CHECK (take_profit > 0),
  size            numeric(20,8) NOT NULL CHECK (size > 0),   


  risk_amount     numeric(16,2) CHECK (risk_amount > 0),
  fees            numeric(16,2) NOT NULL DEFAULT 0,

  pnl             numeric(16,2),

  opened_at       timestamptz NOT NULL,
  closed_at       timestamptz,

  strategy        text,
  tags            text[] NOT NULL DEFAULT '{}',
  notes           text,
  screenshot_url  text,

  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),


  CONSTRAINT closed_together CHECK (
    (closed_at IS NULL) = (pnl IS NULL) AND (closed_at IS NULL) = (exit_price IS NULL)
  ),
  CONSTRAINT closes_after_open CHECK (closed_at IS NULL OR closed_at >= opened_at)
);

CREATE INDEX IF NOT EXISTS idx_trades_account_opened ON trades(account_id, opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_trades_closed ON trades(closed_at);


INSERT INTO accounts (name, currency, starting_balance)
SELECT 'Main account', 'USD', 0
WHERE NOT EXISTS (SELECT 1 FROM accounts);

CREATE TABLE IF NOT EXISTS users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text NOT NULL,
  name           text NOT NULL,
  password_hash  text NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email));

CREATE TABLE IF NOT EXISTS sessions (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

ALTER TABLE accounts ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);

CREATE TABLE IF NOT EXISTS login_attempts (
  key       text PRIMARY KEY,  
  count     integer NOT NULL,
  reset_at  timestamptz NOT NULL
);