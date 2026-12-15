export type Servicio = {
  id: string;
  nombre: string;
  duracionMinutos: number;
};

export type Peluquero = {
  id: string;
  nombre: string;
  rol: "dueño" | "empleado";
  precio: number;
  activo: boolean;
};

export const peluqueros: Peluquero[] = [
  {
    id: "martin",
    nombre: "Martín",
    rol: "dueño",
    precio: 12000,
    activo: true,
  },
  {
    id: "peluquero-2",
    nombre: "Peluquero 2",
    rol: "empleado",
    precio: 10000,
    activo: true,
  },
  {
    id: "peluquero-3",
    nombre: "Peluquero 3",
    rol: "empleado",
    precio: 10000,
    activo: true,
  },
];

export const servicios: Servicio[] = [
  {
    id: "corte",
    nombre: "Corte",
    duracionMinutos: 30,
  },
];

export const configuracionPeluqueria = {
  nombre: "Peluquería Martín",
  sillasDisponibles: 5,
  peluquerosTrabajando: 3,
  horarioApertura: "09:00",
  horarioCierre: "19:00",
  intervaloMinutos: 30,
};