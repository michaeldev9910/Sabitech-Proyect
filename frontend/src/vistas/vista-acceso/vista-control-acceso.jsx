import { useEffect, useRef, useState } from "react";
import Header from "../../componentes/cabecera/cabecera.jsx";
import Footer from "../../componentes/pie/pie.jsx";
import { registrarAsistencia } from "../../api/api-asistencia.js";
import { ApiError } from "../../api/error-api.js";
import { formatoHora } from "../../utilidades/charlas.js";

function ControlAcceso({
  usuario,
  token,
  onCerrarSesion,
  onVolverAInicio,
}) {
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");
  const [historial, setHistorial] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    window.addEventListener("hashchange", onVolverAInicio);
    return () => window.removeEventListener("hashchange", onVolverAInicio);
  }, [onVolverAInicio]);

  async function validarCodigo(evento) {
    evento.preventDefault();
    const codigoLimpio = codigo.trim();
    if (!codigoLimpio) return;

    setError("");
    setResultado(null);
    setEnviando(true);

    try {
      const asistencia = await registrarAsistencia(token, codigoLimpio);
      setResultado(asistencia);
      setHistorial((anteriores) => [asistencia, ...anteriores]);
      setCodigo("");
    } catch (errorPeticion) {
      // Si es 401, App.jsx ya cierra sesión y avisa automáticamente
      if (errorPeticion instanceof ApiError && errorPeticion.status === 401) return;

      const erroresCampo = Object.values(errorPeticion.errors ?? {}).flat();
      setError(
        erroresCampo.length > 0
          ? erroresCampo.join(" ")
          : errorPeticion.message || "No se pudo validar la entrada.",
      );
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  }
  return (
    <>
      <Header
        usuario={usuario}
        onCerrarSesion={onCerrarSesion}
        seccionActual="control-acceso"
      />

      <main className="VistaControlAcceso">
        <h1>Validar entrada</h1>

        <form onSubmit={validarCodigo}>
          <label htmlFor="codigo">Código de acceso:</label>
          <input
            id="codigo"
            ref={inputRef}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            maxLength={16}
            required
            placeholder="Ej. A1B2C3D4E5"
          />
          <button type="submit" disabled={enviando}>
            {enviando ? "Validando..." : "Validar entrada"}
          </button>
        </form>

        {error && <p role="alert">{error}</p>}

        {resultado && (
          <section role="status" aria-live="polite">
            <h2>Entrada válida</h2>
            <p>
              <strong>Asistente:</strong>{" "}
              {resultado.reserva?.usuario?.nombre}{" "}
              {resultado.reserva?.usuario?.apellidos}
            </p>
            <p>
              <strong>Charla:</strong> {resultado.reserva?.charla?.titulo}
            </p>
            <p>
              <strong>Código:</strong> <code>{resultado.reserva?.codigo}</code>
            </p>
            <p>
              <strong>Hora de registro:</strong>{" "}
              {formatoHora.format(new Date(resultado.registradaEn))}
            </p>
          </section>
        )}

        {historial.length > 0 && (
          <section>
            <h2>Últimas entradas validadas ({historial.length})</h2>
            <ul>
              {historial.map((item) => (
                <li key={item.id}>
                  <code>{item.reserva?.codigo}</code> —{" "}
                  {item.reserva?.usuario?.nombre}{" "}
                  {item.reserva?.usuario?.apellidos} (
                  {item.reserva?.charla?.titulo}) ·{" "}
                  {formatoHora.format(new Date(item.registradaEn))}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}

export default ControlAcceso;