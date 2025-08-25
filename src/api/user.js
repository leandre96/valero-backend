const UserService = require("../services/user-service");
const Auth = require("../middleware/auth");
module.exports = (app) => {
	const service = new UserService();
	app.post("/user/register", async (req, res, next) => {
		try {
			const { name, email, password, client_id, isAdmin } = req.body;
			const { data } = await service.Register({
				name,
				email,
				password,
				client_id,
				isAdmin
			});
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.post("/user/login", async (req, res, next) => {
		try {
			const { email, password } = req.body;
			const { data } = await service.SignIn({ email, password });
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.get("/user/profile", Auth, async (req, res, next) => {
		try {
			const { id } = req.user;
			const { data } = await service.GetProfile({ id: id });
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.get("/user", async (req, res, next) => {
		try{
			const { data } = await service.GetAll();
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.put("/user", async (req, res, next) => {
		try {
			const { id } = req.query;
			console.log(req.query);
			const { data } = await service.Update(id, req.body);
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});

	app.delete("/user", async (req, res, next) => {
		try {
			const { id } = req.query;
			const { data } = await service.DeleteUser({ id: id });
			return res.json({ success: true, data });
		} catch (e) {
			next(e);
		}
	});
};
