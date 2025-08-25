const { APIError, STATUS_CODES } = require("../../utils/error/app-errors");
const { db } = require("../connection");

class EnterpriseRepository {
	async CreateEnterprise({name, description, ruc }) {
		try {
			const enterprise = await db.Enterprise.create({
				name,
				description,
				ruc,
			});
			return enterprise;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on creating enterprise ${e}`
			);
		}
	}

	async FindOneEnterprise({ ruc }) {
		try {
			const enterprise = await db.Enterprise.findOne({ where: { ruc: ruc } });
			return enterprise;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding enterprise ${e}`
			);
		}
	}

	async FindEnterpriseById({ id }) {
		try {
			const enterprise = await db.Enterprise.findOne({
				where: { id: id },
			});
			return enterprise;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding enterprise ${e}`
			);
		}
	}

	async findAllEnterprises() {
		try {
			const enterprises = await db.Enterprise.findAll();
			return enterprises;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding user ${e}`
			);
		}
	}
	async UpdateEnterprise( id, updates ) {
		try {
			const enterprise = await db.Enterprise.findOne({ where: { id: id } });
	
			if (!enterprise) {
				throw new APIError(
					"API Error",
					STATUS_CODES.NOT_FOUND,
					"enterprise not found"
				);
			}
	
			await enterprise.update(updates);
	
			return enterprise;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on updating enterprise ${e}`
			);
		}
	}

	async DeleteEnterprise({ id }) {
		try {
			const enterprise = await db.Enterprise.findOne({ where: { id: id } });
	
			if (!enterprise) {
				throw new APIError(
					"API Error",
					STATUS_CODES.NOT_FOUND,
					"enterprise not found"
				);
			}
	
			await enterprise.destroy();
	
			return { message: "enterprise deleted successfully" };
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on deleting enterprise ${e}`
			);
		}
	}
}

module.exports = EnterpriseRepository;
