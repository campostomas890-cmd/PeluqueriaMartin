import { useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { peluqueros } from "../assets/data/peluqueria";
import type { Reserva } from "../types/booking";

function peluqueroNombre(id: string) {
  return peluqueros.find((peluquero) => peluquero.id === id)?.nombre ?? id;
}

export function Admin() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargandoUsuario, setCargandoUsuario] = useState(true);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mensaje, setMensaje] = useState("");

  async function cargarReservas() {
    const consulta = await getDocs(collection(db, "reservas"));
    const cargadas = consulta.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    })) as Reserva[];

    cargadas.sort((primera, segunda) =>
      `${primera.fecha} ${primera.hora}`.localeCompare(
        `${segunda.fecha} ${segunda.hora}`,
      ),
    );
    setReservas(cargadas);
  }

  useEffect(() => {
    return onAuthStateChanged(auth, async (usuarioActual) => {
      setUsuario(usuarioActual);
      setCargandoUsuario(false);

      if (!usuarioActual) {
        setReservas([]);
        return;
      }

      try {
        await cargarReservas();
      } catch (error) {
        console.error("No se pudieron cargar las reservas:", error);
        setMensaje("No se pudieron cargar las reservas.");
      }
    });
  }, []);

  async function iniciarSesion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensaje("");

    try {
      await signInWithEmailAndPassword(auth, correo, clave);
      setCorreo("");
      setClave("");
    } catch (error) {
      console.error("No se pudo iniciar sesión:", error);
      setMensaje("Correo o contraseña incorrectos.");
    }
  }

  async function cambiarEstado(reserva: Reserva, estado: "confirmada" | "cancelada") {
    try {
      await updateDoc(doc(db, "reservas", reserva.id), { estado });
      setReservas((actuales) =>
        actuales.map((actual) =>
          actual.id === reserva.id ? { ...actual, estado } : actual,
        ),
      );
    } catch (error) {
      console.error("No se pudo actualizar la reserva:", error);
      setMensaje("No se pudo actualizar el turno.");
    }
  }

  async function cerrarSesion() {
    await signOut(auth);
  }

  if (cargandoUsuario) {
    return <main className="admin-page">Cargando...</main>;
  }

  if (!usuario) {
    return (
      <main className="admin-page">
        <a className="admin-back" href="/">
          ← Volver al sitio
        </a>
        <form className="admin-login" onSubmit={iniciarSesion}>
          <p className="eyebrow">Acceso privado</p>
          <h1>Panel de turnos</h1>
          <label>
            Correo
            <input
              type="email"
              value={correo}
              onChange={(event) => setCorreo(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={clave}
              onChange={(event) => setClave(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {mensaje && <p className="admin-message">{mensaje}</p>}
          <button className="primary-button" type="submit">
            Iniciar sesión
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-toolbar">
        <div>
          <p className="eyebrow">Panel privado</p>
          <h1>Reservas</h1>
        </div>
        <button className="secondary-admin-button" type="button" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>

      {mensaje && <p className="admin-message">{mensaje}</p>}

      {reservas.length === 0 ? (
        <p className="admin-empty">No hay turnos registrados.</p>
      ) : (
        <div className="admin-reservas">
          {reservas.map((reserva) => (
            <article className="admin-reserva" key={reserva.id}>
              <div>
                <span className={`admin-status ${reserva.estado}`}>
                  {reserva.estado}
                </span>
                <h2>{reserva.nombreCliente}</h2>
                <p>{reserva.telefono}</p>
              </div>
              <div className="admin-reserva-details">
                <strong>{reserva.fecha} · {reserva.hora}</strong>
                <span>Con {peluqueroNombre(reserva.peluqueroId)}</span>
              </div>
              {reserva.estado === "confirmada" && (
                <button
                  className="cancel-admin-button"
                  type="button"
                  onClick={() => cambiarEstado(reserva, "cancelada")}
                >
                  Cancelar turno
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}