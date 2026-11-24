import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarClock,
  CarTaxiFront,
  Dog,
  GraduationCap,
  Hand,
  Handshake,
  Mail,
  MapPin,
  Menu,
  PawPrint,
  Phone,
  Users,
  Wrench,
  X,
} from "lucide-react";

// Iconos de Lucide (licencia ISC). Un solo sitio para elegirlos
// y para darles siempre el mismo grosor de trazo.
const iconos = {
  taxi: CarTaxiFront,
  reserva: CalendarClock,
  vecinosCoche: Handshake,
  adaptado: Accessibility,
  asistencia: Dog,
  mascotas: PawPrint,
  vecinos: Users,
  taxista: CarTaxiFront,
  entidades: Building2,
  correo: Mail,
  telefono: Phone,
  hola: Hand,
  experiencia: Briefcase,
  habilidades: Wrench,
  formacion: GraduationCap,
  lugar: MapPin,
  flecha: ArrowRight,
  flechaAtras: ArrowLeft,
  externo: ArrowUpRight,
  menu: Menu,
  cerrar: X,
};

export default function Icono({ nombre, tamano = 24, grosor = 1.9, className = "" }) {
  const Componente = iconos[nombre];
  if (!Componente) return null;
  return <Componente size={tamano} strokeWidth={grosor} className={className} aria-hidden="true" focusable="false" />;
}
