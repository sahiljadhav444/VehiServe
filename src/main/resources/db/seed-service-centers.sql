-- ============================================================
-- VehiServe :: Reset service centers and seed 10 Pune centres
-- Run against the PostgreSQL `vehiserve` database.
--   psql -U vehiserve -d vehiserve -f seed-service-centers.sql
-- Safe to re-run: it wipes the service_centers table first.
-- ============================================================

BEGIN;

-- If bookings reference a service center by id, clear the FK-affected rows first.
-- (Booking entity stores centre by id/name snapshot, no hard FK, so this is a no-op
--  in the current schema, but included for safety on future migrations.)
-- DELETE FROM bookings WHERE centre_id IS NOT NULL;

DELETE FROM service_centers;
ALTER SEQUENCE service_centers_id_seq RESTART WITH 1;

INSERT INTO service_centers
    (name, owner_name, email, phone, address, city, rating, status, created_at)
VALUES
    ('AutoCare Pro – Kothrud',            'Rajesh Deshmukh', 'kothrud@autocarepro.in',      '+91 98220 11001', 'Shop 12, Karve Road, Kothrud',                'Pune', 4.8, 'approved', now()),
    ('SpeedFix Service Hub – Baner',      'Anita Joshi',     'baner@speedfix.in',           '+91 98220 11002', '45, Baner Main Road, Baner',                  'Pune', 4.6, 'approved', now()),
    ('BikePoint Station – Hinjewadi',     'Suresh Patil',    'hinjewadi@bikepoint.in',      '+91 98220 11003', 'Plot 8, Phase 1, Hinjewadi IT Park',          'Pune', 4.5, 'approved', now()),
    ('QuickFix Motors – Viman Nagar',     'Priya Kulkarni',  'vimannagar@quickfix.in',      '+91 98220 11004', '7, Airport Road, Viman Nagar',                'Pune', 4.4, 'approved', now()),
    ('CarCraft Garage – Aundh',           'Mahesh Shinde',   'aundh@carcraft.in',           '+91 98220 11005', '22, ITI Road, Aundh',                         'Pune', 4.7, 'approved', now()),
    ('MotorHub Service – Wakad',          'Neha Bhosale',    'wakad@motorhub.in',           '+91 98220 11006', 'Shop 5, Datta Mandir Road, Wakad',            'Pune', 4.3, 'approved', now()),
    ('Wheelz Care – Hadapsar',            'Vinod Jadhav',    'hadapsar@wheelzcare.in',      '+91 98220 11007', '19, Solapur Highway, Hadapsar',               'Pune', 4.2, 'approved', now()),
    ('Torque Masters – Kharadi',          'Kavita More',     'kharadi@torquemasters.in',    '+91 98220 11008', 'EON IT Park Road, Kharadi',                   'Pune', 4.6, 'approved', now()),
    ('PitStop Auto – Shivaji Nagar',      'Amit Gokhale',    'shivajinagar@pitstop.in',     '+91 98220 11009', 'FC Road, Shivaji Nagar',                      'Pune', 4.5, 'approved', now()),
    ('DriveWell Service – Pimpri',        'Sneha Kadam',     'pimpri@drivewell.in',         '+91 98220 11010', 'Mumbai-Pune Highway, Pimpri',                 'Pune', 4.4, 'approved', now()),
    ('GearUp Garage – Magarpatta',        'Rohit Salunkhe',  'magarpatta@gearup.in',        '+91 98220 11011', 'Cybercity Road, Magarpatta',                  'Pune', 4.7, 'approved', now()),
    ('EliteAuto – Koregaon Park',         'Deepika Rao',     'koregaon@eliteauto.in',       '+91 98220 11012', 'North Main Road, Koregaon Park',              'Pune', 4.9, 'approved', now());

COMMIT;

-- Verify
SELECT id, name, city, status FROM service_centers ORDER BY id;
