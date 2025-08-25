const { UserRepository } = require("../database/repository");
const {
	FormateData,
	GeneratePassword,
	GenerateSalt,
	GenerateSignature,
	ValidatePassword,
	UniqueId,
} = require("../utils");
const { APIError, BadRequestError } = require("../utils/error/app-errors");

class UserService {
	constructor() {
		this.repository = new UserRepository();
	}
	async Register({ name, email, password, client_id, isAdmin }) {
		try {
			let salt = await GenerateSalt();
			let userPassword = await GeneratePassword(password, salt);

			console.log(client_id);

			const customer = await this.repository.CreateUser({
				email,
				password: userPassword,
				name,
				date: Date.now(),
				salt,
				client_id,
				isAdmin
			});

			const token = await GenerateSignature({
				email: email,
				id: customer.id,
				client_id: customer.client_id,
				isAdmin: customer.isAdmin
			});

			return FormateData({
				id: customer.id,
				token,
				name: customer.name,
				email: customer.email,
				client_id: customer.client_id,
				isAdmin: customer.isAdmin
			});
		} catch (e) {
			throw new APIError(e);
		}
	}

	async SignIn({ email, password }) {
		try {
			const existingCustomer = await this.repository.FindOneUser({
				email,
			});

			if (existingCustomer) {
				const validPassword = await ValidatePassword(
					password,
					existingCustomer.password,
					existingCustomer.salt
				);

				if (validPassword) {
					const token = await GenerateSignature({
						email: existingCustomer.email,
						id: existingCustomer.id,
						client_id: existingCustomer.client_id,
						isAdmin: existingCustomer.isAdmin
					});
					return FormateData({
						id: existingCustomer.id,
						token,
						name: existingCustomer.name,
						email: existingCustomer.email,
						client_id: existingCustomer.client_id,
						isAdmin: existingCustomer.isAdmin
					});
				} else {
					throw new BadRequestError("Wrong Password");
				}
			}
			return FormateData(null);
		} catch (e) {
			throw new APIError(e);
		}
	}

	async GetProfile({ id }) {
		try {
			const existingCustomer = await this.repository.FindUserById({
				id,
			});
			return FormateData(existingCustomer);
		} catch (e) {
			throw new APIError(e);
		}
	}

	async GetAll() {
		try {
			const existingCustomer = await this.repository.findAllUsers();
			return FormateData(existingCustomer);
		} catch (e) {
			throw new APIError(e);
		}
	}
	async Update(id, { name, email, password, client_id, isAdmin }) {
		try {
			let salt = await GenerateSalt();
			let userPassword = await GeneratePassword(password, salt);

			console.log(client_id);

			const customer = await this.repository.UpdateUser(id, {
				email,
				password: userPassword,
				name,
				date: Date.now(),
				salt,
				client_id,
				isAdmin
			});
	
			return FormateData({
				id: customer.id,
				name: customer.name,
				email: customer.email,
				isAdmin: customer.isAdmin,
				client_id: customer.client_id,
			});
		} catch (e) {
			throw new APIError(e);
		}
	}

	async DeleteUser({ id }) {
		try {
			const message = await this.repository.DeleteUser({
				id,
			});
			return FormateData(message);
		} catch (e) {
			throw new APIError(e);
		}
	}
}

module.exports = UserService;
