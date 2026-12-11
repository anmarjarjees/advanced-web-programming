// Link: https://sequelize.org/docs/v6/core-concepts/model-basics/
// DataTypes => Provides the data types used to define model attributes
// sequelize => Our existing Sequelize instance exported from config/database.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

/*
DataTypes comes from the Sequelize package.
sequelize is the same database connection instance we created in Milestone 2.
../ means we move up one directory from models to the project root.
*/
const Course = sequelize.define('Course', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

/*
- Course => The Sequelize model name
- name => Represents the course name column in MySQL
- DataTypes.STRING => Defines a string column
- allowNull: false => Requires every course to have a name
- export default Course => Allows other files to import the model

NOTE: Sequelize automatically creates an id primary key when we don't specify one in the model.
*/

/*
Represents a table similar to this:
- id => INTEGER => Primary key, auto-increment
- name => VARCHAR(255) => Course name
- createdAt => DATETIME => Record creation date
- updatedAt => DATETIME => Last update date

Link: https://sequelize.org/docs/v6/core-concepts/model-basics/
*/

export default Course;