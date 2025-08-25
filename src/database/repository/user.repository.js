const { APIError, STATUS_CODES } = require("../../utils/error/app-errors");
const { db } = require("../connection");

class UserRepository {
	async CreateUser({ email, name, password, id, date, salt, client_id, isAdmin }) {
		try {
			const user = await db.User.create({
				email,
				password,
				name,
				id,
				date,
				salt,
				client_id,
				isAdmin
			});
			return user;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on creating customer ${e}`
			);
		}
	}

	async FindOneUser({ email }) {
		try {
			const user = await db.User.findOne({ where: { email: email } });
			return user;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding user ${e}`
			);
		}
	}

	async FindUserById({ id }) {
		try {
			const user = await db.User.findOne({
				where: { id: id },
			});
			return user;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding user ${e}`
			);
		}
	}

	async findAllUsers() {
		try {
			const users = await db.User.findAll();
			return users;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding user ${e}`
			);
		}
	}
	async UpdateUser( id, updates ) {
		try {
			const user = await db.User.findOne({ where: { id: id } });
	
			if (!user) {
				throw new APIError(
					"API Error",
					STATUS_CODES.NOT_FOUND,
					"User not found"
				);
			}
	
			await user.update(updates);
	
			return user;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on updating user ${e}`
			);
		}
	}

	async DeleteUser({ id }) {
		try {
			const user = await db.User.findOne({ where: { id: id } });
	
			if (!user) {
				throw new APIError(
					"API Error",
					STATUS_CODES.NOT_FOUND,
					"User not found"
				);
			}
	
			await user.destroy();
	
			return { message: "User deleted successfully" };
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on deleting user ${e}`
			);
		}
	}
}

module.exports = UserRepository;
