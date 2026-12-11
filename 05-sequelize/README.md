# Express + Sequelize + MySQL + Docker
The main learning objective is to change how our application stores course data:
- **Before**: Course records are stored in a JavaScript array in memory
- **After**: Course records are stored in a MySQL database table
- **Sequelize**: handles communication between our Express application and MySQL

**Building a working REST API using the backend only:**
```text
Express REST API (Receives HTTP requests)
    ==> Sequelize (Converts JavaScript operations into SQL queries)
        ==> MySQL database (Runs inside a Docker container)
```
!["Backend: Express, Sequelize and MySQL"](./img/backend-express-sequelize-mysql.jpeg)

**Then, adding the frontend:**
```text
Vue.js (Frontend)
    ==> Node.js + Express (Backend REST API)
        ==> Sequelize (ORM*)
            ==> MySQL (Running inside a Docker container)
```
* ([Object–Relational Mapping - ORM](https://en.wikipedia.org/wiki/Object%E2%80%93relational_mapping))

!["Frontend: Vue, Routing, and API"](./img/frontend-vue-routing-api.jpeg)

**The Fullstack Frontend Backend Workflow:**
!["Fullstack: Vue - Node - Sequelize - MySQL"](./img/full-vue-node-sequalize-mysql.jpeg)

## Working with Docker:
We use **Docker** in this project to run MySQL inside a container created from a MySQL image. For a simple, quick, and friendly starting point with Docker, please review this tutorial: [Get started with Docker containers](https://docs.docker.com/learn/paths/get-started-with-docker-containers/).

Instead of installing MySQL directly on our computer, we run it inside a Docker container. Our Express application connects to that MySQL server using the database connection configuration:
- MySQL installed locally: **host: "localhost"** OR **"127.0.0.1"**
- MySQL in Docker: the host depends on where our Express application runs:
  - If Express runs directly in our GitHub Codespace (our current setup), we use "localhost" with the published host port
  - If Express also runs inside a Docker container on the same Docker network, we use `db` (the MySQL service name defined in our `compose.yaml` file)

**Sequelize still uses the MySQL dialect and the MySQL driver.**

## Topics:
1. Docker => What a container is and how to start MySQL
2. Sequelize =>	What an ORM is and why we use it
3. Connection => Connect Express/Node.js to MySQL
4. Model => Create a Course model representing the courses table
5. CRUD => Implement all four CRUD operations using Sequelize
6. Testing => Send requests to our Express API and verify database records

## Working with Sequelize:
We can think of using Sequelize with MySQL in the same way as using Mongoose with MongoDB! Both are tools that help Node.js applications interact with a database using **JavaScript objects and methods**, rather than writing database operations directly every time.

MongoDB is a NoSQL database that stores documents, whereas MySQL is a relational database that stores records in tables. Therefore, Sequelize must work with relational concepts such as columns, data types, primary keys, and foreign keys. 

For more details about using MongoDB with Node.js, refer to my GitHub repository [Node.js & MongoDB](https://github.com/anmarjarjees/node.js-mongodb).

For a full CRUD example using Node.js, Express, and MongoDB with Mongoose, refer to my GitHub repository [MongoDB Express Node.js CRUD](https://github.com/anmarjarjees/men-crud-guide).


| Feature | Mongoose | Sequelize |
|-|-|-|
| Database | MongoDB | MySQL, PostgreSQL, etc. |
| Type | ODM (Object Data Modeling) | ORM (Object-Relational Mapping) |
| Data Structure | Documents and Collections | Tables and Rows |
| Model | Course Model | Course Model |
| Create | `Course.create()` | `Course.create()` |
| Retrieve All | `Course.find()` | `Course.findAll()` |
| Retrieve One | `Course.findById()` | `Course.findByPk()` (by primary key) |
| Update | `Course.findByIdAndUpdate()` | `Course.update()` |
| Delete | `Course.findByIdAndDelete()` | `Course.destroy()` |

But from our perspective as Express developers, the overall workflow is very familiar:
```text
First: Express Route
        ==> Then: Sequelize Model
            ==> Then: MySQL Database
                ==> Then: Results returned to Express
                    ==> Then: JSON Response
```

## The CRUD operations we will implement:
We'll reuse the same Express REST API approach that we practiced with Postman:
| HTTP method | Endpoint | Sequelize method | Operation |
|-|-|-|-|
| GET | `/courses` | `findAll()` | Retrieve all courses |
| GET | `/courses/:id` | `findByPk()` | Retrieve one course |
| POST | `/courses` | `create()` | Add a course |
| PUT | `/courses/:id` | `Course.update()` or `course.save()` | Update a course |
| DELETE | `/courses/:id` | `destroy()` | Delete a course |

## Project Approach and Workflow:
- GitHub [Codespaces](https://code.visualstudio.com/docs/remote/codespaces) is our online development environment
- Node.js and Express will continue running directly in our Codespace
- MySQL will run inside a Docker container
    - Docker runs our MySQL container
    - MySQL stores our course records
- Sequelize will connect our Express application to MySQL


# Milestone 1: Project Setup and MySQL Environment Configuration
## Preparing Our Project Folder:
Open your project folder in the terminal by right-clicking the folder name in **"Explorer"** and selecting **"Open in Integrated Terminal"**. Then, we can repeat the same steps as before:

### Step1 - Initialize our Node.js project:

```bash
npm init -y
```
This command creates our `package.json` file and **initializes the Node.js project**. The `-y` option automatically accepts the default answers without asking us questions.

### Step 2 - Install the required packages:
We need to install the following four packages. Notice that npm installs the latest version available for each package:
- express => Backend Node.js framework
- sequelize => ORM (Object-Relational Mapping)
- mysql2 => MySQL driver required by Sequelize
- nodemon => Development tool to automatically restart our server when files change

**Please note that Sequelize v6 uses `mysql2` as its MySQL driver by default, not the `mysql` package that I used in my previous [Node.js and MySQL repository](https://github.com/anmarjarjees/node.js-mysql):**

- **mysql**: A Node.js driver that allows applications to communicate directly with MySQL. This is what I used in one of my previous repositories
- **mysql2**: Another Node.js MySQL driver, compatible with the MySQL protocol, which Sequelize v6 uses for its MySQL dialect. The official Sequelize v6 documentation explicitly identifies [mysql2 as the underlying MySQL connector](https://sequelize.org/docs/v6/other-topics/dialect-specific-things/)

We install the application dependencies first:

```bash
npm install express sequelize mysql2
```

We install the packages our application needs first. Then we install [Nodemon](https://www.npmjs.com/package/nodemon) as a development dependency because it is a tool we use while developing and testing our application. Development dependency is a package needed during development but not required to run the application in production.
```bash
npm install nodemon --save-dev
```

*With this approach, our application dependencies will be separated from our development dependencies.*

### Step3 - Modify the package.json file settings:*
**Quick Short Setup:**
In our [**package.json**](https://docs.npmjs.com/cli/v12/configuring-npm/package-json) file:
- Inside the "scripts" property, add the "start" property with the Nodemon command:
```json
"scripts": {
  "start": "nodemon index.js"
}
```

**NOTES:**
- "index.js" should be replaced with the name of our main Express server file, such as "app.js", "server.js", or whatever file name you choose for your project.**
- The "main" property identifies the entry point when another application imports our package, and we can change the value of this property with the name of our server file:
```json
 "main": "index.js",
```

**Note:** The `main` property does not directly control the `npm start` command. Nodemon can use it to identify which file to run when we start Nodemon without specifying a filename.

In this case, Nodemon can use the "main" property to identify our server file, so we can simply add:
```json
"start":"nodemon"
```

Finally, to run our server, we can just use this command:
```bash
npm start
```

**More Conventional and Recommended Setup:**
The above modification works fine for a quick setup. However, since we installed Nodemon as a development dependency, it is recommended by conventions to use two separate scripts:
```json
"scripts": {
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```
- **index.js** => is the name of our main Express server file. If we choose another filename, we must update both scripts accordingly
- `start` => runs our application normally using Node.js
- `dev` => runs our application using Nodemon during development

In such case, we can replace this script:
```json
"scripts": {
  "start": "nodemon index.js"
}
```

with this one (depending on our server file name):
```json
"scripts": {
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```

**To start our Express server during development with Nodemon, run:**
```bash
npm run dev
```

**To run our application normally using Node.js, run:**
```bash
npm start
```

## Docker Configuration:
We need to prepare our MySQL database environment. We will create a file named **"compose.yaml"** to define and manage our MySQL container without needing to install and configure MySQL Server directly on our computer. With **"Docker Compose"**, we can define our services and their configurations in a YAML file. For more details, refer to the [Docker Compose Official Docs](https://docs.docker.com/compose/).

**[YAML](https://yaml.org/)**, which stands for **"YAML Ain't Markup Language"**, is a human-readable format used to organize information and configure applications and tools. YAML files commonly use the `.yaml` or `.yml` extension.

**Main reasons for using YAML:**
- Easy to read: Uses indentation and clear key-value pairs to organize information
- Adding comments: We can use the # symbol to add comments
- JSON compatibility: YAML 1.2 is also compatible with JSON
- Widely used: Many development tools use YAML for configuration files

**For our project, we need only one service:**
- `db` => Our MySQL database service

**The Compose file tells Docker:**
- Which MySQL image to use
- Which database and user to initialize
- Which ports to expose
- Where to store database data persistently


**Notice that setting up Docker is different depending on our development environment:**
- GitHub Codespaces => Our current Codespace environment provides Docker support. We can verify that Docker and Docker Compose are available using the commands below
- Local VS Code => We need to install and run Docker Desktop (or another supported Docker Engine and Compose setup) on our computer

The good news: We can use the same **compose.yaml** file for both environments. We don't need two different MySQL setups. We can just follow the official references:
- [GitHub Codespaces - Introduction to dev containers](https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/adding-a-dev-container-configuration/introduction-to-dev-containers)
- [Docker - Overview of installing Docker Compose](https://docs.docker.com/compose/install/)
- [VS Code - Developing inside a Container](https://code.visualstudio.com/docs/devcontainers/containers/)


First, we need to confirm that Docker is already enabled in our Codespaces by simply running this command:
```bash
docker --version
```

You should see Docker information similar to the following. The exact output may differ depending on the environment:
```bash
Docker version 29.9.2-2, build a82e528901260c8df6073311379eac65f92db204
```

Notice that this confirms that the Docker command-line tool (Docker CLI) is available. We still need to check whether Docker Compose is available, so we run the following command:
```bash
docker compose version
```
This command displays the installed Docker Compose version.

So, in our current Codespace environment, we have confirmed the following versions:
- Docker CLI version: 29.9.2-2
- Docker Compose version: v5.6.1

Now, we need to check whether the Docker engine is running:
```bash
docker info
```
This command displays information about the Docker environment, including the Docker Engine. If Docker Engine is accessible, the command displays information about the server. If the engine is unavailable, you will see an error message.

**The docker compose version command checks Compose availability, while docker info checks whether the Docker Engine is accessible.**

### Creating the Docker Compose YAML File and Starting Its Services:
Based on the [official Docker Compose documentation](https://docs.docker.com/compose/), we will use Docker Compose to define and manage our MySQL service.

First, we need to create a file named **`compose.yaml`** inside our project folder. We will use this file to define our MySQL container and its configuration.


After writing our Compose configuration, we need to validate it before starting the service. According to the official [Docker Compose config command documentation](https://docs.docker.com/reference/cli/docker/compose/config/), we can use the following command to check and display the resolved Compose configuration:
```bash
docker compose config
```

If the configuration is valid, we can start our MySQL service using the following command, as explained in the official [Docker Compose up command documentation](https://docs.docker.com/reference/cli/docker/compose/up/). The command uses the following syntax:
```bash
docker compose up [OPTIONS] [SERVICE...]
```

According to the official Docker documentation, the `up` command creates and starts containers for the services defined in our Compose file. If necessary, Docker Compose can also build or recreate containers.

Docker provides the `-d` option (detached mode), which starts the containers in the background and leaves the terminal available for other commands:
```bash
docker compose up -d
```

**The command has three main parts:**
- `docker compose` => Invokes Docker Compose
- `up` => Creates and starts the containers for the services defined in the Compose file
- `-d` or `--detach` => Runs the containers in detached mode (in the background)

For more options, refer to the official [Docker Compose up command options](https://docs.docker.com/reference/cli/docker/compose/up/#options).

In this important stage, we will do the following steps:
1. Create `compose.yaml` inside our `05-sequelize` project folder
2. Write and review the MySQL service configuration
3. Validate the configuration using `docker compose config`
4. Start MySQL using `docker compose up -d`
5. Verify that the MySQL container is running successfully

After completing these steps, our MySQL environment will be ready. We can then move to the next milestone, where we will connect our Express application to MySQL using Sequelize.

#### Creating the YAML file:
First, we need to create the `compose.yaml` file according to the [official Docker Compose documentation](https://docs.docker.com/compose/intro/compose-application-model/). This is a Docker Compose configuration file, not an npm configuration file, so we can create it directly using the Explorer panel by clicking the New File icon, or by running the following command in the terminal.

Make sure our terminal is currently inside the correct project folder, then run:
```bash
touch compose.yaml
```
This is a standard Linux/macOS terminal command that creates an empty file if it does not already exist. If the file already exists, the command updates its modification timestamp without replacing its contents.

Both `compose.yaml` and `compose.yml` filenames are supported by Docker Compose, and there is no functional difference between these two extensions. Docker's official documentation identifies `compose.yaml` as the preferred filename, so we will use it for our project.

We can verify the file is created by listing the current files/folders:
```bash
ls
```

Notice that Docker also provides the [`docker init`](https://docs.docker.com/reference/cli/docker/init/) command to help initialize a project for running inside a container.

Depending on the project, this command can generate several Docker starter files, including:
- `.dockerignore`
- `Dockerfile`
- `compose.yaml`
- `README.Docker.md`

We don't need these additional starter files for our current project because we are only configuring a MySQL service inside a Docker container. Our Node.js application will continue running directly in GitHub Codespaces rather than being containerized.

Now we need to write the configuration inside our `compose.yaml` file. Following the [official Docker Compose file reference](https://docs.docker.com/reference/compose-file/) and using the [official MySQL Docker image](https://hub.docker.com/_/mysql/), we will keep our configuration simple and focused on one **MySQL service** rather than introducing unnecessary services.

#### 1. Define Our Service and Specify the MySQL Image:
Before starting to work with `compose.yaml`, it is recommended to install the [YAML extension by Red Hat](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml) in VS Code. This extension provides several useful features when working with YAML files, including:
- YAML validation
- Auto-completion
- Document outlining
- Text formatting

We need to define the `services` key and specify our MySQL service and its Docker image.
- [services](https://docs.docker.com/reference/compose-file/services/) => A required top-level element in a Compose file that defines the services managed by Docker Compose
- `db` => Defines the name of our service. We chose this name because this service will run our MySQL database

A Docker image is a template used to create a container. We will use the [official MySQL Docker image](https://hub.docker.com/_/mysql/). The following example is taken from the **"... via `docker compose`"** section of its documentation:
```yaml
# Use root/example as user/password credentials
services:
  db:
    image: mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: example
    # (this is just an example, not intended to be a production configuration)
```

so we can add the following contents to our YAML file:
```yaml
# Our essential settings
services:
  db:
    image: mysql:8.4
    restart: always
```

- `services` => Defines the services managed by Docker Compose
- `db` => The name we chose for our MySQL service
- `image` => Specifies which Docker image to use when creating our container
  - `mysql` => Identifies the official MySQL image published on Docker Hub
  - `8.4` => Specifies the MySQL 8.4 release series
  - `mysql:8.4` => The complete image reference, consisting of the image name and tag
- `restart` (optional) => Specifies the container's restart policy. The `always` value tells Docker to restart the container if it stops
  - If we manually stop the container, Docker will start it again the next time Docker starts.

**Notice that YAML uses indentation to represent the structure and relationships between configuration elements. In our example, db must be indented under services because it defines a service within our Compose application.**

It is better to specify the MySQL image tag rather than using mysql without a tag. When no tag is specified, Docker uses the latest tag, which can change over time as newer releases become available.

**NOTE:** We are using Sequelize v6 in our project. According to the official [Sequelize MySQL Support Table](https://sequelize.org/releases/#mysql-support-table), Sequelize v6 supports MySQL versions `^5.7` and `^8.0`, and requires `mysql2` version `>= 2.3.3`.

Since MySQL 8.4 falls within Sequelize v6's documented `^8.0` compatibility range, we will use the `mysql:8.4` image for our project.

#### 2. Configure MySQL Environment Variables:
The [official MySQL Docker image](https://hub.docker.com/_/mysql/) supports several environment variables that allow us to configure MySQL when the database is first created.

We will use four [environment variables](https://hub.docker.com/_/mysql/#environment-variables) to create our application database and a separate user account for our Express application. We will store their values in a [.env file](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/) rather than writing them directly in our `compose.yaml` file:

- MYSQL_ROOT_PASSWORD => Sets the password for the MySQL root administrator account
- MYSQL_DATABASE => Specifies the name of the database to create during initialization
- MYSQL_USER => Specifies the name of an additional MySQL user
- MYSQL_PASSWORD => Sets the password for the additional user

According to the [official MySQL Docker image documentation](https://hub.docker.com/_/mysql/#environment-variables):
- MYSQL_ROOT_PASSWORD is mandatory when initializing a new instance, unless we use its supported file-based alternative
- MYSQL_DATABASE is optional, but we will use it to create our application database automatically
- MYSQL_USER and MYSQL_PASSWORD are optional and work together to create an additional user. Both must be provided to create that user
- The additional user is granted privileges on the database specified by MYSQL_DATABASE

**NOTE:** These environment variables are used during the initial database setup. They will not change the configuration of an existing database when the container starts with a data directory that already contains a database.

In our project, we will use:
- Database: courses_db
- Application user: app_user
- Root account: Used for database administration
- Application account: Used by Sequelize to connect to our database

#### 3. Working with the .env File:
Before creating the .env file, make sure that it is listed in our project's .gitignore file. This prevents Git from tracking the file and helps keep our database credentials out of the repository. If it is not already listed, add:
```gitignore
.env
```
- Create a .env file in the same folder as our compose.yaml file and add the following variables. These variable names are defined by the official MySQL Docker image and must be written exactly as shown:
```bash
MYSQL_ROOT_PASSWORD=MyStrongRootPassword
MYSQL_DATABASE=courses_db
MYSQL_USER=app_user
MYSQL_PASSWORD=MyStrongAppPassword
```
**NOTE:** Replace `MyStrongRootPassword` and `MyStrongAppPassword` with your own passwords. Do not include quotation marks around the values. The passwords shown here are examples for our local development project and should not be used in a production environment. They are not intended to be production passwords:
- MYSQL_ROOT_PASSWORD => Password for the MySQL root administrator account
- MYSQL_PASSWORD => Password for the application user that our Express application will use

We also follow simple naming conventions:
- `courses_db` => Uses lowercase letters and an underscore to separate words (snake_case)
- `app_user` => Follows the same convention and clearly identifies the application account

#### 4. Add the Environment Variables to compose.yaml:
After creating the `.env` file with our database credentials, we need to modify our `compose.yaml` file by adding the [environment section](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/) under the `db` service. We will use Docker Compose variable interpolation (`${VARIABLE}`) to read the corresponding values from our `.env` file:
```yaml
services:
  db:
    image: mysql:8.4
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
```
- **environment** => Specifies the environment variables that will be passed to the MySQL container
- **${MYSQL_ROOT_PASSWORD}** and the other expressions => Tell Docker Compose to substitute these placeholders with the corresponding values from our .env file
- This keeps our actual password values out of compose.yaml, making it easier to manage our configuration separately from our credentials

#### 5. Add Port Mapping:
Docker uses [port publishing](https://docs.docker.com/engine/network/port-publishing/) to make a port inside a container accessible through a port on the host machine.

**For our project:**
- **Host** => The environment running Docker. In our project, this is our GitHub Codespace, where our Node.js/Express application is running
- **Container** => An isolated environment created by Docker. In our project, it runs our MySQL server

We need to allow our Express application, running directly in GitHub Codespaces, to communicate with the MySQL server inside the Docker container. We will [publish MySQL's container port](https://docs.docker.com/engine/network/port-publishing/) to a port on our [Codespaces host](https://docs.docker.com/compose/how-tos/networking/). This allows our Express application to connect to MySQL through localhost using the published port.

[MySQL's official documentation](https://dev.mysql.com/doc/mysql-port-reference/en/mysql-port-reference-tables.html) identifies port **3306** as the default port for the [classic MySQL client-server protocol](https://dev.mysql.com/doc/refman/8.4/en/server-system-variables.html#sysvar_port). This port is used by the MySQL command-line client, MySQL Connectors, and utilities such as mysqldump.

According to the [Docker Compose services reference](https://docs.docker.com/reference/compose-file/services/#ports), we can use the `ports` attribute under our `db` service to publish the MySQL container port to the host machine.

Adding the following configuration under the `restart` property:
```yaml
ports:
  - "127.0.0.1:3306:3306"
```

**Notice that:**
- We use the following Docker Compose port [syntax](https://docs.docker.com/reference/compose-file/services/#ports):
  ```yaml
  ports:
    - "HOST_IP:HOST_PORT:CONTAINER_PORT"
  ```
- `127.0.0.1` => Allows access to the published port only from the Codespace itself
- First `3306` => Host port (our Codespace)
- Second `3306` => Container port (the MySQL container's port)

This publishes MySQL's default port so our Express application can connect through `localhost:3306`. We use the same port number, `3306`, on both sides for convenience, but they do not have to be the same.

For example, we could also use:
```yaml
ports:
  - "127.0.0.1:3307:3306"
```

In this case:
- MySQL continues listening on port `3306` inside the container
- Our Codespace receives connections on port `3307`
- Our Express application would need to connect to `localhost:3307` instead

**The host port is our choice, provided it is available. The container port needs to match the port on which MySQL is listening.**

**Our project architecture:**
!["GitHub Codespaces - MySQL - Docker Container"](./img/codepsaces-mysql-docker.jpeg)


**Our complete Compose configuration should now look like this:**
```yaml
services:
  db:
    image: mysql:8.4
    restart: always
    ports:
      - "127.0.0.1:3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:     
```

**Consider the following points:**
- All four properties (`image`, `restart`, `ports`, and `environment`) belong to the `db` service
- The order of these properties is not significant. We could put `ports` before `image` or after `environment`; the configuration would still be valid
- We placed `ports` after `restart` simply to organize our configuration. It is not a required order
- The indentation is what matters: `ports` must be at the same indentation level as `image`, `restart`, and `environment`
- `mysql_data` is the name of our Docker volume. It allows our database files to persist when the container is removed and recreated

**Common Service Attributes:**
| **Attribute** | **Purpose** | **Example** |
|-|-|-|
| `image` | Specifies the Docker image to use for the container | `image: redis:alpine` |
| `build` | Builds an image using a local Dockerfile | `build: ./backend` |
| `ports` | Publishes container ports to the host in `HOST:CONTAINER` format | `- "8080:80"` |
| `volumes` | Attaches named volumes or local bind mounts | `- ./src:/app` |
| `environment` | Sets environment variables inside the container | `NODE_ENV: production` |
| `env_file` | Loads environment variables from an external file into the container | `env_file: ./app.env` |
| `depends_on` | Controls the startup and shutdown order of services | `- db` |
| `restart` | Specifies the container's restart policy. | `restart: unless-stopped` |

**Notice: The .env file we use in this project is different from the env_file property:**
- Our .env file provides values that Docker Compose uses to replace the ${VARIABLE} placeholders in compose.yaml
- The env_file property is another way to pass variables into a container

For more details, refer to [Define services in Docker Compose](https://docs.docker.com/reference/compose-file/services/).

#### 6. Add a Named Volume:
Docker containers can be removed and recreated. If database files are stored only inside a container, they can be lost when the container is removed. To keep our MySQL database files, we will use a **named volume**. Docker manages this storage separately from the container, allowing our database data to persist even when the container is removed and recreated.

According to the [Docker Volumes documentation](https://docs.docker.com/engine/storage/volumes/), volumes are persistent data stores managed by Docker. The [Docker Compose documentation](https://docs.docker.com/reference/compose-file/volumes/) explains how to define and use named volumes in our Compose file.

The [official MySQL Docker image documentation](https://hub.docker.com/_/mysql/#where-to-store-data) identifies `/var/lib/mysql` as the directory inside the container where MySQL stores its database files.

For our project, we will use `mysql_data` as the name of our Docker volume. This is a name we chose; Docker does not require us to use this particular name.

**We will add the following configuration under our `db` service:**
```yaml
  volumes:
    - mysql_data:/var/lib/mysql
```

**We also need to declare the named volume at the top level of our Compose file:**
```yaml
  volumes:
    mysql_data:
```

**Notice that:**
- `mysql_data` => The name of our Docker volume
- `/var/lib/mysql` => The directory inside the MySQL container where database files are stored

Docker Compose creates the named volume automatically when we start our service.

**Note:** Docker keeps this volume even when we remove the container. The database files are stored in the volume, not in the container itself.

### Validating the Docker Compose Configuration:
After creating and saving `compose.yaml`, and making sure the `.env` file is also created, open the project folder in the terminal and run:

```bash
docker compose config
```
This command checks our Docker Compose configuration and displays the final version after replacing the environment variable placeholders with their actual values from the `.env` file.

**Important:** This command only checks and displays the configuration:
- It does not start, stop, or remove any containers
- It does not create or modify the MySQL database

**Sample output:**
```yaml
name: 05-sequelize
services:
  db:
    restart: always
    environment:
      MYSQL_DATABASE: DATABASE_NAME
      MYSQL_PASSWORD: APP_PASSWORD
      MYSQL_ROOT_PASSWORD: ROOT_PASSWORD
      MYSQL_USER: APP_USER
    image: mysql:8.4
    networks:
      default: null
    volumes:
      - type: volume
        source: mysql_data
        target: /var/lib/mysql
        volume: {}
    ports:
      - mode: ingress
        host_ip: 127.0.0.1
        target: 3306
        published: "3306"
        protocol: tcp
networks:
  default:
    name: 05-sequelize_default
volumes:
  mysql_data:
    name: 05-sequelize_mysql_data
```
**Note:** The sample output uses placeholder values for illustration. When you run this command, Docker Compose may display your actual passwords. Do not share or publish the output with real credentials.

### Understanding What Docker Has Created:
Before moving forward, let's understand what we have created and where our MySQL database is stored.

**1. What is MySQL?**

MySQL is a Database Management System (DBMS). It is software that allows us to create and manage databases, tables, and records.

In our project, we use MySQL 8.4 to manage our `courses_db` database.

**2. What is a Docker image?**

A Docker image is a ready-made package containing the software and files needed to run an application.

We use the official MySQL 8.4 image from Docker Hub. This image contains the MySQL software that Docker will use to create our container.

**3. What is a Docker container?**

A container is an isolated environment created by Docker to run an application.

In our project, Docker creates a container and runs the MySQL 8.4 server inside it.

**4. Where are our database files stored?**

Unlike our Node.js packages, which are normally stored in the project's `node_modules` folder, MySQL is managed by Docker.

We use a Docker named volume called `mysql_data` to store our database files.

Docker manages this storage separately from the container, so our database records can remain available even when the container is removed and recreated.

**5. What happens when we run `docker compose up -d`?**

During the initial setup, Docker Compose:

- Downloads the MySQL image if it is not already available
- Creates the MySQL container
- Creates the named volume `mysql_data`
- Starts the MySQL server inside the container
- Initializes our `courses_db` database using the environment variables from our `.env` file

**6. What happens when we close and reopen our Codespace?**

Our project files and Docker storage remain in the Codespace.

When we reopen it, we can run:

```bash
docker compose up -d
```
Docker Compose starts our MySQL container again using the existing configuration and database files. We do not need to download MySQL or create the database again.

**Remember:**
- Docker image => The package containing the MySQL software
- Docker container => The environment running the MySQL server
- MySQL database => Our `courses_db` database
- Docker volume => The separate storage that keeps our database files

Docker manages the MySQL software, container, and storage for us. We can focus on building our Express application and working with our database.

### Starting the MySQL Container
Once the configuration has been validated, start the MySQL container by running:

```bash
docker compose up -d
```

**This command:**
- Creates the MySQL container if it doesn't exist
- Starts the MySQL 8.4 server
- Runs the container in detached mode (`-d`), meaning it runs in the background while the terminal remains available for other commands

**Sample output:**

```text
[+] up 16/16
 ✔ Image mysql:8.4                Pulled
 ✔ Network 05-sequelize_default   Created
 ✔ Volume 05-sequelize_mysql_data Created
 ✔ Container 05-sequelize-db-1    Started
```

**This output indicates that:**
- The MySQL 8.4 image was downloaded
- The Docker network was created
- The named volume `05-sequelize_mysql_data` was created
- The MySQL container was created and started

### Verifying MySQL Is Running
After starting the container, we need to check its status and confirm that MySQL is ready to accept connections.

**1. Check the container status**

Run:

```bash
docker compose ps
```

**Sample output:**

```text
NAME                IMAGE       COMMAND                  SERVICE   CREATED              STATUS              PORTS
05-sequelize-db-1   mysql:8.4   "docker-entrypoint.s…"   db        About a minute ago   Up About a minute   127.0.0.1:3306->3306/tcp, 33060/tcp
```
The `Up` status indicates that the container is running. However, this does not necessarily mean that MySQL has finished starting. We will check the startup logs in the next step. The port mapping makes MySQL accessible through `localhost:3306` from the Codespace.

**2. Check the MySQL startup logs**

Run:

```bash
docker compose logs db
```

This command displays the MySQL container's startup logs.

Look for the following message near the end of the output:

```text
.........[Server] /usr/sbin/mysqld: ready for connections. Version: '8.4.13'  socket: '/var/run/mysqld/mysqld.sock'  port: 3306  MySQL Community Server - GPL.
```

This confirms that MySQL has finished initializing and the server is ready to accept connections.

### First Milestone: MySQL Running in Docker
At this point, our first milestone is complete:
1. Create `compose.yaml`
   - Define the MySQL service, environment variables, port mapping and named volume

2. Create `.env`
   - Store the environment variable values separately

3. Validate the configuration
   - Run `docker compose config` and check the output

4. Start the MySQL container
   - Run `docker compose up -d` to create and start the MySQL container in detached mode (in the background)

5. Verify MySQL is running and ready
   - Run `docker compose ps` to check the container status
   - Run `docker compose logs db` to check the MySQL startup logs
   - Look for the message `ready for connections` to confirm that MySQL has finished starting and is ready to accept connections

## Docker Commands Summary
We can remember the Docker commands by grouping them according to when we need them.

### 1. Initial Setup:
During the initial project setup, after creating `compose.yaml` and `.env`, run:

**Check the Docker Compose configuration:**

```bash
docker compose config
```

This checks the configuration and displays the final values after replacing the environment variable placeholders.

**Start MySQL:**

```bash
docker compose up -d
```

This creates the MySQL container if it does not exist and starts it in the background.

### 2. Starting Work Again:
Whenever we open our GitHub Codespace and want to work with our database, open the terminal in the project folder and run:

```bash
docker compose up -d
```

We do not need to repeat the entire setup. Docker Compose uses our existing configuration and named volume.

**Check the container status:**

```bash
docker compose ps
```
This displays the status of our containers:
- **`Up`** => The MySQL container is running.
- If no containers are listed, there are currently no running containers in this project.
To display stopped containers as well, run `docker compose ps -a`.

**Check the MySQL startup logs:**

```bash
docker compose logs db
```

Look for the message `ready for connections` to confirm that MySQL is ready to accept connections.

### 3. Changing the Configuration:
If we modify `compose.yaml`, first check the configuration:

```bash
docker compose config
```

Then apply the changes:

```bash
docker compose up -d
```

**Important:** Changing the MySQL environment variables in `.env` does not change the credentials or settings of a database that has already been initialized. These variables are used during the initial database setup.

### 4. Stopping or Removing Containers:
Sometimes we may want to stop or remove our containers.

**Stop the MySQL container temporarily:**
```bash
docker compose stop
```
This stops the container without removing it or deleting our database files.

**Remove the containers and network:**
```bash
docker compose down
```

This removes the containers and the Docker network, but keeps our named volume and database files.

**Important Notes:**
- We do not need to run `docker compose config` every time we open our Codespace
- Our named volume (`mysql_data`) keeps our database files when the container is removed and recreated
- Avoid using `docker compose down -v` during normal development because the `-v` option also removes the named volume and its database files

**We have completed the Docker setup and learned how to manage our MySQL container. In the next stage, we will connect our Express application to MySQL using Sequelize.**

### Quick Reference - Regular Docker Commands:
| Situation | Command | Purpose |
|---|---|---|
| Check container status | `docker compose ps` | See whether MySQL is running |
| Start MySQL | `docker compose up -d` | Create or start the container |
| Stop MySQL | `docker compose stop` | Stop the container |
| View MySQL logs | `docker compose logs db` | Check MySQL messages |
| Stop and remove container | `docker compose down` | Remove the container but keep database data |

**NOTES:** 
- Avoid using `docker compose down -v` because it also removes the database volume and can delete stored database data.
- You don't have to stop MySQL Docker. However, if you want to stop it, we can run:
```bash
docker compose stop
```
*You don't need to stop it every time you finish working. You can leave it running*

---
## Project Development Milestones:
- **Milestone 1: Project Setup and MySQL Environment Configuration**
- **Milestone 2: Configuring Sequelize and Connecting Express to MySQL**
  - Create `config/database.js`
  - Configure Sequelize using the existing MySQL credentials
  - Load environment variables using dotenv
  - Import the Sequelize connection into `index.js`
  - Test the connection using `sequelize.authenticate()`
- **Milestone 3: Sequelize Models**
  - Create the `models` folder
  - Create `models/Course.js`
  - Define the Course model and create the database table
  - Verify that the table exists in MySQL
- **Milestone 4: CRUD Operations**
  - Create Express routes in `routes/courses.js`
  - Implement Create, Read, Update, and Delete operations using Sequelize queries

----
# Milestone 2: Configuring Sequelize and Connecting Express to MySQL
In this milestone, we will cover the following 5 steps:
- Step 1: Create the basic Express server
  - Import Express
  - Create the Express application
  - Define the server port
  - Start the server using app.listen()
- Step 2: Install and configure dotenv
  - Install dotenv
  - Load the .env variables using import 'dotenv/config'
- Step 3: Create the Sequelize database configuration
  - Create the config folder
  - Create config/database.js
  - Configure the Sequelize instance using our existing MySQL credentials
- Step 4: Import Sequelize into index.js
  - Import the existing Sequelize instance
  - Understand how the two files work together
- Step 5: Test the MySQL connection
  - Use sequelize.authenticate()
  - Display a success or error message
  - Verify the connection

## Step 1 - Create the basic Express server
First, we need to prepare our main server file, `index.js`, by adding the essential Express code. We will use the basic structure from the official [Express Hello World example](https://expressjs.com/en/5x/starter/hello-world/).

Our basic Express server must include the following:
  - Import Express
  - Create the Express application
    - express()
  - Define the server port
  - Define a GET route
    - app.get()
  - Send a response to the browser
    - res.send()
  - Start the server
    - app.listen()

Example:
```js
// Importing the "Express" package:
import express from "express";

// Creating an Express application:
const app = express();

// Defining the port number:
const PORT = 3000;

app.get('/', (req, res) => {
    res.send('Hello World!');
});

// Starting the Express server:
app.listen(PORT, () => {
    // Using ES6 Template Literal to include the PORT value in our logged message:
    console.log(`Our app is listening on http://localhost:${PORT}`);
});
```

## Step 2 - Check and install the required packages:
First, make sure our terminal is open inside your 05-sequelize project folder.

**We previously installed the following packages:**
- express => Backend framework
- sequelize => ORM
- mysql2 => MySQL driver
- nodemon => Automatically restarts the server during development

We will also use **dotenv** to read our database credentials from the existing [.env file](https://www.npmjs.com/package/dotenv/).
Run:
```bash
npm install dotenv
```

**Our installed packages should include:**
- express
- sequelize
- mysql2
- dotenv


*By the way, we can verify the installed packages with:*
```bash
npm list
```

## Step 3 - Create the database configuration file:
Now that MySQL is running inside our Docker container, we need to configure Sequelize to connect our Express application to the MySQL database. We will create a Sequelize instance that contains the connection settings required by our application.

First, create a folder named **config** inside our project folder. Inside it, create a file named **database.js**.

**Our project structure:**
- 05-sequelize/
  - config/
    - database.js
  - .env
  - compose.yaml
  - index.js
  - package.json

- config/ => identifies configuration file(s)
- database.js => identifies the database connection configuration
- It keeps our project organized

**Next, we will add the required code to `config/database.js`. Please refer to the "databases.js" file in our project folder.**

**NOTE:** Because our Express application runs directly inside GitHub Codespaces, outside the MySQL container, we [connect](https://sequelize.org/docs/v6/getting-started/) through the published host port:
```text
Host: 127.0.0.1
Port: 3306
```
We use the **app_user** account rather than the MySQL root account. This follows the principle of using a separate application account instead of administrative database credentials.

### Understanding the Sequelize connection
Sequelize needs the following information to establish a connection to MySQL:

| Setting | Value in our project | Purpose |
|-|-|-|
| Database | `courses_db` | Database name |
| Username | `app_user` | MySQL application user |
| Password | From `.env` | Application user's password |
| Host | `127.0.0.1` | MySQL server address |
| Port | `3306` | MySQL server port |
| Dialect | `mysql` | Database system |

### Create the Sequelize instance
Next, we will add the code to config/database.js.

First, open `config/database.js` and add the following code:

```javascript
import { Sequelize } from 'sequelize';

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

export default sequelize;
```
This code creates and exports our Sequelize instance using the database credentials from the `.env` file.

## Step 4 - Load environment variables and import the database connection:
The `.env` file does not automatically become available through `process.env` just because it exists in our project folder. We must load it using `dotenv`.

Now that we have created our Sequelize instance, we need to make it available to our main Express application.

Open `index.js` and add the following code:

```javascript
// Load environment variables
import 'dotenv/config';

// Import the Sequelize connection
import sequelize from './config/database.js';
```
*Notice that since our project uses ES Modules, we load environment variables in `index.js` using "import" statement.*

## Step 5 - Test the MySQL connection using Sequelize:
Now we are ready to test whether Sequelize can successfully communicate with our MySQL server.
Sequelize provides a built-in method called `authenticate()` specifically for testing database connectivity.

- Link: [Sequelize v6 – Testing the connection](https://sequelize.org/docs/v6/getting-started/#testing-the-connection)

**Before running our Express application, we need to make sure that our MySQL container is running.**

Run the following command:

```bash
docker compose ps
```
This command is to check whether MySQL is running by showing the status of our MySQL container

**The output should show the following (example):**
- Container: `05-sequelize-db-1`
- Image: `mysql:8.4`
- Status: `Up`
- Ports: `127.0.0.1:3306->3306/tcp`

The container name and running time may be different. The important thing is that the container status is `Up` and the port is correctly published.

**Next action: Run our Express application**
```bash
npm run dev
```

If the database connection succeeds, the terminal should display messages similar to these:
```text
Connection has been established successfully.
Our app is listening on http://localhost:3000
```
This confirms that our Express application has successfully connected to the MySQL database through Sequelize.

!["Express - MySQL - Flow"](./img/express-mysql-startup-flow.png)

# Milestone 3: Sequelize Models
Our next objectives will be:
- Create the **models** folder
- Create models/Course.js file
- Define the **Course model** and its attributes
- Understand Sequelize data types and primary keys
- Use sequelize.sync() to create the database table
- Verify that the table exists in MySQL

## Step 1 - Understanding the Course model and database table
When we define a Sequelize model named Course, Sequelize uses it to represent a database table. By default, Sequelize pluralizes the model name when determining the table name.

In our project:
- Sequelize model => Course
- MySQL table => Courses

| Field | Data Type | Purpose |
|-|-|-|
| `id` | `INTEGER` | Primary key, auto-increment |
| `name` | `VARCHAR(255)` | Course name |
| `createdAt` | `DATETIME` | Record creation date |
| `updatedAt` | `DATETIME` | Record update date |

**We add the required code to `models/Course.js`. Please refer to the "Course.js" file in our project folder.**

## Step 2 - Create the Courses table using `sequelize.sync()`
Now that we have defined our Course model, we need to create the corresponding table in MySQL. Sequelize provides the `sync()` method to create the database tables based on our defined models.

- `sequelize.sync()` => Checks all defined models and creates the corresponding database tables if they do not already exist.

**NOTE:**
Defining a model does not automatically create a database table. We must first define the model and connect it to our Sequelize instance, then call `sequelize.sync()` to create the table.

## Step 3 - Import the Course model
After creating **Course.js**, and our index.js already tests the MySQL connection using sequelize.authenticate(), we still need to connect the **Course model** to our Sequelize instance and create the table using sequelize.sync().

Add the following import statement immediately after the existing Sequelize import:
```js
import Course from './models/Course.js';
```
We need to import **Course.js**:
- We can register the **Course model** with our existing Sequelize instance
- This allows sequelize.sync() to recognize the model and create its corresponding MySQL table

All import statements are placed at the top of the file:
```js
// Load environment variables:
import 'dotenv/config';

// Import the Sequelize connection:
import sequelize from './config/database.js';

// Import the Course model:
import Course from './models/Course.js';

// Import Express:
import express from "express";
```
**Please refer to the "index.js" file for more details.**

## Step 4 - Add `sequelize.sync()` to index.js
Inside the try block and after the success message, we can call the sequelize method **".sync()"**:
```js    
await sequelize.sync();
console.log('Database tables are ready.');
```
- sequelize.authenticate() => Tests the MySQL connection to check whether Sequelize can successfully connect to the database
    - await => Waits for the connection attempt to complete
- sequelize.sync() => creates the tables for the models imported into our application, if they don't already exist.
    - await => Waits for the table creation to complete
- try...catch => Handles errors if the database connection or table creation fails
- Express starts listening on port 3000

## Step 5 - Run the application
Making sure that our MySQL container is running, then run:
```batch
npm start
```

# Milestone 4: Basic CRUD Operations (Quick Demonstration)
In this milestone, we will demonstrate the basic CRUD operations and how to interact with our Express API.

| Operation | HTTP Method | Endpoint | Purpose |
|-|-|-|-|
| Read | GET | `/courses` | Retrieve all courses |
| Read | GET | `/courses/1` | Retrieve one course |
| Create | POST | `/courses` | Add a new course |
| Update | PUT | `/courses/1` | Update an existing course |
| Delete | DELETE | `/courses/1` | Delete a course |

## Step 1 - Creating the routes folder and JavaScript file
- Inside our project folder, create a new folder named **"routes"**
- Inside the **"routes"** folder, create a JavaScript file named **"courses.js"**

## Step 2 - Adding the required code
Refer to the **"courses.js"** file inside the **"routes"** folder.

## Step 3 - Connecting the courses routes to index.js
- Import the **"courses.js"** router into `index.js`
- Enable JSON request-body parsing using `express.json()`
- Register the courses routes using `app.use()`

### Step 3.1 - Import the courses router
In index.js, add this import with your other imports:
```js
import coursesRouter from './routes/courses.js';
```

### Step 3.2 - Enable JSON request-body parsing
In `index.js`, after creating the Express application and defining the port number, add the following:
```js
app.use(express.json());
```
**It allows Express to read JSON data sent in the request body, for example:**
```json
{
    "name": "Web Development"
}
```

### Step 3.3 - Register the courses routes
Then, add the following code to register (use) the courses routes:
```js
app.use('/courses', coursesRouter);
```

## Step 4 - Testing the CRUD operations using Postman
Use Postman to test the five CRUD operations:
| Operation | HTTP Method | Endpoint |
|-|-|-|
| Retrieve all courses | GET | `http://localhost:3000/courses` |
| Retrieve one course | GET | `http://localhost:3000/courses/1` |
| Create a course | POST | `http://localhost:3000/courses` |
| Update a course | PUT | `http://localhost:3000/courses/1` |
| Delete a course | DELETE | `http://localhost:3000/courses/1` |

**NOTE:**
For POST and PUT requests, select **"Body" => "raw" => "JSON"** in Postman and provide the required course name.