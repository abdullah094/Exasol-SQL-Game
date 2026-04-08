-- =============================================================
-- Space Explorer: DDL for the SPACE_EXPLORER schema
-- Exasol SQL dialect
-- =============================================================

CREATE SCHEMA IF NOT EXISTS SPACE_EXPLORER;
OPEN SCHEMA SPACE_EXPLORER;

-- -----------------------------------------------------------
-- 1. STAR_SYSTEMS  (~60 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE STAR_SYSTEMS (
    SYSTEM_ID           DECIMAL(10,0)   NOT NULL,
    SYSTEM_NAME         VARCHAR(100)    NOT NULL,
    X_COORD             DOUBLE,
    Y_COORD             DOUBLE,
    Z_COORD             DOUBLE,
    STAR_TYPE           VARCHAR(20),        -- O, B, A, F, G, K, M
    DISTANCE_LY         DOUBLE,             -- distance from Sol in light-years
    HAS_HABITABLE_ZONE  BOOLEAN,
    DISCOVERED_DATE     DATE
);

-- -----------------------------------------------------------
-- 2. PLANETS  (~150 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE PLANETS (
    PLANET_ID           DECIMAL(10,0)   NOT NULL,
    SYSTEM_ID           DECIMAL(10,0)   NOT NULL,
    PLANET_NAME         VARCHAR(100),
    PLANET_TYPE         VARCHAR(30),        -- terrestrial, gas_giant, ice_giant, dwarf
    ATMOSPHERE          VARCHAR(200),
    RESOURCE_TYPE       VARCHAR(50),
    POPULATION          DECIMAL(18,0),
    ORBITAL_PERIOD_DAYS DECIMAL(10,2),
    DISCOVERY_DATE      DATE
);

-- -----------------------------------------------------------
-- 3. CREW_MEMBERS  (~80 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE CREW_MEMBERS (
    CREW_ID             DECIMAL(10,0)   NOT NULL,
    CREW_NAME           VARCHAR(100),
    RANK                VARCHAR(30),        -- Captain, Commander, Lieutenant, Ensign, Specialist, Cadet
    ROLE                VARCHAR(50),        -- Navigator, Engineer, Scientist, Medic, Pilot, Comms Officer, Security
    SPECIES             VARCHAR(50),        -- Human, Zentari, Kelvari, Pyxian, Dravok
    ASSIGNED_SHIP       VARCHAR(100),       -- Exasolia, Nebula Runner, Star Drift, Quantum Leap, Void Seeker
    HIRE_DATE           DATE,
    SALARY              DECIMAL(12,2)
);

-- -----------------------------------------------------------
-- 4. CARGO_MANIFESTS  (~300 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE CARGO_MANIFESTS (
    MANIFEST_ID         DECIMAL(10,0)   NOT NULL,
    ORIGIN_SYSTEM       DECIMAL(10,0)   NOT NULL,
    DEST_SYSTEM         DECIMAL(10,0)   NOT NULL,
    CARGO_TYPE          VARCHAR(50),        -- ORE-TIT, ORE-PLT, CRYS-ENR, FOOD-SYN, FOOD-ORG, MED-SUP, TECH-CMP, FUEL-HYP
    QUANTITY            DECIMAL(12,0),
    VALUE_CREDITS       DECIMAL(15,2),
    SHIP_DATE           DATE,
    ARRIVAL_DATE        DATE,
    STATUS              VARCHAR(20)         -- in_transit, delivered, lost, delayed
);

-- -----------------------------------------------------------
-- 5. TRADE_ROUTES  (~120 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE TRADE_ROUTES (
    ROUTE_ID            DECIMAL(10,0)   NOT NULL,
    FROM_SYSTEM         DECIMAL(10,0)   NOT NULL,
    TO_SYSTEM           DECIMAL(10,0)   NOT NULL,
    DISTANCE_LY         DOUBLE,
    DANGER_LEVEL        DECIMAL(2,0),       -- 1 to 10
    PROFITABILITY       DECIMAL(8,2),       -- revenue per light-year
    ACTIVE              BOOLEAN
);

-- -----------------------------------------------------------
-- 6. ALIEN_TRANSMISSIONS  (~100 rows)
-- -----------------------------------------------------------
CREATE OR REPLACE TABLE ALIEN_TRANSMISSIONS (
    TRANSMISSION_ID     DECIMAL(10,0)   NOT NULL,
    SOURCE_SYSTEM       DECIMAL(10,0)   NOT NULL,
    FREQUENCY_GHZ       DOUBLE,
    MESSAGE_RAW         VARCHAR(500),       -- encoded text (Caesar cipher shifted by 3)
    DECODED_TEXT        VARCHAR(500),       -- the actual decoded message
    RECEIVED_TIMESTAMP  TIMESTAMP,
    SIGNAL_STRENGTH     DECIMAL(5,2)
);
