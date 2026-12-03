CREATE TABLE IF NOT EXISTS accounts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text NOT NULL,
  currency          text NOT NULL DEFAULT 'USD',
  -- the equity curve and drawdown start from here
  starting_balance  numeric(16,2) NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trades (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id      uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,

  market          text NOT NULL CHECK (market IN ('forex', 'crypto', 'other')),
  symbol          text NOT NULL,                      -- EURUSD, BTCUSDT
  direction       text NOT NULL CHECK (direction IN ('long', 'short')),

  entry_price     numeric(20,8) NOT NULL CHECK (entry_price > 0),
  exit_price      numeric(20,8) CHECK (exit_price > 0),
  stop_loss       numeric(20,8) CHECK (stop_loss > 0),
  take_profit     numeric(20,8) CHECK (take_profit > 0),
  size            numeric(20,8) NOT NULL CHECK (size > 0),   -- lots or coins

  -- what you stood to lose if the stop was hit, in account currency
  risk_amount     numeric(16,2) CHECK (risk_amount > 0),
  fees            numeric(16,2) NOT NULL DEFAULT 0,
  -- net result after fees, in account currency. NULL while the trade is open.
  pnl             numeric(16,2),

  opened_at       timestamptz NOT NULL,
  closed_at       timestamptz,

  strategy        text,
  tags            text[] NOT NULL DEFAULT '{}',
  notes           text,
  screenshot_url  text,

  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  -- a trade is either fully open or fully closed, never half-and-half
  CONSTRAINT closed_together CHECK (
    (closed_at IS NULL) = (pnl IS NULL) AND (closed_at IS NULL) = (exit_price IS NULL)
  ),
  CONSTRAINT closes_after_open CHECK (closed_at IS NULL OR closed_at >= opened_at)
);

CREATE INDEX IF NOT EXISTS idx_trades_account_opened ON trades(account_id, opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_trades_closed ON trades(closed_at);

-- One account to start with. Multiple accounts come later.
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
-- "Ada@x.com" and "ada@x.com" are the same person
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email));

-- The token itself lives only in the browser's cookie. We store its hash.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Every account now belongs to a user. Existing accounts stay unowned (NULL)
-- until the first person registers and adopts them.
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);