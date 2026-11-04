-- ============================================================
-- VehiServe :: Seed demo USER + ADMIN accounts
-- Run AFTER seed-service-centers.sql and seed-sc-admins.sql:
--   psql -U vehiserve -d vehiserve -f seed-demo-users.sql
-- Password for every account: "demo1234"  (BCrypt strength 10)
-- ============================================================

BEGIN;

DELETE FROM users WHERE email IN ('user@vehiserve.com', 'admin@vehiserve.com');

INSERT INTO users (name, email, phone, password, role, centre_id, created_at) VALUES
  ('Demo User',  'user@vehiserve.com',  '9876543210', '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'USER',  NULL, now()),
  ('Platform Admin', 'admin@vehiserve.com', '9876500000', '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'ADMIN', NULL, now());

COMMIT;

SELECT id, name, email, role FROM users ORDER BY role, id;
