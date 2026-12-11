/*
Link: https://expressjs.com/en/guide/routing/#approute
Link: https://expressjs.com/en/guide/routing/
Link: https://sequelize.org/docs/v6/core-concepts/model-querying-finders/
Link: https://sequelize.org/docs/v6/core-concepts/model-querying-basics/
*/

// Import Express:
import express from 'express';

// Import the Course model:
import Course from '../models/Course.js';

// Create an Express router:
const router = express.Router();
// Link: https://expressjs.com/en/guide/routing//#expressrouter

/*
IMPORTANT NOTES:
****************
- Sequelize methods such as Course.findAll(), Course.findByPk(), Course.create(), and course.update() return Promises
- "await" => lets us wait for the database operation to finish before sending the response
- "async" => allows us to use await inside the route handler

Remember that "async" and "await" are JavaScript features, not special Express or Sequelize requirements.
For more details refer to my ECMAscript repository
Link: https://github.com/anmarjarjees/ECMAScript6/tree/main/Part5-Asynchronous
*/

// GET - Retrieve all courses:
// ***************************
router.get('/', async (req, res) => {
    const courses = await Course.findAll();
    res.json(courses);
});
// Link: https://sequelize.org/docs/v6/core-concepts/model-querying-basics/#simple-select-queries


// GET - Retrieve a course by ID:
// ******************************
router.get('/:id', async (req, res) => {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
        return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
});
// Link: https://sequelize.org/docs/v6/core-concepts/model-querying-finders/#findbypk
// Link: https://expressjs.com/en/5x/api.html#res.json
/*
- /:id => Defines a route parameter for the course ID
- req.params.id => Gets the ID from the URL
- Course.findByPk() => Finds a course using its primary key
- res.status(404) => Sends a Not Found response if the course doesn't exist
- res.json() => Sends the course as JSON
*/

/*
In Postman:
***********
GET http://localhost:3000/courses
*/

// POST - Create a new course:
// ***************************
router.post('/', async (req, res) => {
    const course = await Course.create({
        name: req.body.name
    });

    res.status(201).json(course);
});
// Link: https://sequelize.org/docs/v6/core-concepts/model-querying-basics/#simple-insert-queries
// Link: https://expressjs.com/en/5x/api.html#req.body
/*
- router.post() => Defines a POST route
- req.body.name => Gets the course name from the request body
- Course.create() => Creates a new course record in MySQL
- res.status(201) => Sends the HTTP 201 Created status
- res.json(course) => Returns the newly created course as JSON

NOTE:
Before this "post" route can receive JSON data, 
we must enable JSON request-body parsing in index.js using:
    > app.use(express.json());
*/
/*
In Postman:
***********
POST http://localhost:3000/courses

Body => raw => JSON:
{
    "name": "Web Development"
}
*/

// PUT - Update an existing course:
// ********************************
router.put('/:id', async (req, res) => {
    const course = await Course.findByPk(req.params.id);

    if (!course) {
        return res.status(404).json({ message: 'Course not found' });
    }

    await course.update({
        name: req.body.name
    });

    res.json(course);
});
// Link: https://sequelize.org/docs/v6/core-concepts/model-instances/#updating-an-instance
/*
- router.put() => Defines a PUT route
- Course.findByPk() => Finds the course using its ID
- course.update() => Updates the course record in MySQL
- req.body.name => Gets the new course name from the request body
- res.status(404) => Returns Not Found if the course doesn't exist
- res.json(course) => Returns the updated course as JSON
*/

/*
In Postman:
***********
PUT http://localhost:3000/courses/1

Body => raw => JSON:
{
    "name": "Advanced Web Programming"
}
*/

// DELETE - Remove an existing course:
// ***********************************
router.delete('/:id', async (req, res) => {
    const course = await Course.findByPk(req.params.id);

    if (!course) {
        return res.status(404).json({ message: 'Course not found' });
    }

    await course.destroy();

    res.json({ message: 'Course deleted successfully.' });
});
// Link: https://sequelize.org/docs/v6/core-concepts/model-instances/#deleting-an-instance
/*
- router.delete() => Defines a DELETE route
- Course.findByPk() => Finds the course using its ID
- course.destroy() => Deletes the course record from MySQL
- res.status(404) => Returns Not Found if the course doesn't exist
- res.json() => Sends a confirmation message
*/
/*
In Postman:
***********
DELETE http://localhost:3000/courses/1
*/

// Export the router:
export default router;
