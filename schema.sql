-- THIS FILE CONTAINS COMMANDS THAT I RAN IN THE MYSQL TERMINAL TO SETUP THE DATABASE, IN ORDER



-- Creating the database
DROP DATABASE crops_livestock;
CREATE DATABASE crops_livestock;

USE crops_livestock;

-- Creating the areas table with area name and area code attributes
CREATE TABLE IF NOT EXISTS Areas (
    AREA VARCHAR(50),
    AREA_CODE INT PRIMARY KEY
);

LOAD DATA LOCAL 
    INFILE 'Data/areas.csv'
    REPLACE
    INTO TABLE Areas
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    IGNORE 1 ROWS;

-- Assessing the countries/areas table
SELECT * FROM Areas;

-- Creating the items table with item name and code attributes
CREATE TABLE IF NOT EXISTS Items (
    ITEM_CODE VARCHAR(10) PRIMARY KEY,
    ITEM TEXT
);

LOAD DATA LOCAL
    INFILE 'Data/items.csv'
    REPLACE
    INTO TABLE Items
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS;


-- Assessing the items/products table
SELECT * FROM Items;

-- Creating the flags table with flag character and flag description attributes
CREATE TABLE IF NOT EXISTS Flags (
    FLAG CHAR(1) PRIMARY KEY,
    FLAG_DESCRIPTION VARCHAR(50)
);

LOAD DATA LOCAL
    INFILE 'Data/flags.csv'
    REPLACE
    INTO TABLE Flags
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS;

-- Assessing the flags table
SELECT * FROM Flags;

-- Creating the production metrics code with metric code, metric name and unit attributes
CREATE TABLE IF NOT EXISTS Production_metrics (
    METRIC_CODE INT PRIMARY KEY,
    METRIC VARCHAR(50),
    UNIT VARCHAR(10)
);

LOAD DATA LOCAL
    INFILE 'Data/production_metrics.csv'
    REPLACE
    INTO TABLE Production_metrics
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS;


-- Assessing the production metrics table
SELECT * FROM Production_metrics;

-- Creating the trade metrics table with metric code, metric name and unit attributes
CREATE TABLE IF NOT EXISTS Trade_metrics (
    METRIC_CODE INT PRIMARY KEY,
    METRIC VARCHAR(50),
    UNIT VARCHAR(10)
);


LOAD DATA LOCAL
    INFILE 'Data/trade_metrics.csv'
    REPLACE
    INTO TABLE Trade_metrics
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS;
    

-- Assessing the trade metrics table
SELECT * FROM Trade_metrics;

-- Creating the production data table with attributes area code, production metric code, item code, year, value, and flag.
-- Primary key is a composite of AREA_CODE, PRODUCTION_METRIC_CODE, ITEM_CODE, PRODUCTION_YEAR
-- Foreign keys: 
-- AREA_CODE referencing Areas table,
-- PRODUCTION_METRIC_CODE referencing Production_metrics table,
-- ITEM_CODE referencing Items table
-- FLAG referencing Flags table
CREATE TABLE IF NOT EXISTS Crops_livestock_production (
    AREA_CODE INT,
    PRODUCTION_METRIC_CODE INT,
    ITEM_CODE VARCHAR(10),
    PRODUCTION_YEAR INT,
    PRODUCTION_VALUE DECIMAL(20,5),
    FLAG CHAR(1),
    FOREIGN KEY (AREA_CODE) REFERENCES Areas(AREA_CODE),
    FOREIGN KEY (PRODUCTION_METRIC_CODE) REFERENCES Production_metrics(METRIC_CODE),
    FOREIGN KEY (ITEM_CODE) REFERENCES Items(ITEM_CODE),
    FOREIGN KEY (FLAG) REFERENCES Flags(FLAG),
    PRIMARY KEY (AREA_CODE, PRODUCTION_METRIC_CODE, ITEM_CODE, PRODUCTION_YEAR)
);


LOAD DATA LOCAL
    INFILE 'Data/crops_livestock_production_cleaned.csv'
    REPLACE
    INTO TABLE Crops_livestock_production
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS
    (AREA_CODE, PRODUCTION_METRIC_CODE, ITEM_CODE, PRODUCTION_YEAR, @value, FLAG)
    SET PRODUCTION_VALUE = NULLIF(@value, '');


-- Assessing the production table
SELECT * FROM Crops_livestock_production LIMIT 10;

-- Creating the trade data table with attributes area code, trade metric code, item code, year, value, and flag.
-- Primary key is a composite of AREA_CODE, TRADE_METRIC_CODE, ITEM_CODE, TRADE_YEAR
-- Foreign keys: 
-- AREA_CODE referencing Areas table,
-- TRADE_METRIC_CODE referencing Trade_metrics table,
-- ITEM_CODE referencing Items table
-- FLAG referencing Flags table
CREATE TABLE IF NOT EXISTS Crops_livestock_trade (
    AREA_CODE INT,
    TRADE_METRIC_CODE INT,
    ITEM_CODE VARCHAR(10),
    TRADE_YEAR INT,
    TRADE_VALUE DECIMAL(20,5),
    FLAG CHAR(1),
    FOREIGN KEY (AREA_CODE) REFERENCES Areas(AREA_CODE),
    FOREIGN KEY (TRADE_METRIC_CODE) REFERENCES Trade_metrics(METRIC_CODE),
    FOREIGN KEY (ITEM_CODE) REFERENCES Items(ITEM_CODE),
    FOREIGN KEY (FLAG) REFERENCES Flags(FLAG),
    PRIMARY KEY (AREA_CODE, TRADE_METRIC_CODE, ITEM_CODE, TRADE_YEAR)
);


LOAD DATA LOCAL
    INFILE 'Data/crops_livestock_trade_cleaned.csv'
    REPLACE
    INTO TABLE Crops_livestock_trade
    FIELDS
        TERMINATED BY ','
        OPTIONALLY ENCLOSED BY '"'
        ESCAPED BY '"'
    LINES 
        TERMINATED BY '\r\n'
    IGNORE 1 ROWS
    (AREA_CODE, TRADE_METRIC_CODE, ITEM_CODE, TRADE_YEAR, @value, FLAG)
    SET TRADE_VALUE = NULLIF(@value, '');


-- Assessing the trade table
SELECT * FROM Crops_livestock_trade LIMIT 10;
