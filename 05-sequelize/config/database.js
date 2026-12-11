/*
Connecting to Database:
***********************
In this file "database.js" we only create the Sequelize instance using the environment variables;
it doesn't authenticate until the later "await sequelize.authenticate()"" call. 

Link https://sequelize.org/docs/v6/getting-started/#connecting-to-a-database
*/

// Import the Sequelize class: CommonJS
// const { Sequelize } = require('sequelize');

// Import the Sequelize class: ESM
import { Sequelize } from 'sequelize';

/*
- Sequelize is the class provided by that package
- We use this class to create a Sequelize instance

Notice the naming convention used in the official documentation:
    > Sequelize (uppercase S) refers to the imported class
    > sequelize (lowercase s) refers to the instance we create
*/


/*
Based on Sequelize documentation,
we will use => Option 3: Passing parameters separately (other dialects)
The Sequelize constructor accepts the following arguments:
new Sequelize(database, username, password, options);
*/

const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE,
  process.env.MYSQL_USER,
  process.env.MYSQL_PASSWORD,
  {
    host: '127.0.0.1',
    port: 3306,
    dialect: 'mysql'
  }
);

/*
In our project:
***************
Remember that we already created a .env file containing:
MYSQL_ROOT_PASSWORD=RootPassword
MYSQL_DATABASE=courses_db
MYSQL_USER=app_user
MYSQL_PASSWORD=ApplicationPassword

To review:
**********
- process.env => provides access to environment variables available to our Node.js application
- The dotenv package => will load the variables from our .env file, making them available through process.env
- This means we don't need to write our actual database credentials directly inside database.js

database => process.env.MYSQL_DATABASE => Database name 
username => process.env.MYSQL_USER => MySQL application username
password => process.env.MYSQL_PASSWORD => MySQL application password
options => Object ==> Additional connection settings

The options object contains:
****************************
host => 127.0.0.1 => MySQL server address
port => 3306 => Published MySQL port
dialect => mysql => Specifies the database system
*/


/*
Finally:
We export the instance so other files in our application can import 
and reuse the same Sequelize connection

For example, later we will import it into:
    - index.js to test the database connection
    - models/Course.js to define our Course model

We don't need to create a new Sequelize instance in every file
*/

// Exporting the sequelize object with CommonJS:
// module.exports = sequelize;

// Exporting the sequelize object with ESM:
export default sequelize;
// Link: https://sequelize.org/api/v6/class/src/sequelize.js~sequelize
