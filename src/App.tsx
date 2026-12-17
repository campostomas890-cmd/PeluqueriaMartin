import "./App.css";
import heroImage from "./assets/hero.png";
import { Header } from "./components/Header";
import { BookingForm } from "./components/BookingForm";
import { peluqueros } from "./assets/data/peluqueria";
import {lazy, Suspense, useEffect, useState} from "react";

const Admin = lazy(() => 
  import("./pages/Admin").then((module) => ({default: module.Admin})),
);

function App() {
  const [ruta, setRuta] = useState(window.location.pathname);

  useEffect(() => {
    const actualizarRuta = () => setRuta(window.location.pathname);
    window.addEventListener("popstate", actualizarRuta);
    return () => window.removeEventListener("popstate", actualizarRuta);
  }, []);

  if (ruta === "/admin"){
    return (
      <Suspense fallback={<main> Cargando...</main>}>
        <Admin />
      </Suspense>
    );
  }

  return (
    <>
      <Header />
      <main>
        <section className="hero-section" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow">Tu estilo, nuestro oficio</p>
            <h1>Cortes con personalidad</h1>
            <p className="hero-text">
              Atención cercana, buenos resultados y turnos simples. Encontrá
              al peluquero que mejor acompañe tu estilo.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#reservar">
                Reservar turno
              </a>
              <a className="secondary-button" href="#peluqueros">
                Conocé al equipo
              </a>
            </div>
          </div>
          <div className="hero-image-wrap">
            <img
              className="hero-image"
              src={heroImage}
              alt="Interior de la peluquería"
            />
            <div className="availability-card">
              <strong>Turnos disponibles</strong>
              <span>Lun a Sáb · 09:00 a 19:00</span>
            </div>
          </div>
        </section>

        <section className="services-section" id="servicios">
          <div>
            <p className="eyebrow">Servicios</p>
            <h2>Un corte pensado para vos</h2>
          </div>
          <article className="service-card">
            <div className="service-number">01</div>
            <div>
              <h3>Corte de cabello</h3>
              <p>
                Asesoramiento, corte y terminaciones según tu estilo y tipo de
                cabello.
              </p>
            </div>
            <span className="service-duration">30 min</span>
          </article>
        </section>

        <section className="team-section" id="peluqueros">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Nuestro equipo</p>
              <h2>Elegí a tu peluquero</h2>
            </div>
          </div>
          <div className="team-grid">
            {peluqueros
              .filter((peluquero) => peluquero.activo)
              .map((peluquero) => (
                <article className="team-card" key={peluquero.id}>
                  <div className="team-avatar">
                    {peluquero.nombre.slice(0, 1)}
                  </div>
                  <div>
                    <p className="team-role">
                      {peluquero.rol === "dueño" ? "Propietario" : "Peluquero"}
                    </p>
                    <h3>{peluquero.nombre}</h3>
                    <p className="team-price">
                      Corte · ${peluquero.precio.toLocaleString("es-AR")}
                    </p>
                  </div>
                  <a href="#reservar" className="text-link">
                    Reservar con {peluquero.nombre} →
                  </a>
                </article>
              ))}
          </div>
        </section>

        <section className="booking-section" id="reservar">
          <BookingForm />
        </section>
      </main>

      <footer className="footer">
        <span>Peluquería Martín</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </>
  );
}

export default App;
