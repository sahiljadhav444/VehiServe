-- ============================================================
-- VehiServe :: Seed one SERVICE_CENTER admin login per Pune centre
-- Run AFTER seed-service-centers.sql so centre IDs 1..12 exist.
--   psql -U vehiserve -d vehiserve -f seed-sc-admins.sql
-- Password for every account: "demo1234"
-- BCrypt hash below is generated with strength 10.
-- ============================================================

BEGIN;

DELETE FROM users WHERE role = 'SERVICE_CENTER_ADMIN';

-- BCrypt("demo1234", 10)
-- Matches Spring Security's BCryptPasswordEncoder default strength.
INSERT INTO users (name, email, password, role, centre_id, created_at) VALUES
  ('AutoCare Pro – Kothrud (Owner)',     'sc1@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 1,  now()),
  ('SpeedFix Baner (Owner)',              'sc2@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 2,  now()),
  ('BikePoint Hinjewadi (Owner)',         'sc3@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 3,  now()),
  ('QuickFix Viman Nagar (Owner)',        'sc4@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 4,  now()),
  ('CarCraft Aundh (Owner)',              'sc5@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 5,  now()),
  ('MotorHub Wakad (Owner)',              'sc6@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 6,  now()),
  ('Wheelz Care Hadapsar (Owner)',        'sc7@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 7,  now()),
  ('Torque Masters Kharadi (Owner)',      'sc8@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 8,  now()),
  ('PitStop Shivaji Nagar (Owner)',       'sc9@vehiserve.com',  '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 9,  now()),
  ('DriveWell Pimpri (Owner)',            'sc10@vehiserve.com', '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 10, now()),
  ('GearUp Magarpatta (Owner)',           'sc11@vehiserve.com', '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 11, now()),
  ('EliteAuto Koregaon Park (Owner)',     'sc12@vehiserve.com', '$2b$10$yGrk1f4DWXt2hdCTPfl69uDOXOsgHP2XNiFVzLSFgyIhQv290R8wm', 'SERVICE_CENTER_ADMIN', 12, now());

COMMIT;

-- Verify: one owner per centre
SELECT u.id, u.email, u.centre_id, s.name
FROM users u
LEFT JOIN service_centers s ON s.id = u.centre_id
WHERE u.role = 'SERVICE_CENTER_ADMIN'
ORDER BY u.centre_id;
