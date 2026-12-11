// First: Adding the basic standard Express template:
// **************************************************
// Below is the basic Express template code:
// https://expressjs.com/en/5x/starter/hello-world/

// Second: Adding the required code for env and sequelize"
// *******************************************************
// loading the env variables:
import 'dotenv/config';
/*
- "dotenv" => reads the variables from our .env file
- "config" => loads these variables into process.env

NOTE:
*****
We need to load them before initializing Sequelize 
because "database.js" uses "process.env" to access our database credentials

Using import 'dotenv/config' is the convenient initialization approach provided by dotenv.
Link: https://github.com/motdotla/dotenv#dotenv--
*/

// import the sequelize:
// from our file "database.js" inside the folder "config"
import sequelize from './config/database.js';
// HINT: Hold down the CTRL + Click the file path to confirm the link :-)

/*
./config/database.js specifies the relative path to our database configuration file
We use the .js extension with our ES Module imports

NOTE:
*****
We are not creating another Sequelize instance here. 
We are importing and reusing the instance we already created in database.js
*/

// Import the Course model:
import Course from './models/Course.js';
/*
We can register the **Course model** with our existing Sequelize instance.
This allows sequelize.sync() to recognize the model and create its corresponding MySQL table.
*/

// Import the courses router:
import coursesRouter from './routes/courses.js';

// Importing the "Express" package:
import express from "express";

// Creating an Express application:
const app = express();

// Defining the port number:
const PORT = 3000;

/*
IMPORTANT NOTE:
***************
Don't forget: Before any route to receive "JSON" data,
we must enable JSON request-body parsing using:
*/
// Enable JSON request-body parsing:
app.use(express.json()); // so our app can receive JSON data

app.get('/', (req, res) => {
    res.send('Hello World!');
});

// Register the courses routes:
app.use('/courses', coursesRouter);
/*
- app.use() registers the router with our Express application
- /courses defines the base URL for all routes in courses.js
- coursesRouter is the router we imported from that file
*/

// Link: https://sequelize.org/docs/v6/getting-started/#testing-the-connection
// Try to connect - Test the database connection:
try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');

    // Create the database tables based on our defined models:
    await sequelize.sync();
    console.log('Database tables are ready.');
} catch (error) {
    // Initial Sequelize Template Error Message:
    //console.error('Unable to connect to the database:', error);

    /*
    Since the try block also runs sequelize.sync(), 
    an error could come from either the "connection" or "table creation":
    */
    console.error('Database connection or table creation failed:', error);
    process.exit(1);
    /*
    process.exit(1) terminates the application:
    - The value 1 indicates an unsuccessful process exit.

    - If the database connection succeeds => execution continues and Express starts.
    - If it fails => process.exit(1) terminates the application immediately.

    Link: https://nodejs.org/api/process.html#processexitcode
    */
}

/*
- sequelize.authenticate() => Tests the MySQL connection to check whether Sequelize can successfully connect to the database
    - await => Waits for the connection attempt to complete
- sequelize.sync() => creates the tables for the models imported into our application, if they don't already exist.
    - await => Waits for the table creation to complete
- try...catch => Handles errors if the database connection or table creation fails

If the connection succeeds, we display a success message. Otherwise, the `catch` block displays the error.
Link: https://sequelize.org/docs/v6/getting-started/#testing-the-connection
*/

// Starting the Express server:
app.listen(PORT, () => {
    // Using ES6 Template Literal to include the PORT value in our logged message:
    console.log(`Our app is listening on http://localhost:${PORT}`);
});