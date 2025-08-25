
const UserEnterpriseService = require("../services/userEnterprise.service");
module.exports = (app) => {
	const service = new UserEnterpriseService();
	app.post("/userEnterprise", async (req, res, next) => {
		try {
			const { id_usuario, enterprise_ids } = req.body;
			const { data } = await service.createUserEnterprise({
				id_usuario,
                enterprise_ids
			});
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

    app.get("/userEnterprise/getEnterprisesByUser/:id", async (req, res, next) => {
        try {
            const { id } = req.params;
            const { data } = await service.GetEnterprisesByUser(id);
			return res.json({ success: true, data });
        } catch (e) {
			next(e);
		}
    });



};
