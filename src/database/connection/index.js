const tedious = require("tedious");
const { Sequelize } = require("sequelize");
const { DBUSER, DBNAME, DBPASSWORD, DBHOST, DBDIALECT, DBPORT } = require("../../config");
const { User, Procedure, Enterprise, UserEnterprise } = require("../models");
const dbConfig = {
	userName: DBUSER,
	password: DBPASSWORD,
	host: DBHOST,
	port: DBPORT,
	dialect: DBDIALECT,
	dbName: DBNAME,
};

const db = {};

async function ensureDbExists(dbName) {
	return new Promise((resolve, reject) => {
		const connection = new tedious.Connection(dbConfig);
		connection.connect((err) => {
			if (err) {
				console.error(err);
				reject(`Connection Failed: ${err.message}`);
			}

			const createDbQuery = `IF NOT EXISTS(SELECT * FROM sys.databases WHERE name = '${dbName}') CREATE DATABASE [${dbName}];`;
			const request = new tedious.Request(createDbQuery, (err) => {
				if (err) {
					console.error(err);
					reject(`Create DB Query Failed: ${err.message}`);
				}

				// query executed successfully
				resolve();
			});

			connection.execSql(request);
		});
	});
}

const ConnectDB = async () => {
	return new Promise(async (resolve, reject) => {
		try {
			const { userName, password, dbName, dialect, host, port } = dbConfig;

			//await ensureDbExists(dbName);
			const sequelize = new Sequelize(dbName, userName, password, {
				port: port,
				dialectOptions: {
					ssl: {
						require: true,
						rejectUnauthorized: false // <<<<<<< YOU NEED THIS
					}
				},
				host,
				dialect,
				timezone: "+01:00"
			});

			const userDB = User(sequelize);
			const procedureDB = Procedure(sequelize);
			const enterpriseDB = Enterprise(sequelize);
			const userEnterpriseDB = UserEnterprise(sequelize);
			db.User = userDB;
			db.Procedure = procedureDB;
			db.Enterprise = enterpriseDB;
			db.UserEnterprise = userEnterpriseDB;
			db.Procedure.executeRawQuery = async function(sqlQuery, params = []) {
				try {
				  const result = await sequelize.query(sqlQuery, { replacements: params, type: sequelize.QueryTypes.SELECT });
				  return result;
				} catch (error) {
				  throw new Error(`Error executing raw query: ${error.message}`);
				}
			  };

			 // await db.User.sync({alter: true, force: true});
			  //await db.Procedure.sync({alter: true, force: true});

			//await sequelize.sync({ alter: true, force: false });
			//await sequelize.sync({});

			resolve("Database connected");
		} catch (e) {
			reject(`Database cannot be connected ${e}`);
		}
	});
};


module.exports = { ConnectDB, db: db };
