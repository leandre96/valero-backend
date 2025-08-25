const { where } = require("sequelize");
const { APIError, STATUS_CODES } = require("../../utils/error/app-errors");
const { db } = require("../connection");

class UserEnterpriseRepository {

    async getUserById(id_usuario) {
        const user = await db.User.findOne({ where: { id: id_usuario } });
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }

    async getEnterpriseById(id_enterprise) {
        const enterprise = await db.Enterprise.findOne({ where: { id: id_enterprise } });
        if (!enterprise) {
            throw new Error("Enterprise not found");
        }
        return enterprise;
    }

    async deleteUserEnterprises(id_usuario) {
        await db.UserEnterprise.destroy({
            where: { user_id: id_usuario }
        });
    }

    async createUserEnterpriseRecord({ id_usuario, id_enterprise }) {
        return await db.UserEnterprise.create({
            user_id: id_usuario,
            enterprise_id: id_enterprise,
        });
    }

    


	async  CreateUserEnterprise({ id_usuario, enterprise_ids }) {
        try {
            await this.getUserById(id_usuario);
    
            // Delete existing user-enterprise records for the user
            await this.deleteUserEnterprises(id_usuario);
    
            // Create new user-enterprise records
            const userEnterprises = await Promise.all(
                enterprise_ids.map(async (id_enterprise) => {
                    await this.getEnterpriseById(id_enterprise);
                    return await this.createUserEnterpriseRecord({ id_usuario, id_enterprise });
                })
            );
    
            return userEnterprises;
        } catch (e) {
            throw new APIError(
                "API Error",
                STATUS_CODES.INTERNAL_ERROR,
                `Error on creating enterprises: ${e.message}`
            );
        }
    }

    async GetEnterprisesByUser(id_usuario) {
        try {
            const user = await db.User.findOne({ where: { id: id_usuario } });
            if (!user) {
                throw new Error("User not found");
            }
    
            const userEnterprises = await db.UserEnterprise.findAll({ where: { user_id: id_usuario } });
    
            const enterprises = await Promise.all(
                userEnterprises.map(async ue => {
                    const enterprise = await db.Enterprise.findOne({ where: { id: ue.enterprise_id } });
                    return enterprise;
                })
            );
    
            return enterprises;
        } catch (e) {
            throw new APIError(
                "API Error",
                STATUS_CODES.INTERNAL_ERROR,
                `Error on getting enterprises: ${e.message}`
            );
        }
    }    
}

module.exports = UserEnterpriseRepository;
