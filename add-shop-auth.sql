-- 店舗テーブルに認証情報を追加

-- 1. 店舗テーブルにログイン用カラムを追加
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS login_id TEXT,
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- 2. 各店舗にログインIDを設定（店舗名をベースに自動生成）
UPDATE shops SET login_id = 'zero' WHERE name = 'ZERO';
UPDATE shops SET login_id = 'aikoro' WHERE name = '♪あいどる×美少女系No1♪放課後 中標津店';
UPDATE shops SET login_id = 'black-cherry' WHERE name = 'ブラックチェリー';

-- 3. デフォルトパスワード設定（初期パスワード: shop123）
-- 注意: 本番環境では必ず変更してください
-- パスワードハッシュ化は後でアプリケーション側で実装
UPDATE shops SET password_hash = 'shop123' WHERE login_id IS NOT NULL;

-- 4. インデックス作成（ログインIDでの検索を高速化）
CREATE INDEX IF NOT EXISTS idx_shops_login_id ON shops(login_id);

-- 5. 確認クエリ
SELECT id, name, login_id, 
       CASE WHEN password_hash IS NOT NULL THEN '設定済み' ELSE '未設定' END as password_status
FROM shops
ORDER BY name;
