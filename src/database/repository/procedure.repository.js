const { where, Op, Sequelize, fn, literal } = require("sequelize");
const { APIError, STATUS_CODES } = require("../../utils/error/app-errors");
const { db } = require("../connection");
const { QueryTypes } = require("sequelize");

class ProcedureRepository {
	async FindProcedureById({ id }) {
		try {
			const procedure = await db.Procedure.findOne({
				where: { id: id },
			});
			return procedure;
		} catch (e) {
			throw new APIError(
				"API Error",
				STATUS_CODES.INTERNAL_ERROR,
				`Error on finding user ${e}`
			);
		}
	}

    async getAllProcedures() {
        try {
            const procedures = await db.Procedure.findAll();
            return procedures;
        } catch (error) {
            throw new Error(`Error getting all procedures: ${error.message}`);
        }
    }

	async getAllProceduresByClientId(client_id) {
        try {
			const today = new Date();
			const oneMonthAgo = new Date(today);
			oneMonthAgo.setDate(oneMonthAgo.getDate() - 90); 
            const procedures = await db.Procedure.findAll({
				where: {
					external_id: client_id,
					creation_date: {
						[Op.between]: [oneMonthAgo, today]
					},
					 status: {
						[Op.notIn]: ['FINALIZADO', 'ANULADO']
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					}
				}
			});
            return procedures;
        } catch (error) {
            throw new Error(`Error getting all procedures: ${error.message}`);
        }
    }

	// GET /procedure/getByIdDb?client_id=...&transports=MARITIMO,AEREO&customs=GUAYAQUIL%20-%20MARITIMO
	async getAllProceduresByClientId(client_id, transportsCsv, customsCsv) {
		try {
		const today = new Date();
		const ninetyDaysAgo = new Date(today);
		ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
	
		const where = {
			external_id: client_id,
			creation_date: { [Op.between]: [ninetyDaysAgo, today] },
			status: { [Op.notIn]: ['FINALIZADO', 'ANULADO'] },
			type: { [Op.eq]: 'IMPORTACION' }
		};
	
		// filtros opcionales
		if (transportsCsv) {
			const transports = transportsCsv.split(',').map(s => s.trim()).filter(Boolean);
			if (transports.length) where.transport_way = { [Op.in]: transports };
		}
		if (customsCsv) {
			const customs = customsCsv.split(',').map(s => s.trim()).filter(Boolean);
			if (customs.length) where.customs_office = { [Op.in]: customs };
		}
	
		const procedures = await db.Procedure.findAll({
			where,
			order: [['endorsement_date','DESC'], ['procedure_number','ASC']]
		});
		return procedures;
		} catch (error) {
		throw new Error(`Error getting all procedures: ${error.message}`);
		}
	}
  

	async getProceduresByYear(year, external_id){
		try{
			console.log("intento esto");
			const recordsPerMonth = await db.Procedure.executeRawQuery(`
            WITH months AS (
				SELECT generate_series(1, 12) AS month_num
				),
				monthly_counts AS (
					SELECT TO_CHAR(creation_date, 'Month') AS month_name,
								   EXTRACT(MONTH FROM creation_date) AS month_num,
								   COUNT(*) AS count
							FROM "Procedures"
							WHERE EXTRACT(YEAR FROM creation_date) = ? AND external_id = ? AND status NOT IN ('ANULADO') AND type = 'IMPORTACION'
							GROUP BY TO_CHAR(creation_date, 'Month'), EXTRACT(MONTH FROM creation_date)
				)
				SELECT TO_CHAR(TO_DATE(m.month_num::text, 'MM'), 'Month') AS month_name,
					   COALESCE(mc.count, 0) AS count
				FROM months m
				LEFT JOIN monthly_counts mc ON m.month_num = mc.month_num
				ORDER BY m.month_num;`, [year, external_id]);

		console.log(recordsPerMonth);

		for (let i of recordsPerMonth){
			i.month_name = i.month_name.trim();
		}

		return recordsPerMonth;

		}catch (error){
			throw new Error(`Error with query: ${error.message}`);
		}
	}

	async getProceduresStatsCard(external_id) {
		try {
			const today = new Date();
			const oneMonthAgo = new Date(today);
			const result = {
				arrivalPending: 0,
				approvalDav: 0,
				forPaying: 0,
				authorized_out: 0
			}
			oneMonthAgo.setDate(oneMonthAgo.getDate() - 90);
			const arrivalPending = await db.Procedure.count({
				where: {
					creation_date: {
						[Op.between]: [oneMonthAgo, today]
					},
					arrives_date: {
						[Op.gt]: today
					},
					external_id: external_id,
					status: {
						[Op.ne]: 'FINALIZADO'
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					}
				}
			});

			const approvalDav = await db.Procedure.count({
				where: {
					creation_date: {
						[Op.between]: [oneMonthAgo, today]
					},
					external_id: external_id,
					approval_date: {
						[Op.is]: null
					},
					approval_sent_date: {
						[Op.not]: null
					},
					status: {
						[Op.ne]: 'FINALIZADO'
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					}
				}
			});

			const forPaying = await db.Procedure.count({
				where: {
					external_id: external_id,
					status: {
						[Op.ne]: 'FINALIZADO'
					},
					endorsement_date: {
						[Op.not]: null
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					},
					[Op.or]: [
						{ liquidation_pay_date: '' },
						{ liquidation_pay_date: null }
					]
				}
			});

			const authorized_out = await db.Procedure.count({
				where: {
					creation_date: {
						[Op.between]: [oneMonthAgo, today]
					},
					external_id: external_id,
					status: {
						[Op.eq]: 'SALIDA AUTORIZADA'
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					}
				}
			});

			result.arrivalPending = arrivalPending;
			result.approvalDav = approvalDav;
			result.forPaying = forPaying;
			result.authorized_out = authorized_out;



			return result;

		}catch (error){
			throw new Error(`Error with query: ${error.message}`);
		}
	}

	//Nuevo Metodo: Requerimiento 2
	async getProceduresByCategory(external_id, category) {
		const today = new Date();
		const oneMonthAgo = new Date(today);
		oneMonthAgo.setDate(oneMonthAgo.getDate() - 90);
	
		let whereClause = {
			external_id: external_id,
			type: 'IMPORTACION',
			status: { [Op.ne]: 'FINALIZADO' }
		};
	
		switch (category) {
			case 'arrivalPending':
				whereClause = {
					...whereClause,
					creation_date: { [Op.between]: [oneMonthAgo, today] },
					arrives_date: { [Op.gt]: today }
				};
				break;
			case 'approvalDav':
				whereClause = {
					...whereClause,
					creation_date: { [Op.between]: [oneMonthAgo, today] },
					approval_date: { [Op.is]: null },
					approval_sent_date: { [Op.not]: null }
				};
				break;
			case 'forPaying':
				whereClause = {
					...whereClause,
					endorsement_date: { [Op.not]: null },
					[Op.or]: [
						{ liquidation_pay_date: '' },
						{ liquidation_pay_date: null }
					]
				};
				break;
			case 'authorized_out':
				whereClause = {
					...whereClause,
					creation_date: { [Op.between]: [oneMonthAgo, today] },
					status: { [Op.eq]: 'SALIDA AUTORIZADA' }
				};
				break;
		}
	
		return db.Procedure.findAll({
			where: whereClause,
			order: [['creation_date', 'DESC']]
		});
	}

	// Requerimiento 1
	async getCustomsForClient(client_id){
		const rows = await db.Procedure.findAll({
		where: { external_id: client_id },
		attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('customs_office')),'customs_office']],
		order: [[Sequelize.col('customs_office'),'ASC']]
		});
		return rows.map(r => r.get('customs_office')).filter(Boolean);
	}
  
	async getRefredumStats(external_id){
		try {
			const today = new Date();
			const oneMonthAgo = new Date(today);
			oneMonthAgo.setDate(oneMonthAgo.getDate() - 31); 
			const procedures = await db.Procedure.findAll({
				where: {
					endorsement_date: {
						[Op.between]: [oneMonthAgo, today]
					},
					type: {
						[Op.eq]: 'IMPORTACION'
					},
					external_id: external_id
				}
			});

			const result = {
				zeroToOne: 0,
				oneToThree: 0,
				moreThanThree: 0
			}
			const holydays = await db.Procedure.executeRawQuery(`SELECT h_date, description from "Holidays"`);

			for (let proc of procedures){
				const diferencia = this.obtenerCantidadDiasLaborables(holydays, proc.arrives_date, proc.endorsement_date);
				if (diferencia <= 1) {
					result.zeroToOne++;
				} else if (diferencia <= 3) {
					result.oneToThree++;
				} else {
					result.moreThanThree++;
				}
			}
			return result;
		} catch (error){
			throw new Error(`Error with query: ${error.message}`);
		}
	}

	diferenciaEnDias(endorsement, arrival) {
		const oneDay = 24 * 60 * 60 * 1000;
		const endorsementDate = new Date(endorsement);
		const arrivalDate = new Date(arrival);
		return Math.round(Math.abs((endorsementDate - arrivalDate) / oneDay));
	}

	async getStatsGraphData(initial_date, final_date, external_id){
		try{
			let fechaFinal = new Date(final_date);
			fechaFinal.setDate(fechaFinal.getDate() + 1);
			console.log(fechaFinal.toISOString().split('T')[0]);
			const procedures = await db.Procedure.findAll({
				where: {
					endorsement_date: {
						[Op.not]: null
					},
					
					type: {
						[Op.eq]: 'IMPORTACION'
					},
					external_id: external_id,
					[Op.and]: [
						{
						  endorsement_date: {
							[Op.gte]: initial_date // endorsement_date >= initial_date
						  }
						},
						// {
						//   endorsement_date: {
						// 	[Op.gte]: new Date('2025-01-01T00:00:00') // endorsement_date >= '2024-01-01'
						//   }
						// },
						{
						  endorsement_date: {
							[Op.lte]: fechaFinal.toISOString().split('T')[0] // endorsement_date <= final_date
						  }
						}
					  ]
				},
				attributes: [
					'authorized_out_date',
					'creation_date',
					'procedure_number',
					'approval_sent_date',
					'endorsement_date',
					'arrives_date',
					'approval_date',
					'channel',
					[Sequelize.literal(`CASE EXTRACT(MONTH FROM endorsement_date)
					WHEN 1 THEN 'ENE'
					WHEN 2 THEN 'FEB'
					WHEN 3 THEN 'MAR'
					WHEN 4 THEN 'ABR'
					WHEN 5 THEN 'MAY'
					WHEN 6 THEN 'JUN'
					WHEN 7 THEN 'JUL'
					WHEN 8 THEN 'AGO'
					WHEN 9 THEN 'SEP'
					WHEN 10 THEN 'OCT'
					WHEN 11 THEN 'NOV'
					WHEN 12 THEN 'DIC'
			END`), 'month']
				],
				order: [
					['endorsement_date', 'ASC'],
					['procedure_number', 'ASC'],
					[Sequelize.literal('EXTRACT(YEAR FROM "endorsement_date")'), 'ASC'],
					[Sequelize.literal('EXTRACT(MONTH FROM "endorsement_date")'), 'ASC'],
				]
			});

			const groupedProcedures = procedures.reduce((acc, procedure) => {
				const month = procedure.get('month');
				if (!acc[month]) {
					acc[month] = [];
				}
				acc[month].push(procedure);
				return acc;
			}, {});

			var indicadores = [];

			const holydays = await db.Procedure.executeRawQuery(`SELECT h_date, description from "Holidays"`);
			debugger
			for (let month in groupedProcedures){
				var acum = 0;
				var acum2 = 0;
				var acum3 = 0;
				var acum4 = 0;
				var acum5 = 0;
				let ind = {};
				var auto = 0;
				var fisi = 0;
				var docu = 0;
				var fisino = 0;
				for (let proc of groupedProcedures[month]){
					acum = acum +  this.obtenerCantidadDiasLaborables(holydays, proc.endorsement_date, proc.authorized_out_date);
					//console.log("initial to dav tramite: " + proc.procedure_number + " fechas: " + proc.creation_date.toISOString() + " - " + proc.approval_sent_date.toISOString());
					acum2 = acum2 +  this.obtenerCantidadDiasLaborables(holydays, proc.creation_date, proc.approval_sent_date);
					
					acum3 = acum3 +  this.obtenerCantidadDiasLaborables(holydays, proc.approval_sent_date, proc.approval_date);
					console.log(this.obtenerCantidadDiasLaborables(holydays, proc.approval_sent_date, proc.approval_date));
					acum4 = acum4 +  this.obtenerCantidadDiasLaborables(holydays, proc.arrives_date, proc.endorsement_date);
					acum5 = acum5 +  this.obtenerCantidadDiasLaborables(holydays, proc.arrives_date, proc.authorized_out_date);
					if (proc.channel == 'AFORO AUTOMATICO') auto++;
					if (proc.channel == 'AFORO FISICO INTRUSIVO') fisi++;
					if (proc.channel == 'AFORO DOCUMENTAL') docu++;
					if (proc.channel == 'AFORO FISICO NO INTRUSIVO') fisino++;
	
				}
				ind.month = month
				ind.initial_to_DAV = (acum2 / groupedProcedures[month].length).toFixed(2);
				ind.sent_to_approval_DAV = (acum3 / groupedProcedures[month].length).toFixed(2);
				ind.endorsement_to_arrives_date = (acum4 / groupedProcedures[month].length).toFixed(2);
				ind.authorized_out_to_endorsement = (acum / groupedProcedures[month].length).toFixed(2);
				ind.authorized_out_to_arrives_date = (acum5 / groupedProcedures[month].length).toFixed(2);
				ind.count = groupedProcedures[month].length;
				ind.year = 2025,
				ind.aforo_automatico = auto;
				ind.aforo_fisico = fisi;
				ind.aforo_documenal = docu;
				ind.aforo_fisicono = fisino;
				indicadores.push(ind);
			}

			/* const recordsPerMonth = await db.Procedure.executeRawQuery(`
            SELECT
                        CASE EXTRACT(MONTH FROM endorsement_date)
                                WHEN 1 THEN 'ENE'
                                WHEN 2 THEN 'FEB'
                                WHEN 3 THEN 'MAR'
                                WHEN 4 THEN 'ABR'
                                WHEN 5 THEN 'MAY'
                                WHEN 6 THEN 'JUN'
                                WHEN 7 THEN 'JUL'
                                WHEN 8 THEN 'AGO'
                                WHEN 9 THEN 'SEP'
                                WHEN 10 THEN 'OCT'
                                WHEN 11 THEN 'NOV'
                                WHEN 12 THEN 'DIC'
                        END AS month,
                        EXTRACT(YEAR FROM endorsement_date) AS year,
                        COUNT(*) AS count,
                        ROUND(AVG(get_business_days(creation_date::DATE, approval_sent_date::DATE))::numeric, 2) AS initial_to_DAV,
                        ROUND(AVG(get_business_days(approval_sent_date::DATE, approval_date::DATE))::numeric, 2) AS sent_to_approval_DAV,
						ROUND(AVG(get_business_days(arrives_date::DATE, endorsement_date::DATE))::numeric, 2) AS endorsement_to_arrives_date,
						AVG(intervalo_a_dias_laborables(endorsement_date, authorized_out_date)) AS authorized_out_to_endorsement,
						ROUND(AVG(get_business_days(arrives_date::DATE, authorized_out_date::DATE))::numeric, 2) AS authorized_out_to_arrives_date,
                        COUNT(CASE WHEN channel = 'AFORO AUTOMATICO' then 1 end) as aforo_automatico,
                        COUNT(CASE WHEN channel = 'AFORO FISICO INTRUSIVO' then 1 end) as aforo_fisico,
                        COUNT(CASE WHEN channel = 'AFORO DOCUMENTAL' then 1 end) as aforo_documenal
                                FROM "Procedures"
                WHERE endorsement_date BETWEEN ? AND ?
				AND type = 'IMPORTACION'
				AND external_id = ?
				AND EXTRACT(YEAR FROM endorsement_date) = 2024
                GROUP BY EXTRACT(MONTH FROM endorsement_date), EXTRACT(YEAR FROM endorsement_date)
                ORDER BY MIN(endorsement_date);


        `, [initial_date, final_date, external_id]);

		console.log(recordsPerMonth);

		for (let i of recordsPerMonth){
			i.month = i.month.trim();
		} */

		return indicadores;

		}catch (error){
			throw new Error(`Error with query: ${error.message}`);
		}
	}

	countHolidays(records, startDate, endDate) {
		// Convertimos las fechas de los parámetros a objetos Date
		const start = new Date(startDate);
		const end = new Date(endDate);
	  
		// Filtramos los registros que están dentro del rango de fechas
		const filteredRecords = records.filter(record => {
		  const recordDate = new Date(record.h_date);
		  return recordDate >= start && recordDate <= end;
		});
	  
		// Devolvemos el número de registros que cumplen la condición
		return filteredRecords.length;
	  }

	obtenerCantidadDiasLaborables(festivosArr, fechaInicio, fechaFin) {
		
		if (!fechaInicio || !fechaFin)
		return 0;
		let fechaInicioN = fechaInicio.toISOString().split('T')[0];
		let fechaFinN = fechaFin.toISOString().split('T')[0];
		var inicio = new Date(fechaInicioN + "T00:00:00");
		var fin = new Date(fechaFinN + "T00:00:00");
		var cantidadDiasLaborables = 0;
		var tempDate = new Date(inicio);
		while (tempDate <= fin) {
			if (tempDate.getDay() !== 0 && tempDate.getDay() !== 6) {
				cantidadDiasLaborables++;
			}
			tempDate.setDate(tempDate.getDate() + 1);
		}
		if (inicio.getDay() !== 0 && inicio.getDay() !== 6) {
			cantidadDiasLaborables--;
		}

		const festivos = this.countHolidays(festivosArr, fechaInicio, fechaFin);

		//console.log(fechaInicio + " - " + fechaFin + " conteo: " + cantidadDiasLaborables);
		
		if (cantidadDiasLaborables - festivos < 0) return 0
		else
		return cantidadDiasLaborables - festivos;
	}

}

module.exports = ProcedureRepository;
