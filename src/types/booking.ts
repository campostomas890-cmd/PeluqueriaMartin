export type Reserva = {
  id: string;
  nombreCliente: string;
  telefono: string;
  peluqueroId: string;
  fecha: string;
  hora: string;
  estado: "confirmada" | "cancelada";
};
