const {
	FormateData,
    FormateDate
} = require("../utils");
var soap = require('soap');
const url = 'https://valero.editrade.cl/Valero/DataServices?wsdl';
var parseString = require('xml2js').parseStringPromise;
const { APIError, BadRequestError } = require("../utils/error/app-errors");
const ProcedureRepository = require("../database/repository/procedure.repository");

class ProcedureService {
    constructor() {
		this.repository = new ProcedureRepository();
	}
   
    async getProcedures({client_id}){
        try{
            console.log("holi")
            const today = new Date();
            const oneMonthAgo = new Date(today);
            oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
            const formattedToday = FormateDate(today);
            const formattedOneMonthAgo = FormateDate(oneMonthAgo);
            console.log(formattedToday, formattedOneMonthAgo);
            const args = {username: 'ws.cassinelli', password: "valero2023*"};
            var client = await soap.createClientAsync(url);
            var result = await client.getTokenAsync(args);
            const token = result[0].return;
            console.log(token);
            const args2 = {token: token, rucCliente: client_id, fechaDesde: formattedOneMonthAgo, fechaHasta: formattedToday, opciones: '{tipo-periodo:FECHA_CREACION}'};
            console.log(args2);
            var result = await client.obtenerInformacionTramiteAsync(args2);
            //var result = await client.obtenerTramitesActivosAsync(args2);            
            const data = await parseString(result[0].return);
            //console.log(data.ecuasigad.tramite);
            return data.ecuasigad.tramite;
            
        }catch(err){
            return {data: null}
            throw new APIError(e);
        }
    }

    async getProceduresDb(){
        try {
            let procedures = await this.repository.getAllProcedures();
            return {data: procedures}
        }
        catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    async getProceduresByClientDb(client_id){
        try {
            let procedures = await this.repository.getAllProceduresByClientId(client_id);
            return {data: procedures}
        }
        catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    async getProceduresCountByYear(year, external_id){
    
        try {
            let proceduresByYear = await this.repository.getProceduresByYear(year, external_id);
            return {proceduresByYear}
        }
        catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    async getProcedureStatsCards(external_id){
        try {
            let result = await this.repository.getProceduresStatsCard(external_id);
            return result;
        } catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    //Nuevo Metodo: Requerimiento 2
    async getProceduresByCategory(external_id, category){
        try {
            let result = await this.repository.getProceduresByCategory(external_id, category);
            return result;
        } catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    // Requerimiento 1
    async getCustomsForClient(client_id){
        try {
            let result = await this.repository.getCustomsForClient(client_id);
            return result;
        } catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    async getProcedureRefredumStats(external_id){
        try {
            let result = await this.repository.getRefredumStats(external_id);
            return result;
        } catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }

    async getStatsGraphData(initial_date, final_date, external_id){
        try {
            let result = await this.repository.getStatsGraphData(initial_date, final_date, external_id);
            return result;
        } catch(err){
            console.error(err);
            return {data: null}
            throw new APIError(e)
        }
    }
}

module.exports = ProcedureService