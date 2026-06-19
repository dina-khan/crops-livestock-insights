# Crops and Livestock Production & Trade Insights

> A full-stack data engineering and OLAP-style reporting application that 
> transforms two raw UN FAOSTAT datasets into a normalized relational 
> database, surfacing real agricultural trade and production insights for 
> 9 Southern Asian countries (2020–2023) through a queryable Node.js/Express 
> web app.

**Tech Stack:** MySQL · Node.js · Express.js · Mustache · Python (Pandas)

🎬 **[Video Demo](https://drive.google.com/file/d/1FHorb_ODQK6GEQp7lM8z4KyEnSwaNvbk/view?usp=sharing)** 

📄 **[View Full Report](docs/report.pdf)**

---

## Engineering Highlights

**End-to-end data pipeline** - two independent FAOSTAT datasets (production 
and trade, each across 9 Southern Asian countries and 4 years) 
cleaned, joined via shared FAOSTAT area/item codes, and systematically 
normalized in Pandas through 1NF, 2NF and 3NF, eliminating duplicate columns, 
partial dependencies, and transitive dependencies (e.g. flag descriptions 
extracted into their own table) before any schema was designed - full pipeline in [`Data/cleaning_datasets.ipynb`](Data/cleaning_datasets.ipynb)

**Universal lookup tables shared across both datasets** - rather than 
normalizing each dataset in isolation, the trade dataset is deliberately 
filtered to only the areas and items already present in the production 
dataset, so both fact tables reference the exact same `Areas` and `Items` 
lookup tables; the `Flags` lookup table is built by merging unique flag 
codes from both datasets, ensuring referential consistency across the 
entire schema rather than duplicate, dataset-specific dimension tables

**Relational schema design from an ER diagram** - modelled 7 entities and 
resolved 5 distinct many-to-many relationships (country↔item, item↔production 
metric, item↔trade metric, country↔production metric, country↔trade metric) 
using two fact tables with composite primary keys and 4 foreign key 
constraints each, deliberately keeping production and trade as separate fact 
tables despite structural similarity since they reference disjoint metric sets

**Parameterised, joined SQL across 5 analytical queries** - multi-table joins 
and aggregations answering OLAP-style drill-down 
questions that require combining both datasets, e.g. import-to-production 
dependency ratios and identifying countries that are simultaneously top-5 
importers and top-5 producers of the same commodity - computed via set 
intersection in Node.js after two independent SQL queries

**Server-rendered insights app** - Express routes connect to MySQL through a 
read-only scoped user account, rendering 8 distinct Mustache templates with 
dynamically populated radio-button selectors driven directly from the database

**Documented data-quality tradeoffs** - critically reflects on unit 
inconsistency across trade/production metrics (e.g. `1000 An` vs `t`) and the 
deliberate simplification of restricting comparative queries to a single 
shared unit, with the limitation surfaced directly to the user on the home page

---

## Features

**Country Insights Page** - users may query total import/export value, import-to-production ratio, 
and top 5 imported/exported/produced products for any Southern Asian country 
and year

**Product Insights Page** — users may query top 5 importer, exporter and producer countries for 
any product and year, plus detection of countries that are simultaneously top 
importers and top producers of the same product

**Search Page** - look up production and trade statistics for any combination of 
country, product and year

---

## Setup


Requires **MySQL** and **Node.js**.
### 1. Set up the database

From the project root (where the `Data/` folder is located), run:

```bash
mysql -u root -p -e "SET GLOBAL local_infile = 1;"
```

**Windows (PowerShell):**
```powershell
Get-Content schema.sql | mysql -u root -p --local-infile=1
```

**Mac/Linux:**
```bash
mysql -u root -p --local-infile=1 < schema.sql
```

This creates the `crops_livestock` database, all 7 tables, and loads the 
included CSV data from the `Data/` folder.

> If you get a `secure-file-priv` or `local-infile` error, see the 
> Troubleshooting section below.

### 3. Create a database user

```sql
mysql -u root -p

CREATE USER 'crops-livestock-user'@'localhost' IDENTIFIED BY 'crops-livestock-password';
GRANT SELECT ON crops_livestock.* TO 'crops-livestock-user'@'localhost';
FLUSH PRIVILEGES;
exit;
```

### 4. Run the app

Install dependencies and run the app



```bash
cd App_crops_livestock
npm install
node index.js
```

Open `http://localhost:8088` in your browser.

---

## Troubleshooting

**`local-infile` error** - local data loading must be enabled on both the 
client and server. Run `SET GLOBAL local_infile = 1;` in MySQL, and always 
include the `--local-infile=1` flag when running the schema file.


**Access denied for user** - make sure step 3 above has been completed, and 
that the username/password match what's set in `App_crops_livestock/index.js`.

---

## Data Sources

Both datasets are from the United Nations Food and Agriculture Organization 
(FAOSTAT), licensed under CC BY 4.0:

- [Trade: Crops and livestock products](https://www.fao.org/faostat/en/#data/TCL)
- [Production: Crops and livestock products](https://www.fao.org/faostat/en/#data/QCL)