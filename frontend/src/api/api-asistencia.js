import {Asistencia} from "../modelos/asistencia.js";
import {pedir} from "./cliente.js";

export async function registrarAsistencia(token, codigo) {
    const asistencia =await pedir ('/asistencias', {
        method: 'POST',
        token,
        body: JSON.stringify({codigo}),

    });
    return  Asistencia.fromJSON(asistencia);
}