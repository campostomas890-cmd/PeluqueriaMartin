import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import {
  configuracionPeluqueria,
  peluqueros,
  servicios,
} from "../assets/data/peluqueria";
import { db } from "../lib/firebase";
import type { Reserva } from "../types/booking";

function fechaHoy() {
  const hoy = new Date();
  const offset = hoy.getTimezoneOffset();
  return new Date(hoy.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function crearHorarios() {
  const [horaApertura, minutoApertura] =
    configuracionPeluqueria.horarioApertura.split(":").map(Number);
  const [horaCierre, minutoCierre] =
    configuracionPeluqueria.horarioCierre.split(":").map(Number);
  const inicio = horaApertura * 60 + minutoApertura;
  const fin = horaCierre * 60 + minutoCierre;
  const horarios: string[] = [];

  for (
    let minutos = inicio;
    minutos < fin;
    minutos += configuracionPeluqueria.intervaloMinutos
  ) {
    horarios.push(
      `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(
        minutos % 60,
      ).padStart(2, "0")}`,
    );
  }

  return horarios;
}

export function BookingForm() {
  const [fecha, setFecha] = useState(fechaHoy());
  const [peluqueroId, setPeluqueroId] = useState(peluqueros[0]?.id ?? "");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [hora, setHora] = useState("");
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const horarios = useMemo(() => crearHorarios(), []);

  useEffect(() => {
    let activo = true;

    async function cargarReservas() {
      try {
        const consulta = await getDocs(collection(db, "reservas"));
        if (!activo) {
          return;
        }

        const cargadas = consulta.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        })) as Reserva[];

        setReservas(cargadas);
      } catch (error) {
        console.error("No se pudieron cargar las reservas:", error);
        if (activo) {
          setMensaje(
            "No se pudo conectar con Firebase. Revisá las reglas de Firestore.",
          );
        }
      }
    }

    void cargarReservas();

    return () => {
      activo = false;
    };
  }, []);

  const horariosOcupados = useMemo(() => {
    return new Set(
      reservas
        .filter(
          (reserva) =>
            reserva.fecha === fecha &&
            reserva.estado === "confirmada" &&
            reserva.peluqueroId === peluqueroId,
        )
        .map((reserva) => reserva.hora),
    );
  }, [fecha, peluqueroId, reservas]);

  const peluquero = peluqueros.find((item) => item.id === peluqueroId);
  const servicio = servicios[0];

  async function guardarReserva(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensaje("");

    if (!nombre.trim() || !telefono.trim() || !hora) {
      setMensaje("Completá tus datos y elegí un horario.");
      return;
    }

    if (horariosOcupados.has(hora)) {
      setMensaje("Ese horario ya fue reservado. Elegí otro.");
      return;
    }

    setGuardando(true);

    try {
      const documento = await addDoc(collection(db, "reservas"), {
        nombreCliente: nombre.trim(),
        telefono: telefono.trim(),
        peluqueroId,
        fecha,
        hora,
        estado: "confirmada",
        createdAt: serverTimestamp(),
      });

      const reserva: Reserva = {
        id: documento.id,
        nombreCliente: nombre.trim(),
        telefono: telefono.trim(),
        peluqueroId,
        fecha,
        hora,
        estado: "confirmada",
      };

      setReservas((actuales) => [...actuales, reserva]);
      setNombre("");
      setTelefono("");
      setHora("");
      setMensaje(
        `Turno confirmado para el ${fecha} a las ${hora} con ${peluquero?.nombre}.`,
      );
    } catch (error) {
      console.error("No se pudo guardar la reserva:", error);
      setMensaje(
        "No se pudo confirmar el turno. Revisá la conexión e intentá nuevamente.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="booking-layout">
      <div className="booking-summary">
        <p className="eyebrow">Reservá online</p>
        <h2>Elegí cuándo y con quién querés venir</h2>
        <p>
          Tenemos {configuracionPeluqueria.sillasDisponibles} sillas y{" "}
          {configuracionPeluqueria.peluquerosTrabajando} peluqueros trabajando.
        </p>

        {peluquero && (
          <div className="selected-professional">
            <span className="professional-avatar" aria-hidden="true">
              {peluquero.nombre.slice(0, 1)}
            </span>
            <div>
              <strong>{peluquero.nombre}</strong>
              <span>
                {servicio.nombre} · ${peluquero.precio.toLocaleString("es-AR")}
              </span>
            </div>
          </div>
        )}
      </div>

      <form className="booking-form" onSubmit={guardarReserva}>
        <div className="form-grid">
          <label>
            Nombre
            <input
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              placeholder="Tu nombre"
              autoComplete="name"
            />
          </label>
          <label>
            Teléfono
            <input
              value={telefono}
              onChange={(event) => setTelefono(event.target.value)}
              placeholder="Ej: 11 1234-5678"
              autoComplete="tel"
            />
          </label>
          <label>
            Fecha
            <input
              type="date"
              value={fecha}
              min={fechaHoy()}
              onChange={(event) => {
                setFecha(event.target.value);
                setHora("");
              }}
            />
          </label>
          <label>
            Peluquero
            <select
              value={peluqueroId}
              onChange={(event) => {
                setPeluqueroId(event.target.value);
                setHora("");
              }}
            >
              {peluqueros
                .filter((item) => item.activo)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre} · ${item.precio.toLocaleString("es-AR")}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <fieldset className="time-picker">
          <legend>Horario</legend>
          <div className="time-grid">
            {horarios.map((item) => {
              const ocupado = horariosOcupados.has(item);
              return (
                <button
                  type="button"
                  key={item}
                  className={hora === item ? "time-selected" : ""}
                  disabled={ocupado}
                  onClick={() => setHora(item)}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </fieldset>

        {mensaje && (
          <p className="booking-message" role="status">
            {mensaje}
          </p>
        )}

        <button
          className="primary-button booking-submit"
          type="submit"
          disabled={guardando}
        >
          {guardando ? "Confirmando..." : "Confirmar turno"}
        </button>
      </form>
    </div>
  );
}
