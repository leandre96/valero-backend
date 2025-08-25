const { EnterpriseRepository } = require("../database/repository");
const {
	FormateData
} = require("../utils");
const { APIError, BadRequestError } = require("../utils/error/app-errors");

class EnterpriseService {
	constructor() {
		this.repository = new EnterpriseRepository();
	}
	async createEnterprise({ name, description, ruc }) {
		try {
			
			const enterprise = await this.repository.CreateEnterprise({
				name,
				description,
                ruc
			});

			return FormateData({
				id: enterprise.id,
				name: enterprise.name,
                ruc: enterprise.ruc			
			});
		} catch (e) {
			throw new APIError(e);
		}
	}

	async FindById({ id }) {
		try {
			const existingEnterprise = await this.repository.FindEnterpriseById({
				id,
			});
			return FormateData(existingEnterprise);
		} catch (e) {
			throw new APIError(e);
		}
	}

	async GetAll() {
		try {
			const enterprises = await this.repository.findAllEnterprises();
			return FormateData(enterprises);
		} catch (e) {
			throw new APIError(e);
		}
	}
	async Update(id, { name, description, ruc }) {
		try {
			
			const enterprise = await this.repository.UpdateEnterprise(id, {
				name, description, ruc
			});
	
			return FormateData({
				id: enterprise.id,
				name: enterprise.name,
                ruc: enterprise.ruc			
			});

		} catch (e) {
			throw new APIError(e);
		}
	}

	async DeleteEnterprise({ id }) {
		try {
			const message = await this.repository.DeleteEnterprise({
				id,
			});
			return FormateData(message);
		} catch (e) {
			throw new APIError(e);
		}
	}
}

module.exports = EnterpriseService;
