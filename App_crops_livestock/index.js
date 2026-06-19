
// required libraries
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const mustacheExpress = require('mustache-express');

const app = express();
const webPort = 8088;

// Connecting to the database, 
// through the user and password with SELECT privileges(user created earlier)
const db = mysql.createConnection({
	host: "localhost",
	user: "crops-livestock-user",
	password: "crops-livestock-password",
	database: "crops_livestock"
});

db.connect((err) => {
	if(err) {
		throw err;
	}
	console.log("Connected to database");
});

// Setting up the express server, and mustache templating engine
app.engine('html', mustacheExpress());
app.set('view engine', 'html');
app.set('views', './templates');
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/style.css', express.static(__dirname + '/style.css'));


// GET route for rendering home page template (templates/index.html)
app.get('/', function(req, res){
	res.render('index');
});

// GET route for rendering search page template (templates/search.html).
// This route queries the database to get all areas, products, and years
// (which are used for populating the radio list selections of areas, products and years on the search page)
app.get('/search', function (req, res) {
	// SQL query to obtain all area codes and area names
	const queryAreas = 'SELECT AREA_CODE, AREA FROM Areas';

	// SQL query to obtain all item codes and item names
	const queryItems = 'SELECT ITEM_CODE, ITEM FROM Items';

	// SQL query to obtain all distinct years
	const queryYears = 'SELECT DISTINCT PRODUCTION_YEAR FROM Crops_livestock_production';

	// Running the query to retrieve all areas
	db.query(queryAreas, (errorAreas, areas) => {
		if (errorAreas) throw errorAreas;

		// Running the query to retrieve all items
		db.query(queryItems, (errorItems, items) => {
			if (errorItems) throw errorItems;
			
			// Running the query to retrieve all years
			db.query(queryYears, (errorYears, years) => {
				if (errorYears) throw errorYears;
				
				// Rendering the search page template, passing the areas, items and years data.
				res.render('search', {areas, items, years});
      		});
   		});
  	});
});

// GET route for rendering the search results template (templates/display-search.html),
// after the search button is pressed on the search page.
// This route queries the database to get all the production and trade data,
// for the input request's selected item code, area code, and year.
app.get('/display-search', function (req, res) {
	// Storing the selected product code from the input request
	const itemCode = req.query.item;

	// Storing the selected area code from the input request
	const areaCode = req.query.area;

	// Storing the selected year from the input request
    const year = req.query.year;

	// Query for reading all the production data for the selected product, area and year.
	// It returns a list of production metric names, values, units, and flag description.
    const queryProductionData = `
        SELECT 
			Production_metrics.METRIC, 
			Crops_livestock_production.PRODUCTION_VALUE, 
			Production_metrics.UNIT, 
			Flags.FLAG_DESCRIPTION
        FROM 
			Crops_livestock_production
        JOIN 
			Production_metrics ON Crops_livestock_production.PRODUCTION_METRIC_CODE = Production_metrics.METRIC_CODE
        JOIN 
			Flags ON Crops_livestock_production.FLAG = Flags.FLAG
        WHERE 
			Crops_livestock_production.ITEM_CODE = ? AND 
			Crops_livestock_production.AREA_CODE = ? AND 
			Crops_livestock_production.PRODUCTION_YEAR = ?
    `;

	// Query for reading all the trade data for the selected product, area and year.
	// It returns a list of trade metric names, values, units, and flag description.
    const queryTradeData = `
        SELECT 
			Trade_metrics.METRIC, 
			Crops_livestock_trade.TRADE_VALUE, 
			Trade_metrics.UNIT, 
			Flags.FLAG_DESCRIPTION
        FROM 
			Crops_livestock_trade
        JOIN 
			Trade_metrics ON Crops_livestock_trade.TRADE_METRIC_CODE = Trade_metrics.METRIC_CODE
        JOIN 
			Flags ON Crops_livestock_trade.FLAG = Flags.FLAG
        WHERE 
			Crops_livestock_trade.ITEM_CODE = ? AND 
			Crops_livestock_trade.AREA_CODE = ? AND 
			Crops_livestock_trade.TRADE_YEAR = ?
    `;

	// Query for getting the area name for the selected area code
	const queryAreaName = 'SELECT AREA FROM Areas WHERE AREA_CODE = ?';
	
	// Query for getting the product name for the selected product code
    const queryItemName = 'SELECT ITEM FROM Items WHERE ITEM_CODE = ?';

	// Running the query to get the selected product name
	db.query(queryItemName, [itemCode], (errorItemName, itemRes) => {
		if (errorItemName) throw errorItemName;

		// Running teh query to get the selected area name
		db.query(queryAreaName, [areaCode], (errorAreaName, areaRes) => {
			if (errorAreaName) throw errorAreaName;

			// Running the query to get production data for the selected item, area and year
			db.query(queryProductionData, [itemCode, areaCode, year], (errorProductionData, productionRes) => {
				if (errorProductionData) throw errorProductionData;

				// Running the query to get trade data for the selected item, area and year
				db.query(queryTradeData, [itemCode, areaCode, year], (errorTradeData, tradeRes) => {
					if (errorTradeData) throw errorTradeData;

					// Rendering the search results template (templates/display-search.html),
					// passing the selected area name, selected item name, selected year, 
					// and associated production data and trade data
					res.render('display-search', {
						area: areaRes[0]?.AREA,
						item: itemRes[0]?.ITEM,
						year,
						production: productionRes,
						trade: tradeRes,
					});
				});
			});
        });
    });
});

// GET route for rendering the countries page template (templates/countries.html).
// This route queries the database to get all areas and years
// (which are used for populating the radio list selections of countries and years)
app.get('/countries', function (req, res) {
	// SQL query to obtain all area codes and area names
	const queryAreas = 'SELECT AREA_CODE, AREA FROM Areas';

	// SQL query to obtain all years
	const queryYears = 'SELECT DISTINCT PRODUCTION_YEAR FROM Crops_livestock_production';

	// Running the query to retrieve all areas
	db.query(queryAreas, (errorAreas, areas) => {
		if (errorAreas) throw errorAreas;

		// Running the query to retrieve all years
		db.query(queryYears, (errorYears, years) => {
			if (errorYears) throw errorYears;

			// Rendering the countries page template, passing the areas and years data.
			res.render('countries', { areas, years });
		});
	});
});

// GET route for rendering the products page template (templates/products.html).
// This route queries the database to get all products and years
// (which are used for populating the radio list selections of products and years)
app.get('/products', function (req, res) {
	// SQL query to obtain all product codes and product names
	const queryItems = 'SELECT ITEM_CODE, ITEM FROM Items';

	// SQL query to obtain all years
	const queryYears = 'SELECT DISTINCT PRODUCTION_YEAR FROM Crops_livestock_production';

	// Running the query to retrieve all products
	db.query(queryItems, (errorItems, items) => {
		if (errorItems) throw errorItems;

		// Running the query to retrieve all years
		db.query(queryYears, (errorYears, years) => {
			if (errorYears) throw errorYears;

			// Rendering the products page template, passing the products and years data.
			res.render('products', { items, years });
		});
	});
});

// GET route for rendering the results page for the first question about country insights 
// (templates/countries-first-question.html), when the first button is clicked on the countries page.
// This route calculates the total import value and total export value 
// of the selected country's crops and livestock in the selected year.
app.get('/countries-first-question', function (req, res) {
	// Storing the selected area code from the input request
	const areaCode = req.query.area;

	// Storing the selected year from the input request
    const year = req.query.year;

	// Query for calculating total imports value of crops and livestock
	// of the selected area and year. 
	// The TRADE_METRIC_CODE of 5622 refers to the Import Value metric
	const queryImports = `
		SELECT 
			SUM(TRADE_VALUE) AS imports_total_value
        FROM 
			Crops_livestock_trade
        WHERE 
			AREA_CODE = ? AND TRADE_YEAR = ? AND TRADE_METRIC_CODE = 5622
    `;

	// Query for calculating total exports value of crops and livestock
	// of the selected area and year. 
	// The TRADE_METRIC_CODE of 5922 refers to the Export Value metric
    const queryExports = `
        SELECT 
			SUM(TRADE_VALUE) AS exports_total_value
        FROM 
			Crops_livestock_trade
        WHERE 
			AREA_CODE = ? AND TRADE_YEAR = ? AND TRADE_METRIC_CODE = 5922
    `;

	// Query for getting the area name for the selected area code
	const queryAreaName = 'SELECT AREA FROM Areas WHERE AREA_CODE = ?';
	
	// Running the query to get the selected area name
	db.query(queryAreaName, [areaCode], (errorArea, areaRes) => {
		if (errorArea) throw errorArea;
		
		// Running the query to get the total crops and livestock import value,
		// passing the selected area code and selected year as input
		db.query(queryImports, [areaCode, year], (errorImports, importRes) => {
			if (errorImports) throw errorImports;

			// Running the query to get the total crops and livestock export value,
			// passing the selected area code and selected year as input
			db.query(queryExports, [areaCode, year], (errorExports, exportRes) => {
				if (errorExports) throw errorExports;

				// Storing the total imports value and exports value
				const imports = importRes[0].imports_total_value;
				const exports = exportRes[0].exports_total_value;

				// Rendering the results page of the first countries insights question (templates/countries-first-question.html).
				// Passing input data of total imports value, total exports value, 
				// and the selected area and year
                res.render('countries-first-question', {
                    imports,
                    exports,
					area: areaRes[0].AREA,
                    year
                });
            });
        });
	});
});

// GET route for rendering the results page for the second question about country insights 
// (templates/countries-second-question.html), when the second button is clicked on the countries page.
// This route calculates the total import quantity and total production quantity
// of the selected country's crops and livestock in the selected year.
app.get('/countries-second-question', function (req, res) {

	// Storing the selected area code from the input request
	const areaCode = req.query.area;

	// Storing the selected year from the input request
    const year = req.query.year;

	// Query for calculating total import quantity/weight of crops and livestock
	// of the selected area and year. 
	// The TRADE_METRIC_CODE of 5610 refers to the Import Quantity (t) metric
	const queryImports = `
		SELECT 
			SUM(TRADE_VALUE) AS imports_total_value
        FROM 
			Crops_livestock_trade
        WHERE 
			AREA_CODE = ? AND TRADE_YEAR = ? AND TRADE_METRIC_CODE = 5610
    `;

	// Query for calculating total production quantity/weight of crops and livestock
	// of the selected area and year. 
	// The PRODUCTION_METRIC_CODE of 5510 refers to the Production (t) metric
    const queryProduction = `
        SELECT 
			SUM(PRODUCTION_VALUE) AS production_total_value
        FROM 
			Crops_livestock_production
        WHERE 
			AREA_CODE = ? AND PRODUCTION_YEAR = ? AND PRODUCTION_METRIC_CODE = 5510
    `;

	// Query for getting the area name for the selected area code
	const queryAreaName = 'SELECT AREA FROM Areas WHERE AREA_CODE = ?';
	
	// Running the query to get the area name for the selected area code
	db.query(queryAreaName, [areaCode], (errorArea, areaRes) => {
		if (errorArea) throw errorArea;
		
		// Running the query to get total import quantity of crops and livestock,
		// passing the selected area code and selected year as input
		db.query(queryImports, [areaCode, year], (errorImports, importRes) => {
			if (errorImports) throw errorImports;

			// Running the query to get total production quantity of crops and livestock,
			// passing the selected area code and selected year as input
			db.query(queryProduction, [areaCode, year], (errorProduction, productionRes) => {
				if (errorProduction) throw errorProduction;

				// Storing the total import quantity, total production quantity
				const imports = importRes[0].imports_total_value;
				const production = productionRes[0].production_total_value;

				// Calculating import quantity/production quantity ratio of crops and livestock. 
				const importRatio = production > 0 ? imports / production : "Not available";

				// Rendering the results page of the second countries insights question 
				// (templates/countries-second-question.html).
				// Passing input data of total imports quantity (t), total production quantity (t), 
				// import quantity/production quantity ratio, 
				// and the selected area and year
                res.render('countries-second-question', {
                    imports,
					production,
					importRatio,
					area: areaRes[0].AREA,
                    year
                });
            });
        });
	});
});

// GET route for rendering the results page for the third question about country insights 
// (templates/countries-third-question.html), when the third button is clicked on the countries page.
// This route calculates the top 5 imported, exported and produced products
// of the selected country in the selected year.
app.get('/countries-third-question', function (req, res) {

	// Storing the selected area code from the input request
	const areaCode = req.query.area;

	// Storing the selected year from the input request
    const year = req.query.year;

	// SQL query which returns the product name and import quantity (t)
	// of the top 5 imported products of the selected country in the selected year (in descending order).
	// The TRADE_METRIC_CODE of 5610 refers to the metric Import quantity (t)
	const queryImports = `
	SELECT 
		Items.ITEM, 
		Crops_livestock_trade.TRADE_VALUE
	FROM 
		Crops_livestock_trade
	JOIN 
		Items ON Crops_livestock_trade.ITEM_CODE = Items.ITEM_CODE
	WHERE 
		Crops_livestock_trade.AREA_CODE = ? AND 
		Crops_livestock_trade.TRADE_YEAR = ? AND 
		Crops_livestock_trade.TRADE_METRIC_CODE=5610
	ORDER BY Crops_livestock_trade.TRADE_VALUE DESC LIMIT 5
	`;

	// SQL query which returns the product name and production (t)
	// of the top 5 produced products of the selected country in the selected year (in descending order).
	// The PRODUCTION_METRIC_CODE of 5510 refers to the metric Production (t)
	const queryProduction = `
	SELECT 
		Items.ITEM, 
		Crops_livestock_production.PRODUCTION_VALUE
	FROM 
		Crops_livestock_production
	JOIN 
		Items ON Crops_livestock_production.ITEM_CODE = Items.ITEM_CODE
	WHERE 
		Crops_livestock_production.AREA_CODE = ? AND 
		Crops_livestock_production.PRODUCTION_YEAR = ? AND 
		Crops_livestock_production.PRODUCTION_METRIC_CODE = 5510
	ORDER BY 
		Crops_livestock_production.PRODUCTION_VALUE DESC LIMIT 5
	`;

	// SQL query which returns the product name and export quantity (t)
	// of the top 5 exported products of the selected country in the selected year (in descending order).
	// The TRADE_METRIC_CODE of 5910 refers to the metric Export Quantity (t)
	const queryExports = `
	SELECT 
		Items.ITEM, 
		Crops_livestock_trade.TRADE_VALUE
	FROM 
		Crops_livestock_trade 
	JOIN 
		Items ON Crops_livestock_trade.ITEM_CODE = Items.ITEM_CODE
	WHERE 
		Crops_livestock_trade.AREA_CODE = ? AND 
		Crops_livestock_trade.TRADE_YEAR = ? AND 
		Crops_livestock_trade.TRADE_METRIC_CODE=5910
	ORDER BY Crops_livestock_trade.TRADE_VALUE DESC LIMIT 5
	`;

	// SQL query to get the area name for the selected area code
	const queryAreaName = 'SELECT AREA FROM Areas WHERE AREA_CODE = ?';
	
	// Running the query to get the area name for the selected area code
	db.query(queryAreaName, [areaCode], (errorArea, areaRes) => {
		if (errorArea) throw errorArea;
		
		// Running the query to get the top 5 imported products, 
			// passing the selected area and selected year as input
		db.query(queryImports, [areaCode, year], (errorImports, importRes) => {
			if (errorImports) throw errorImports;

			// Running the query to get the top 5 exported products, 
			// passing the selected area and selected year as input
			db.query(queryExports, [areaCode, year], (errorExports, exportRes) => {
				if (errorExports) throw errorExports;

				// Running the query to get the top 5 produced products, 
				// passing the selected area and selected year as input
				db.query(queryProduction, [areaCode, year], (errorProduction, productionRes) => {
					if (errorProduction) throw errorProduction;

					// Rendering the results page of the third countries insights question 
					// (templates/countries-third-question.html).
					// Passing input data of top 5 imported, produced, exported products.
					// Also passing the selected area name and selected year in the data object.
					res.render('countries-third-question', {
						imports:importRes,
						production: productionRes,
						exports: exportRes,
						area: areaRes[0].AREA,
						year
					});
				});
			});
        });
	});
});

// GET route for rendering the results page for when the 
// submit button is clicked on the products insights page
// (templates/products-insights.html).
// This route calculates the top 5 importers, exporters and producers, by quantity (t),
// of the selected product in the selected year.
app.get('/products-insights', function (req, res) {

	// Storing the selected product code from the input request
	const itemCode = req.query.item;

	// Storing the selected year from the input request
	const year = req.query.year;

	// SQL query which returns the area name and import quantity (t)
	// of the top 5 importer countries of the selected product in the selected year (in descending order).
	// The TRADE_METRIC_CODE of 5610 refers to the metric Import quantity (t)
	const queryTopImporters = `
		SELECT 
			Areas.AREA, 
			Crops_livestock_trade.TRADE_VALUE
		FROM 
			Crops_livestock_trade
		JOIN 
			Areas ON Crops_livestock_trade.AREA_CODE = Areas.AREA_CODE
		WHERE 
			Crops_livestock_trade.ITEM_CODE = ? AND 
			Crops_livestock_trade.TRADE_YEAR = ? AND 
			Crops_livestock_trade.TRADE_METRIC_CODE = 5610
		ORDER BY TRADE_VALUE DESC LIMIT 5
	`;

	// SQL query which returns the area name and export quantity (t)
	// of the top 5 exporter countries of the selected product in the selected year (in descending order).
	// The TRADE_METRIC_CODE of 5910 refers to the metric Export Quantity (t)
	const queryTopExporters = `
		SELECT 
			Areas.AREA, 
			Crops_livestock_trade.TRADE_VALUE, 
			Trade_metrics.UNIT
		FROM 
			Crops_livestock_trade 
		JOIN 
			Areas ON Crops_livestock_trade.AREA_CODE = Areas.AREA_CODE
		JOIN 
			Trade_metrics ON Crops_livestock_trade.TRADE_METRIC_CODE = Trade_metrics.METRIC_CODE
		WHERE 
			Crops_livestock_trade.ITEM_CODE = ? AND 
			Crops_livestock_trade.TRADE_YEAR = ? AND 
			Crops_livestock_trade.TRADE_METRIC_CODE = 5910 ORDER BY TRADE_VALUE DESC LIMIT 5
	`;

	// SQL query which returns the area name and production quantity (t)
	// of the top 5 producer countries of the selected product in the selected year (in descending order).
	// The PRODUCTION_METRIC_CODE of 5510 refers to the metric Production (t)
	const queryTopProducers = `
		SELECT 
			Areas.AREA, 
			Crops_livestock_production.PRODUCTION_VALUE, 
			Production_metrics.UNIT
		FROM 
			Crops_livestock_production
		JOIN 
			Areas ON Crops_livestock_production.AREA_CODE = Areas.AREA_CODE
		JOIN 
			Production_metrics ON Crops_livestock_production.PRODUCTION_METRIC_CODE = Production_metrics.METRIC_CODE
		WHERE 
			Crops_livestock_production.ITEM_CODE = ? AND 
			Crops_livestock_production.PRODUCTION_YEAR = ? AND 
			Crops_livestock_production.PRODUCTION_METRIC_CODE = 5510
		ORDER BY PRODUCTION_VALUE DESC LIMIT 5
	`;

	// SQL Query which gets the product name for the selected product code
	const queryItemName = 'SELECT ITEM FROM Items WHERE ITEM_CODE = ?';

	// Running the query to get the product name for the selected product code
	db.query(queryItemName, [itemCode], (errorItem, itemRes) => {
		if (errorItem) throw errorItem;

		// Running the query to get the top 5 importer countries, 
		// passing the selected product and selected year as input
		db.query(queryTopImporters, [itemCode, year], (errorImports, importRes) => {
			if (errorImports) throw errorImports;

			// Running the query to get the top 5 exporter countries, 
			// passing the selected product and selected year as input
			db.query(queryTopExporters, [itemCode, year], (errorExports, exportRes) => {
				if (errorExports) throw errorExports;

				// Running the query to get the top 5 producer countries, 
				// passing the selected product and selected year as input
				db.query(queryTopProducers, [itemCode, year], (errorProducers, producerRes) => {
					if (errorProducers) throw errorProducers;

					// Filtering the top 5 importers and top 5 producers to get countries that belong to both groups
					const importersProducers = importRes.map(importer => importer.AREA).filter(country => producerRes.map(producer => producer.AREA).includes(country));

					// Rendering the results page of the product insights insights question 
					// (templates/products-insights.html).
					// Passing input data of top 5 importers, exporters, producers.
					// Passing the selected product name and selected year in the data object as well.
					// Also passing data about countries which are among both top importers and producers of the selected product
					res.render('products-insights', {
						item: itemRes[0]?.ITEM,
						year,
						importers: importRes,
						exporters: exportRes,
						producers: producerRes,
						importersProducers
					});
				});
			});
		});
	});
});

app.listen(
  webPort,
  () => console.log('App listening on port '+webPort) 
);