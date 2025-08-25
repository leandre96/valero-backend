const { UserEnterpriseRepository } = require("../database/repository");
const {
	FormateData
} = require("../utils");
const { APIError, BadRequestError } = require("../utils/error/app-errors");

class UserEnterpriseService {
	constructor() {
		this.repository = new UserEnterpriseRepository();
	}
	async createUserEnterprise({ id_usuario, enterprise_ids }) {
		try {
			
			const userEnterprise = await this.repository.CreateUserEnterprise({
				id_usuario,
                enterprise_ids
			});

			return FormateData({
				id: userEnterprise.id,
				id_usuario: userEnterprise.id_usuario,
                id_enterprise: userEnterprise.id_enterprise			
			});
		} catch (e) {
			throw new APIError(e);
		}
	}

    async GetEnterprisesByUser(id_usuario) {
        try {
			const existingEnterprises = await this.repository.GetEnterprisesByUser(id_usuario);
			return FormateData(existingEnterprises);
		} catch (e) {
			throw new APIError(e);
		}
    }


}

module.exports = UserEnterpriseService;
