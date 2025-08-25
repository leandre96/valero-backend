
const EnterpriseService = require("../services/enterprise-service");
module.exports = (app) => {
	const service = new EnterpriseService();
	app.post("/enterprise", async (req, res, next) => {
		try {
			const { name, description, ruc } = req.body;
			const { data } = await service.createEnterprise({
				name, description, ruc
			});
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});


	app.get("/enterprise/:id", async (req, res, next) => {
		try {
			const { id } = req.params;
			const { data } = await service.FindById({ id: id });
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.get("/enterprise", async (req, res, next) => {
		try{
			const { data } = await service.GetAll();
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.put("/enterprise/:id", async (req, res, next) => {
		try {
			const { id } = req.params;
			const { data } = await service.Update(id, req.body);
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.delete("/enterprise/:id", async (req, res, next) => {
		try {
			const { id } = req.params;
			const { data } = await service.DeleteEnterprise({ id: id });
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});
};
