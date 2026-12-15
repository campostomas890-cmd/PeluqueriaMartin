import { configuracionPeluqueria } from "../assets/data/peluqueria";

export function Header() {
  return (
    <header className="header">
      <a className="brand" href="#inicio" aria-label="Ir al inicio">
        <span className="brand-mark">PM</span>
        <span>{configuracionPeluqueria.nombre}</span>
      </a>
      <nav className="nav" aria-label="Navegación principal">
        <a href="#servicios">Servicios</a>
        <a href="#peluqueros">Equipo</a>
        <a className="nav-button" href="#reservar">Reservar turno</a>
      </nav>
    </header>
  );
}
