-- MotoPartNG baseline Category -> SubCategory seed
-- Applies to every existing Lane using lane-name semantics.
-- Safe to re-run: existing (lane, category) and (category, sub-category) pairs are skipped.
-- This intentionally does NOT create GlobalItems.
-- Review/refine lane-specific taxonomy in Super Admin before final production catalog lock.

BEGIN;

CREATE TEMP TABLE tmp_taxonomy_seed (
    lane_id UUID NOT NULL,
    category_name TEXT NOT NULL,
    category_description TEXT,
    subcategory_name TEXT NOT NULL,
    subcategory_description TEXT
) ON COMMIT DROP;

WITH category_templates(category_name, category_description, subcategories) AS (
VALUES
    ('Engine & Drivetrain', 'Engine assemblies, internal engine components, lubrication, timing and related drivetrain components.', ARRAY['Engine Assembly','Cylinder Head','Cylinder Block','Pistons & Rings','Connecting Rods','Crankshaft','Camshaft','Valves & Valve Train','Timing System','Gaskets & Seals','Oil Pump & Lubrication','Engine Mounts','Engine Sensors','Engine Overhaul Components']),
    ('Transmission & Drivetrain', 'Manual, automatic and CVT transmission components and related drivetrain parts.', ARRAY['Manual Transmission','Automatic Transmission','CVT Transmission','Clutch','Clutch Plate','Clutch Cover','Clutch Release Bearing','Gearbox Components','Transmission Mounts','Differential','Driveshaft','CV Joints','Axle Shafts','Transfer Case']),
    ('Braking System', 'Brake system components for vehicle stopping and control.', ARRAY['Brake Pads','Brake Discs & Rotors','Brake Drums','Brake Shoes','Brake Calipers','Brake Master Cylinder','Wheel Cylinders','Brake Booster','Brake Hoses','Brake Lines','ABS Components','ABS Sensors','Parking Brake Components']),
    ('Suspension System', 'Vehicle suspension and chassis-control components.', ARRAY['Shock Absorbers','Struts','Coil Springs','Leaf Springs','Control Arms','Ball Joints','Stabilizer Links','Stabilizer Bushings','Suspension Bushings','Wheel Hubs','Wheel Bearings','Suspension Mounts','Air Suspension Components']),
    ('Steering System', 'Steering and directional-control components.', ARRAY['Steering Rack','Steering Gearbox','Power Steering Pump','Steering Column','Tie Rod Ends','Rack Ends','Drag Links','Pitman Arms','Idler Arms','Steering Knuckles','Power Steering Hoses']),
    ('Electrical & Ignition', 'Vehicle electrical, ignition, charging and electronic components.', ARRAY['Battery','Alternator','Starter Motor','Spark Plugs','Glow Plugs','Ignition Coils','Distributors','Fuses & Relays','Wiring Harness','Switches','Sensors','Electronic Control Modules','Ignition Components']),
    ('Body & Exterior', 'Vehicle body, exterior panels and related hardware.', ARRAY['Bumpers','Fenders','Bonnet/Hood','Grille','Doors','Door Handles','Door Hinges','Trunk/Boot Components','Side Mirrors','Mirror Components','Mudguards','Splash Guards','Body Panels','Window Regulators','Windscreen Components']),
    ('Filters & Maintenance Parts', 'Routine service, filtration and maintenance replacement parts.', ARRAY['Oil Filters','Air Filters','Fuel Filters','Cabin Filters','Transmission Filters','Spark Plugs','Belts','Tensioners','Wiper Blades','Wiper Motors','Service Kits']),
    ('Cooling System', 'Engine cooling and temperature-control components.', ARRAY['Radiator','Radiator Fans','Water Pump','Thermostat','Radiator Hoses','Expansion Tank','Coolant Reservoir','Temperature Sensors','Cooling System Caps','Intercooler']),
    ('Fuel System', 'Fuel storage, delivery, injection and air/fuel management components.', ARRAY['Fuel Pump','Fuel Injectors','Carburetors','Fuel Tank','Fuel Filter','Fuel Lines & Hoses','Fuel Pressure Regulators','Throttle Body','Fuel Rails','Fuel Tank Components']),
    ('Lighting', 'Exterior and interior vehicle lighting components.', ARRAY['Headlights','Tail Lights','Brake Lights','Fog Lights','Indicators/Turn Signals','Daytime Running Lights','Parking Lights','Interior Lights','Number Plate Lights','Bulbs','LED Modules']),
    ('Interior', 'Vehicle cabin, dashboard, seating and interior trim components.', ARRAY['Dashboard Components','Instrument Cluster','Seats & Seat Components','Seat Belts','Door Trim','Door Locks','Window Switches','Interior Handles','Consoles','Steering Wheels','Pedals','Floor Mats','Interior Trim']),
    ('Air Conditioning & Climate Control', 'Vehicle air-conditioning, heating and climate-control components.', ARRAY['AC Compressor','AC Condenser','Evaporator','Blower Motor','AC Expansion Valve','Receiver Drier','AC Pressure Sensors','AC Hoses','Cabin Filter','Heater Components','Climate Control Modules']),
    ('Wheels & Tyres', 'Tyres, wheels, rims and wheel-related components.', ARRAY['Wheels','Alloy Wheels','Steel Wheels','Wheel Nuts','Wheel Studs','Tyres','Wheel Covers','Wheel Spacers','Tyre Pressure Sensors']),
    ('Bearings & Seals', 'Bearings, seals, O-rings and related friction-management components.', ARRAY['Wheel Bearings','Engine Bearings','Main Bearings','Rod Bearings','Release Bearings','Hub Bearings','Oil Seals','O-Rings','Gaskets','Bearing Kits']),
    ('Belts, Chains & Tensioning', 'Timing and accessory drive belts, chains, pulleys and tensioning components.', ARRAY['Timing Belts','Timing Chains','Serpentine Belts','V-Belts','Tensioners','Idler Pulleys','Timing Chain Guides','Timing Chain Tensioners']),
    ('Accessories', 'Automotive accessories, convenience, security and aftermarket equipment.', ARRAY['Car Audio','Speakers','Android Head Units','Reverse Cameras','Parking Sensors','Alarm Systems','Central Locking','Dash Cameras','Phone Holders','USB Chargers','Vehicle Security Accessories']),
    ('Commercial Vehicle Parts', 'Spare parts for trucks, buses and other commercial or heavy-duty vehicles.', ARRAY['Heavy-Duty Brakes','Air Brake Components','Truck Suspension','Truck Clutch','Truck Transmission','Truck Steering','Truck Cooling','Truck Electrical','Trailer Components','Air Suspension']),
    ('Motorcycle Parts', 'Motorcycle spare parts and components.', ARRAY['Motorcycle Engines','Motorcycle Electrical','Motorcycle Transmission','Motorcycle Clutch','Motorcycle Brakes','Motorcycle Suspension','Motorcycle Wheels','Motorcycle Body & Accessories','Motorcycle Controls']),
    ('Industrial & Engineering Parts', 'Industrial, engineering, fabrication and specialized automotive production components.', ARRAY['Industrial Bearings','Hydraulic Components','Pneumatic Components','Machinery Components','Fabrication Hardware','Engineering Fasteners','Industrial Electrical','Workshop Consumables']),
    ('Tools & Workshop Equipment', 'Diagnostic tools, workshop equipment and automotive service tools.', ARRAY['Diagnostic Tools','OBD Scanners','Hydraulic Jacks','Jack Stands','Torque Wrenches','Hand Tools','Power Tools','Workshop Lights','Battery Chargers','Battery Testers']),
    ('Machinery & Equipment', 'Automotive machinery, equipment and workshop machinery.', ARRAY['Workshop Machinery','Lifting Equipment','Diagnostic Equipment','Compressors','Welding Equipment','Power Equipment','Machine Components']),
    ('Fasteners & Hardware', 'Fasteners, retainers, brackets and general mounting hardware.', ARRAY['Bolts','Nuts','Washers','Studs','Clips','Retainers','Brackets','Mounting Hardware','Body Fasteners'])
),
lane_profiles AS (
    SELECT
        l.id AS lane_id,
CASE
        WHEN LOWER(l.name) LIKE '%motorcycle%' THEN ARRAY['Motorcycle Parts']
        WHEN LOWER(l.name) LIKE '%heavy-duty%' OR LOWER(l.name) LIKE '%truck%' OR LOWER(l.name) LIKE '%bus%' OR LOWER(l.name) LIKE '%commercial%' OR LOWER(l.name) LIKE '%air brake%' THEN ARRAY['Commercial Vehicle Parts','Engine & Drivetrain','Transmission & Drivetrain','Braking System','Suspension System','Steering System','Electrical & Ignition','Body & Exterior']
        WHEN LOWER(l.name) LIKE '%industrial%' OR LOWER(l.name) LIKE '%engineering%' OR LOWER(l.name) LIKE '%fabrication%' THEN ARRAY['Industrial & Engineering Parts','Electrical & Ignition','Bearings & Seals','Fasteners & Hardware']
        WHEN LOWER(l.name) LIKE '%machinery%' THEN ARRAY['Machinery & Equipment','Tools & Workshop Equipment','Industrial & Engineering Parts']
        WHEN LOWER(l.name) LIKE '%diagnostic%' OR LOWER(l.name) LIKE '%workshop%' THEN ARRAY['Tools & Workshop Equipment']
        WHEN LOWER(l.name) LIKE '%tyres & wheels%' THEN ARRAY['Wheels & Tyres','Suspension System','Steering System']
        WHEN LOWER(l.name) LIKE '%wheels%' THEN ARRAY['Wheels & Tyres','Suspension System','Steering System']
        WHEN LOWER(l.name) LIKE '%body parts%' OR LOWER(l.name) LIKE '%body &%' OR LOWER(l.name) LIKE '%body%' THEN ARRAY['Body & Exterior','Lighting','Interior']
        WHEN LOWER(l.name) LIKE '%electrical%' OR LOWER(l.name) LIKE '%electronics%' THEN ARRAY['Electrical & Ignition','Lighting','Accessories']
        WHEN LOWER(l.name) LIKE '%lighting%' THEN ARRAY['Lighting','Electrical & Ignition']
        WHEN LOWER(l.name) LIKE '%accessories%' THEN ARRAY['Accessories','Interior','Lighting']
        WHEN LOWER(l.name) LIKE '%braking%' OR LOWER(l.name) LIKE '%brakes%' THEN ARRAY['Braking System','Suspension System']
        WHEN LOWER(l.name) LIKE '%suspension%' THEN ARRAY['Suspension System','Steering System','Braking System','Bearings & Seals']
        WHEN LOWER(l.name) LIKE '%steering%' THEN ARRAY['Steering System','Suspension System']
        WHEN LOWER(l.name) LIKE '%filters%' OR LOWER(l.name) LIKE '%bearings%' THEN ARRAY['Filters & Maintenance Parts','Bearings & Seals','Engine & Drivetrain']
        WHEN LOWER(l.name) LIKE '%engines%' OR LOWER(l.name) LIKE '%engine components%' OR LOWER(l.name) LIKE '%engine%' THEN ARRAY['Engine & Drivetrain','Cooling System','Fuel System','Electrical & Ignition','Filters & Maintenance Parts','Belts, Chains & Tensioning','Bearings & Seals']
        WHEN LOWER(l.name) LIKE '%transmission%' OR LOWER(l.name) LIKE '%gearbox%' OR LOWER(l.name) LIKE '%gearboxes%' OR LOWER(l.name) LIKE '%clutch%' THEN ARRAY['Transmission & Drivetrain','Engine & Drivetrain','Bearings & Seals']
        WHEN LOWER(l.name) LIKE '%used parts%' OR LOWER(l.name) LIKE '%new parts%' OR LOWER(l.name) LIKE '%new motor parts%' OR LOWER(l.name) LIKE '%automobile spare parts%' OR LOWER(l.name) LIKE '%auto parts%' OR LOWER(l.name) LIKE '%general auto parts%' OR LOWER(l.name) LIKE '%general motor parts%' OR LOWER(l.name) LIKE '%automobile parts%' THEN ARRAY['Engine & Drivetrain','Transmission & Drivetrain','Braking System','Suspension System','Steering System','Electrical & Ignition','Body & Exterior','Filters & Maintenance Parts','Cooling System','Fuel System','Lighting']
        ELSE ARRAY['Engine & Drivetrain','Transmission & Drivetrain','Braking System','Suspension System','Electrical & Ignition','Body & Exterior','Filters & Maintenance Parts']
    END AS category_names
    FROM "Lane" l
),
expanded AS (
    SELECT
        lp.lane_id,
        ct.category_name,
        ct.category_description,
        jsonb_array_elements_text(to_jsonb(ct.subcategories)) AS subcategory_name
    FROM lane_profiles lp
    JOIN category_templates ct
      ON ct.category_name = ANY(lp.category_names)
)
INSERT INTO tmp_taxonomy_seed (
    lane_id,
    category_name,
    category_description,
    subcategory_name,
    subcategory_description
)
SELECT DISTINCT
    lane_id,
    category_name,
    category_description,
    subcategory_name,
    category_name || ' component or replacement part.'
FROM expanded;

INSERT INTO "Category" (
    id,
    "laneId",
    name,
    description,
    status,
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid(),
    lane_id,
    category_name,
    category_description,
    'active',
    NOW(),
    NOW()
FROM (
    SELECT DISTINCT lane_id, category_name, category_description
    FROM tmp_taxonomy_seed
) t
WHERE NOT EXISTS (
    SELECT 1
    FROM "Category" c
    WHERE c."laneId" = t.lane_id
      AND c.name = t.category_name
);

INSERT INTO "SubCategory" (
    id,
    "categoryId",
    name,
    description,
    status,
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid(),
    c.id,
    t.subcategory_name,
    t.subcategory_description,
    'active',
    NOW(),
    NOW()
FROM (
    SELECT DISTINCT
        lane_id,
        category_name,
        subcategory_name,
        subcategory_description
    FROM tmp_taxonomy_seed
) t
JOIN "Category" c
  ON c."laneId" = t.lane_id
 AND c.name = t.category_name
WHERE NOT EXISTS (
    SELECT 1
    FROM "SubCategory" sc
    WHERE sc."categoryId" = c.id
      AND sc.name = t.subcategory_name
);

COMMIT;

-- Verification
SELECT COUNT(*) AS category_count FROM "Category";
SELECT COUNT(*) AS subcategory_count FROM "SubCategory";

SELECT COUNT(*) AS orphan_categories
FROM "Category" c
LEFT JOIN "Lane" l ON l.id = c."laneId"
WHERE l.id IS NULL;

SELECT COUNT(*) AS orphan_subcategories
FROM "SubCategory" sc
LEFT JOIN "Category" c ON c.id = sc."categoryId"
WHERE c.id IS NULL;

SELECT
    m.name AS market,
    l.name AS lane,
    COUNT(DISTINCT c.id) AS categories,
    COUNT(DISTINCT sc.id) AS subcategories
FROM "Market" m
JOIN "Lane" l ON l."marketId" = m.id
LEFT JOIN "Category" c ON c."laneId" = l.id
LEFT JOIN "SubCategory" sc ON sc."categoryId" = c.id
GROUP BY m.id, m.name, l.id, l.name
ORDER BY m.name, l.name;
