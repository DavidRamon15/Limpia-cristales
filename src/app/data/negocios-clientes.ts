/**
 * ─────────────────────────────────────────────────────────────────
 *  NEGOCIOS CLIENTES · Mapa de la página principal
 * ─────────────────────────────────────────────────────────────────
 *  Este es el ÚNICO archivo que hay que tocar para cambiar los
 *  negocios que aparecen en el mapa.
 *
 *  Cómo añadir un negocio:
 *   1. Copia uno de los bloques { ... } de la lista NEGOCIOS_CLIENTES.
 *   2. Cambia sus datos. El "id" debe ser único (sin espacios).
 *   3. Coordenadas: en Google Maps, clic derecho sobre el sitio →
 *      aparecen dos números, p. ej. 36.8381, -2.4597.
 *      El primero es "lat" y el segundo "lng".
 *   4. Fotos: guárdalas en src/assets/imagenes/ y pon aquí su ruta
 *      empezando por "assets/imagenes/...". La primera es la principal.
 *
 *  Para quitar un negocio, borra su bloque. El orden de la lista es
 *  el orden en que aparecen en el carrusel.
 *
 *  ⚠ Los negocios de abajo son DE EJEMPLO (nombres inventados).
 * ─────────────────────────────────────────────────────────────────
 */

export type TipoNegocio = 'Local' | 'Oficina' | 'Hostelería' | 'Comunidad' | 'Hogar';

export interface FotoNegocio {
  /** Ruta de la imagen, p. ej. 'assets/imagenes/local2.jpg' */
  src: string;
  /** Texto alternativo (accesibilidad y SEO) */
  alt: string;
}

export interface NegocioCliente {
  id: string;
  nombre: string;
  tipo: TipoNegocio;
  /** Dirección o zona que se muestra en la ficha */
  direccion: string;
  lat: number;
  lng: number;
  /** Servicio que se le presta, p. ej. 'Escaparate · cada 15 días' */
  servicio: string;
  /** Texto corto (1–2 frases) */
  descripcion: string;
  fotos: FotoNegocio[];
}

/** Ajustes generales del mapa */
export const CONFIG_MAPA = {
  /** Centro inicial del mapa (Almería capital) */
  centro: { lat: 36.8369, lng: -2.4597 },
  /** Zoom inicial (más alto = más cerca) */
  zoomInicial: 14,
  /** Zoom al que se acerca el mapa al seleccionar un negocio */
  zoomNegocio: 16,
};

export const NEGOCIOS_CLIENTES: NegocioCliente[] = [
  {
    id: 'cafeteria-del-paseo',
    nombre: 'Cafetería del Paseo',
    tipo: 'Hostelería',
    direccion: 'Paseo de Almería',
    lat: 36.8395,
    lng: -2.4629,
    servicio: 'Escaparate y cristalera interior · cada 15 días',
    descripcion: 'Mantenemos su terraza acristalada impecable antes de la apertura, sin interrumpir el servicio.',
    fotos: [
      { src: 'assets/imagenes/local2.jpg', alt: 'Cristalera de cafetería tras la limpieza' },
      { src: 'assets/imagenes/20250122_084508.jpg', alt: 'Limpieza de escaparate' },
      { src: 'assets/imagenes/local.jpg', alt: 'Interior acristalado del local' },
      { src: 'assets/imagenes/terraza.jpg', alt: 'Terraza acristalada' },
    ],
  },
  {
    id: 'optica-centro',
    nombre: 'Óptica Centro',
    tipo: 'Local',
    direccion: 'Calle Real, Centro',
    lat: 36.8378,
    lng: -2.4652,
    servicio: 'Escaparate y rótulo · semanal',
    descripcion: 'Un escaparate siempre brillante para que sus monturas luzcan desde la calle.',
    fotos: [
      { src: 'assets/imagenes/20250122_084508.jpg', alt: 'Escaparate limpio de óptica' },
      { src: 'assets/imagenes/local1.jpg', alt: 'Fachada del local' },
      { src: 'assets/imagenes/20250113_113507.jpg', alt: 'Detalle de cristal sin marcas' },
    ],
  },
  {
    id: 'gestoria-alcazaba',
    nombre: 'Gestoría Alcazaba',
    tipo: 'Oficina',
    direccion: 'Av. Federico García Lorca',
    lat: 36.8352,
    lng: -2.4569,
    servicio: 'Ventanales y mamparas · mensual',
    descripcion: 'Oficinas más luminosas. Trabajamos a primera hora para no molestar al equipo.',
    fotos: [
      { src: 'assets/imagenes/terraza.jpg', alt: 'Ventanales de oficina' },
      { src: 'assets/imagenes/terraza2.jpg', alt: 'Cristales exteriores de oficina' },
      { src: 'assets/imagenes/20250129_085758.jpg', alt: 'Limpieza de mampara' },
    ],
  },
  {
    id: 'boutique-zapillo',
    nombre: 'Boutique Zapillo',
    tipo: 'Local',
    direccion: 'Barrio del Zapillo',
    lat: 36.8302,
    lng: -2.4479,
    servicio: 'Escaparate · cada 15 días',
    descripcion: 'Su escaparate es su mejor carta de presentación, y así lo cuidamos.',
    fotos: [
      { src: 'assets/imagenes/local.jpg', alt: 'Escaparate de boutique' },
      { src: 'assets/imagenes/local2.jpg', alt: 'Cristalera del local' },
    ],
  },
  {
    id: 'residencial-mar',
    nombre: 'Residencial Mar',
    tipo: 'Comunidad',
    direccion: 'Paseo Marítimo',
    lat: 36.8268,
    lng: -2.4405,
    servicio: 'Portal, zonas comunes y barandillas · mensual',
    descripcion: 'Cristales de portal y barandillas de vidrio frente al mar, sin rastro de salitre.',
    fotos: [
      { src: 'assets/imagenes/terraza4.jpg', alt: 'Barandilla de cristal con vistas al mar' },
      { src: 'assets/imagenes/terraza5.jpg', alt: 'Terraza de comunidad' },
      { src: 'assets/imagenes/terraza6.jpg', alt: 'Limpieza de cristales en altura' },
    ],
  },
  {
    id: 'clinica-rambla',
    nombre: 'Clínica Rambla',
    tipo: 'Oficina',
    direccion: 'Rambla de Almería',
    lat: 36.8417,
    lng: -2.4589,
    servicio: 'Cristales exteriores e interiores · quincenal',
    descripcion: 'Higiene y luz natural en cada consulta, con productos adecuados para entornos sanitarios.',
    fotos: [
      { src: 'assets/imagenes/hogar3.jpg', alt: 'Ventanas luminosas de clínica' },
      { src: 'assets/imagenes/hogar2.jpg', alt: 'Cristales interiores' },
    ],
  },
  {
    id: 'panaderia-el-puerto',
    nombre: 'Panadería El Puerto',
    tipo: 'Local',
    direccion: 'Parque Nicolás Salmerón',
    lat: 36.8341,
    lng: -2.4683,
    servicio: 'Escaparate y vitrinas · semanal',
    descripcion: 'Vitrinas sin huellas para que el producto sea el protagonista.',
    fotos: [
      { src: 'assets/imagenes/local1.jpg', alt: 'Escaparate de panadería' },
      { src: 'assets/imagenes/20250205_143352.jpg', alt: 'Vitrina limpia' },
    ],
  },
  {
    id: 'hotel-costa',
    nombre: 'Hotel Costa',
    tipo: 'Hostelería',
    direccion: 'Avenida Cabo de Gata',
    lat: 36.8319,
    lng: -2.4431,
    servicio: 'Fachada acristalada y recepción · mensual',
    descripcion: 'La primera impresión de sus huéspedes empieza por una recepción luminosa.',
    fotos: [
      { src: 'assets/imagenes/terraza5.jpg', alt: 'Fachada acristalada del hotel' },
      { src: 'assets/imagenes/terraza4.jpg', alt: 'Vistas desde la terraza' },
      { src: 'assets/imagenes/hogar.jpg', alt: 'Ventanales de habitación' },
    ],
  },
];
