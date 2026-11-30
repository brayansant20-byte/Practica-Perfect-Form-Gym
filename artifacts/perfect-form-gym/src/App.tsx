import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useSubmitContact } from "@workspace/api-client-react";
import {
  ArrowDownRight,
  ArrowRight,
  Clock3,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { Route, Switch, useLocation, Router as WouterRouter } from "wouter";

const queryClient = new QueryClient();

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const contactMutation = useSubmitContact();
  const mapsUrl =
    "https://www.google.com/maps/place/Perfect+form+gym/@20.6134055,-103.3381337,17z/data=!3m1!4b1!4m6!3m5!1s0x8428b3007952cadd:0x953781fb54df3afb!8m2!3d20.6134055!4d-103.3355534";
  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId) return;
    requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (!target) return;
      window.scrollTo({
        top: Math.max(
          0,
          window.scrollY + target.getBoundingClientRect().top - 84,
        ),
        behavior: "instant",
      });
    });
  }, []);
  const navLinks = [
    ["Inicio", "#inicio"],
    ["Servicios", "#servicios"],
    ["Horarios", "#horarios"],
    ["Métodos de pago", "#pagos"],
    ["Ubicación", "#ubicacion"],
    ["Contacto", "#contacto"],
  ];
  const validate = () => {
    const next: Record<string, string> = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    const digits = form.phone.replace(/[^\d]/g, "");
    const validPhone =
      /^\+?[\d\s-]+$/.test(form.phone.trim()) &&
      (digits.length === 10 ||
        (form.phone.trim().startsWith("+52") && digits.length === 12));
    if (!name) next.name = "Escribe tu nombre completo.";
    else if (name.length < 3)
      next.name = "Tu nombre debe tener al menos 3 caracteres.";
    if (!email) next.email = "Escribe tu correo electrónico.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      next.email = "Revisa el formato de tu correo.";
    if (!form.phone.trim()) next.phone = "Escribe tu teléfono.";
    else if (!validPhone)
      next.phone = "Usa 10 dígitos o el prefijo +52 seguido de 10 dígitos.";
    if (!message) next.message = "Cuéntanos cómo podemos ayudarte.";
    else if (message.length < 10)
      next.message = "El mensaje debe tener al menos 10 caracteres.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (contactMutation.isPending || !validate()) return;
    setFeedback(null);
    contactMutation.mutate(
      {
        data: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        },
      },
      {
        onSuccess: (receipt) => {
          const notification =
            receipt.emailStatus === "sent"
              ? " También se envió una notificación por correo."
              : receipt.emailStatus === "not_configured"
                ? " La notificación por correo aún no está habilitada."
                : " No se pudo enviar la notificación por correo.";
          setForm({ name: "", email: "", phone: "", message: "" });
          setErrors({});
          setFeedback({
            type: "success",
            text: `Tu mensaje quedó guardado correctamente.${notification}`,
          });
        },
        onError: () =>
          setFeedback({
            type: "error",
            text: "No pudimos guardar tu mensaje. Inténtalo de nuevo en unos momentos.",
          }),
      },
    );
  };
  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: "" }));
  };
  return (
    <div className="site">
      <header className="topbar">
        <a
          href="#inicio"
          className="brand"
          data-testid="link-brand-home"
          aria-label="Perfect Form Gym, inicio"
        >
          <span className="brand-mark" />
          <span>
            PERFECT FORM<small>GYM · TLAQUEPAQUE</small>
          </span>
        </a>
        <button
          type="button"
          className="menu-toggle"
          data-testid="button-mobile-menu"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <nav
          className={`nav-links ${menuOpen ? "is-open" : ""}`}
          aria-label="Navegación principal"
        >
          {navLinks.map(([label, href]) => (
            <a
              key={href}
              href={href}
              data-testid={`link-nav-${href.slice(1)}`}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
          <a
            className="nav-cta"
            href="#contacto"
            data-testid="link-nav-contact"
            onClick={() => setMenuOpen(false)}
          >
            Contáctanos <ArrowRight size={14} />
          </a>
        </nav>
      </header>
      <main>
        <section className="hero" id="inicio" data-testid="section-hero">
          <div className="hero-copy">
            <div className="eyebrow">San Pedro Tlaquepaque · Jalisco</div>
            <h1>
              PERFECT <span>FORM</span> GYM
            </h1>
            <h2>
              SUPERA TUS LÍMITES.
              <br />
              CONSTRUYE TU MEJOR VERSIÓN.
            </h2>
            <p>
              Tu próximo paso empieza aquí. Ven a conocernos y encuentra un
              espacio para entrenar con intención, constancia y enfoque.
            </p>
            <div className="hero-actions">
              <a
                className="button"
                href="#contacto"
                data-testid="link-hero-contact"
              >
                Contáctanos <ArrowRight size={16} />
              </a>
              <a
                className="button-outline"
                href="#ubicacion"
                data-testid="link-hero-directions"
              >
                Cómo llegar <MapPin size={15} />
              </a>
            </div>
          </div>
          <div className="hero-index" aria-hidden="true">
            PF / 01 — 2026
          </div>
          <span className="hero-caption" data-testid="text-hero-image-note">
            Imagen ilustrativa
          </span>
        </section>
        <div className="ticker" aria-label="Entrena con constancia">
          <div className="ticker-track">
            <span>ENFOQUE</span>
            <span>CONSTANCIA</span>
            <span>PROGRESO</span>
            <span>ENFOQUE</span>
          </div>
        </div>
        <section
          className="section section-light"
          id="servicios"
          data-testid="section-services"
        >
          <div className="section-head">
            <div>
              <div className="section-kicker">Lo esencial, bien hecho</div>
              <h2>
                UN ESPACIO
                <br />
                PARA AVANZAR.
              </h2>
            </div>
            <p>
              Conoce de primera mano nuestro espacio y resuelve tus dudas con el
              equipo de Perfect Form Gym. Estamos aquí para orientarte.
            </p>
          </div>
          <div className="service-layout">
            <div className="service-stamp">
              <em>PERFECT FORM / SERVICIO</em>
              <strong>LO IMPORTANTE ES EMPEZAR.</strong>
              <em>HECHO PARA TU RITMO.</em>
            </div>
            <div>
              <div className="service-detail">
                <div className="section-kicker">Servicio verificado</div>
                <h3>Sanitario</h3>
                <p>
                  Contamos con sanitario para uso de quienes visitan y entrenan
                  en el gimnasio.
                </p>
              </div>
              <div className="service-line">
                <span>Información clara</span>
                <span>01 — Servicio</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="section schedule"
          id="horarios"
          data-testid="section-hours"
        >
          <div className="schedule-grid">
            <div>
              <div className="section-kicker">Tu semana, a tu manera</div>
              <h2>
                ENCUENTRA TU
                <br />
                MOMENTO PARA ENTRENAR.
              </h2>
              <div className="hours-table" data-testid="list-hours">
                <div className="hours-row" data-testid="hours-sunday">
                  <strong>Domingo</strong>
                  <span>9:00 a.m.–1:00 p.m.</span>
                </div>
                <div className="hours-row" data-testid="hours-weekdays">
                  <strong>Lunes–viernes</strong>
                  <span>6:00 a.m.–10:00 p.m.</span>
                </div>
                <div className="hours-row" data-testid="hours-saturday">
                  <strong>Sábado</strong>
                  <span>7:00 a.m.–2:00 p.m.</span>
                </div>
              </div>
              <p className="hours-note" data-testid="text-hours-note">
                Los horarios pueden cambiar. Te recomendamos confirmar antes de
                tu visita.
              </p>
            </div>
            <aside className="hours-side">
              <Clock3 size={22} color="#ff5a1f" />
              <p>
                Encuentra el momento que funciona para ti. Estamos en San Pedro
                Tlaquepaque.
              </p>
              <b>
                ABIERTO
                <br />
                PARA TI.
              </b>
            </aside>
          </div>
        </section>
        <section className="payments" id="pagos" data-testid="section-payments">
          <div className="payments-row">
            <div>
              <div className="section-kicker">Opciones disponibles</div>
              <h2>FORMAS DE PAGO</h2>
              <p>Medios de pago aceptados en Perfect Form Gym.</p>
            </div>
            <div className="pay-list" data-testid="list-payment-methods">
              {[
                "Cheques",
                "Pagos móviles vía NFC",
                "Tarjetas de crédito",
                "Tarjetas de débito",
              ].map((method, index) => (
                <span
                  className="pay-chip"
                  data-testid={`payment-method-${index + 1}`}
                  key={method}
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </section>
        <section
          className="section location"
          id="ubicacion"
          data-testid="section-location"
        >
          <div className="location-layout">
            <div className="location-copy">
              <div className="section-kicker">A la vuelta de tu rutina</div>
              <h2>
                ENCUÉNTRANOS
                <br />
                EN TLAQUEPAQUE.
              </h2>
              <p
                className="location-address"
                data-testid="text-business-address"
              >
                C. Rivera 4644, Rivera,
                <br />
                45590 San Pedro Tlaquepaque,
                <br />
                Jalisco, México
              </p>
              <a
                href="tel:3330236146"
                className="contact-call"
                data-testid="link-business-phone"
              >
                <Phone size={17} />
                33 3023 6146
              </a>
              <div className="location-meta">
                <strong>Plus Code</strong>
                <span data-testid="text-plus-code">
                  JM77+9Q, San Pedro Tlaquepaque, Jalisco
                </span>
              </div>
              <a
                className="button"
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="link-location-directions"
              >
                Abrir indicaciones <ArrowDownRight size={16} />
              </a>
            </div>
            <iframe
              className="map-frame"
              title="Mapa de ubicación de Perfect Form Gym"
              data-testid="iframe-location-map"
              src="https://maps.google.com/maps?q=20.6134055%2C-103.3355534&z=17&output=embed"
              loading="eager"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
        <section
          className="section contact"
          id="contacto"
          data-testid="section-contact"
        >
          <div className="contact-grid">
            <div className="contact-intro">
              <div className="section-kicker">El siguiente paso es tuyo</div>
              <h2>
                ¿LISTO PARA DAR
                <br />
                EL SIGUIENTE PASO?
              </h2>
              <p>Contáctanos. Estamos listos para atenderte.</p>
              <a
                href="tel:3330236146"
                className="contact-call"
                data-testid="link-contact-phone"
              >
                <Phone size={17} />
                33 3023 6146
              </a>
            </div>
            <form
              className="contact-form"
              onSubmit={handleSubmit}
              noValidate
              data-testid="form-contact"
            >
              <div className="field">
                <label htmlFor="contact-name">Nombre completo</label>
                <input
                  id="contact-name"
                  data-testid="input-contact-name"
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Tu nombre"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby="error-name"
                />
                <span
                  className="field-error"
                  id="error-name"
                  data-testid="error-contact-name"
                >
                  {errors.name}
                </span>
              </div>
              <div className="field">
                <label htmlFor="contact-email">Correo electrónico</label>
                <input
                  id="contact-email"
                  data-testid="input-contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="nombre@correo.com"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby="error-email"
                />
                <span
                  className="field-error"
                  id="error-email"
                  data-testid="error-contact-email"
                >
                  {errors.email}
                </span>
              </div>
              <div className="field field-full">
                <label htmlFor="contact-phone">Teléfono mexicano</label>
                <input
                  id="contact-phone"
                  data-testid="input-contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={25}
                  placeholder="10 dígitos o +52 33 1234 5678"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="error-phone"
                />
                <span
                  className="field-error"
                  id="error-phone"
                  data-testid="error-contact-phone"
                >
                  {errors.phone}
                </span>
              </div>
              <div className="field field-full">
                <label htmlFor="contact-message">Mensaje</label>
                <textarea
                  id="contact-message"
                  data-testid="input-contact-message"
                  name="message"
                  maxLength={2000}
                  placeholder="Cuéntanos cómo podemos ayudarte"
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby="error-message"
                />
                <span
                  className="field-error"
                  id="error-message"
                  data-testid="error-contact-message"
                >
                  {errors.message}
                </span>
              </div>
              <button
                type="submit"
                className="button form-submit"
                data-testid="button-submit-contact"
                disabled={contactMutation.isPending}
              >
                {contactMutation.isPending
                  ? "Guardando mensaje…"
                  : "Enviar mensaje"}{" "}
                {!contactMutation.isPending && <ArrowRight size={15} />}
              </button>
              {contactMutation.isPending && (
                <div
                  className="form-status"
                  role="status"
                  aria-live="polite"
                  data-testid="status-contact-submitting"
                >
                  Guardando tu mensaje de forma segura…
                </div>
              )}
              {feedback && (
                <div
                  className={`form-status ${feedback.type}`}
                  role={feedback.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                  data-testid={`status-contact-${feedback.type}`}
                >
                  {feedback.text}
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
      <footer className="footer" data-testid="section-footer">
        <div className="footer-top">
          <div>
            <div className="footer-brand">
              PERFECT <span>FORM</span> GYM
            </div>
            <div className="footer-tag">
              FUERZA EN TU RITMO. DISCIPLINA TODOS LOS DÍAS.
            </div>
            <div className="footer-details">
              <span>
                C. Rivera 4644, Rivera, 45590 San Pedro Tlaquepaque, Jalisco,
                México
              </span>
              <a href="tel:3330236146" data-testid="link-footer-phone">
                33 3023 6146
              </a>
            </div>
          </div>
          <div className="footer-links">
            {navLinks.map(([label, href]) => (
              <a
                key={href}
                href={href}
                data-testid={`link-footer-${href.slice(1)}`}
              >
                {label}
              </a>
            ))}
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              data-testid="link-footer-maps"
            >
              Google Maps
            </a>
          </div>
        </div>
        <div className="academic" data-testid="academic-fields">
          <label>
            Alumno
            <input
              data-testid="input-academic-student"
              placeholder="Brayan Ernesto de los Santos Gonzalez"
            />
          </label>
          <label>
            Materia
            <input
              data-testid="input-academic-course"
              placeholder="Desarrollo de Aplicaciones Web en la Nube y Móviles"
            />
          </label>
          <label>
            Profesor
            <input
              data-testid="input-academic-teacher"
              placeholder="Zeus Emanuel Gutierrez Cobian"
            />
          </label>
          <label>
            Periodo escolar
            <input data-testid="input-academic-term" placeholder="2027B" />
          </label>
          <div className="logo-slot" data-testid="slot-institutional-logo">
            {/* ESPACIO PARA */}
            <br />
            {/* LOGOTIPO INSTITUCIONAL */}
          </div>
        </div>
        <div className="copyright">
          <span data-testid="text-copyright">
            © 2026 Perfect Form Gym. Todos los derechos reservados.
          </span>
          <span>San Pedro Tlaquepaque, Jalisco</span>
        </div>
      </footer>
    </div>
  );
}

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
