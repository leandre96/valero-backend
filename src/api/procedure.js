const ProcedureService = require('../services/procedure-service');
module.exports = (app) => {
    const service = new ProcedureService();
	app.post("/procedure/getByClient", async (req, res, next) => {
		try {
			const {client_id } = req.body;
			const  data  = await service.getProcedures({
				client_id
			});
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			next(e);
		}
	});

	app.get("/procedure/getAll", async (req, res, next) => {
		try {
			//const {client_id } = req.body;
			const  data  = await service.getProceduresDb();
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			next(e);
		}
	});
	app.get("/procedure/getByIdDb", async (req, res, next) => {
		try {
			
			const {client_id } = req.query;
			const  data  = await service.getProceduresByClientDb(client_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	app.get("/procedure/countByYear", async (req, res, next) => {
		try {
			
			const {year, external_id} = req.query;
			const  data  = await service.getProceduresCountByYear(year, external_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	app.get("/procedure/getStatsCard", async (req, res, next) => {
		try {
			const {external_id } = req.query;
			const  data  = await service.getProcedureStatsCards(external_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	//Nuevo Metodo: Requerimiento 2
	app.get("/procedure/getByCategory", async (req, res, next) => {
		try {
			const {external_id , category} = req.query;
			const  data  = await service.getProceduresByCategory(external_id, category);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	//Requerimiento 1
	app.get("/procedure/customs", async (req, res, next) => {
		try {
			const {external_id} = req.query;
			const  data  = await service.getCustomsForClient(external_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	app.get("/procedure/getStatsRefrendum", async (req, res, next) => {
		try {
			const {external_id } = req.query;
			const  data  = await service.getProcedureRefredumStats(external_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

	app.get("/procedure/getStatsGraphData", async (req, res, next) => {
		try {
			const {initial_date, final_date, external_id } = req.query;
			const  data  = await service.getStatsGraphData(initial_date, final_date, external_id);
			//console.log(data);
			return res.json({ success: true, data: data });
		} catch (e) {
			console.log(e)
			next(e);
		}
	});

}