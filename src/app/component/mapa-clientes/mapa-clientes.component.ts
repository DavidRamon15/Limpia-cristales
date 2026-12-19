import {
  AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { CONFIG_MAPA, NEGOCIOS_CLIENTES, NegocioCliente } from '../../data/negocios-clientes';

/**
 * Sección "Nuestros clientes": mapa claro (Leaflet + OpenStreetMap)
 * con los negocios definidos en src/app/data/negocios-clientes.ts.
 * Leaflet se carga solo cuando la sección se acerca a la pantalla.
 */
@Component({
  selector: 'app-mapa-clientes',
  templateUrl: './mapa-clientes.component.html',
  styleUrls: ['./mapa-clientes.component.css'],
  animations: [
    trigger('cambio', [
      transition('* => *', [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        animate('380ms cubic-bezier(0.22, 1, 0.36, 1)', style({ opacity: 1, transform: 'none' })),
      ]),
    ]),
  ],
})
export class MapaClientesComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapa', { static: true }) mapaRef!: ElementRef<HTMLDivElement>;
  @ViewChild('carrusel', { static: true }) carruselRef!: ElementRef<HTMLDivElement>;

  readonly negocios = NEGOCIOS_CLIENTES;
  readonly filtros = ['Todos', ...Array.from(new Set(NEGOCIOS_CLIENTES.map(n => n.tipo)))];

  /** Texto de cada filtro (en plural) */
  readonly etiquetas: Record<string, string> = {
    Todos: 'Todos', Local: 'Locales', Oficina: 'Oficinas', 'Hostelería': 'Hostelería',
    Comunidad: 'Comunidades', Hogar: 'Hogares',
  };

  filtro = 'Todos';
  visibles: NegocioCliente[] = [...NEGOCIOS_CLIENTES];
  seleccionado: NegocioCliente | null = NEGOCIOS_CLIENTES[0] ?? null;
  foto = 0;

  private L: any;
  private mapa: any;
  private marcadores = new Map<string, any>();
  private observer?: IntersectionObserver;
  private toqueX: number | null = null;
  private readonly sinMovimiento =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') { this.cargarMapa(); return; }
    this.observer = new IntersectionObserver(entradas => {
      if (entradas.some(e => e.isIntersecting)) {
        this.observer?.disconnect();
        this.cargarMapa();
      }
    }, { rootMargin: '400px' });
    this.observer.observe(this.mapaRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.mapa?.remove();
  }

  /* ── Selección ─────────────────────────────────────────────── */

  get indice(): number {
    return this.seleccionado ? this.visibles.indexOf(this.seleccionado) : -1;
  }

  seleccionar(n: NegocioCliente, volar = true): void {
    this.seleccionado = n;
    this.foto = 0;
    this.actualizarMarcadores();
    if (volar) this.volarA(n);
    this.enfocarMini(n);
  }

  siguiente(): void { this.mover(1); }
  anterior(): void { this.mover(-1); }

  private mover(paso: number): void {
    if (!this.visibles.length) return;
    const i = (this.indice + paso + this.visibles.length) % this.visibles.length;
    this.seleccionar(this.visibles[i]);
  }

  filtrar(f: string): void {
    this.filtro = f;
    this.visibles = f === 'Todos' ? [...this.negocios] : this.negocios.filter(n => n.tipo === f);
    if (!this.seleccionado || !this.visibles.includes(this.seleccionado)) {
      this.seleccionado = this.visibles[0] ?? null;
      this.foto = 0;
    }
    this.actualizarMarcadores();
    this.encuadrar();
    this.carruselRef.nativeElement.scrollTo({ left: 0, behavior: this.sinMovimiento ? 'auto' : 'smooth' });
  }

  /* ── Galería ───────────────────────────────────────────────── */

  verFoto(i: number): void { this.foto = i; }

  fotoSiguiente(paso: number): void {
    const total = this.seleccionado?.fotos.length ?? 0;
    if (total) this.foto = (this.foto + paso + total) % total;
  }

  toqueInicio(e: TouchEvent): void { this.toqueX = e.touches[0]?.clientX ?? null; }

  toqueFin(e: TouchEvent): void {
    if (this.toqueX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? this.toqueX) - this.toqueX;
    this.toqueX = null;
    if (Math.abs(dx) > 40) this.fotoSiguiente(dx < 0 ? 1 : -1);
  }

  /* ── Carrusel ──────────────────────────────────────────────── */

  desplazarCarrusel(dir: number): void {
    const el = this.carruselRef.nativeElement;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: this.sinMovimiento ? 'auto' : 'smooth' });
  }

  private enfocarMini(n: NegocioCliente): void {
    const el = this.carruselRef.nativeElement.querySelector<HTMLElement>(`[data-id="${n.id}"]`);
    if (!el) return;
    const c = this.carruselRef.nativeElement;
    const izq = el.offsetLeft - (c.clientWidth - el.clientWidth) / 2;
    c.scrollTo({ left: izq, behavior: this.sinMovimiento ? 'auto' : 'smooth' });
  }

  /* ── Mapa ──────────────────────────────────────────────────── */

  zoom(d: number): void { d > 0 ? this.mapa?.zoomIn() : this.mapa?.zoomOut(); }

  private async cargarMapa(): Promise<void> {
    const mod: any = await import('leaflet');
    this.L = mod.default ?? mod;
    const L = this.L;

    this.zone.runOutsideAngular(() => {
      this.mapa = L.map(this.mapaRef.nativeElement, {
        center: [CONFIG_MAPA.centro.lat, CONFIG_MAPA.centro.lng],
        zoom: CONFIG_MAPA.zoomInicial,
        zoomControl: false,
        scrollWheelZoom: false,   // no secuestra el scroll de la página
        zoomSnap: 0.5,
        wheelPxPerZoomLevel: 120,
        attributionControl: true,
      });
      // Teselas de OpenStreetMap (sin clave). El estilo claro y suave se
      // consigue con un filtro CSS sobre las teselas (.mc-tiles).
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        className: 'mc-tiles',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(this.mapa);
      this.mapa.attributionControl.setPrefix(false);

      // La rueda solo hace zoom tras hacer clic en el mapa
      this.mapa.on('click', () => this.mapa.scrollWheelZoom.enable());
      this.mapa.on('mouseout', () => this.mapa.scrollWheelZoom.disable());

      for (const n of this.negocios) {
        const m = L.marker([n.lat, n.lng], {
          icon: this.icono(n, false),
          keyboard: true,
          title: n.nombre,
          riseOnHover: true,
        }).addTo(this.mapa);
        m.on('click', () => this.zone.run(() => this.seleccionar(n)));
        this.marcadores.set(n.id, m);
      }
    });

    this.actualizarMarcadores();
    this.encuadrar(false);
    if (this.seleccionado) setTimeout(() => this.seleccionado && this.volarA(this.seleccionado), 700);
  }

  private icono(n: NegocioCliente, activo: boolean): any {
    const nombre = n.nombre.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    return this.L.divIcon({
      className: 'mc-icono',
      html: activo
        ? `<span class="mc-pin mc-pin-on"><span class="mc-ring"></span><span class="mc-ring mc-r2"></span><span class="mc-dot"></span></span><span class="mc-etiqueta">${nombre}</span>`
        : `<span class="mc-pin"><span class="mc-ring"></span><span class="mc-dot"></span></span>`,
      iconSize: activo ? [30, 30] : [18, 18],
      iconAnchor: activo ? [15, 15] : [9, 9],
    });
  }

  private actualizarMarcadores(): void {
    if (!this.mapa) return;
    for (const n of this.negocios) {
      const m = this.marcadores.get(n.id);
      if (!m) continue;
      const visible = this.visibles.includes(n);
      if (visible && !this.mapa.hasLayer(m)) m.addTo(this.mapa);
      if (!visible && this.mapa.hasLayer(m)) m.remove();
      const activo = n === this.seleccionado;
      m.setIcon(this.icono(n, activo));
      m.setZIndexOffset(activo ? 1000 : 0);
    }
  }

  /** Desplazamiento para que el punto no quede tapado por la ficha */
  private desfase(): [number, number] {
    const w = this.mapaRef.nativeElement.clientWidth;
    return w >= 992 ? [-(Math.min(420, w * 0.34)) / 2, 0] : [0, 30];
  }

  private volarA(n: NegocioCliente): void {
    if (!this.mapa) return;
    const z = Math.max(this.mapa.getZoom(), CONFIG_MAPA.zoomNegocio);
    const [dx, dy] = this.desfase();
    const p = this.mapa.project([n.lat, n.lng], z).subtract([dx, dy]);
    const destino = this.mapa.unproject(p, z);
    if (this.sinMovimiento) this.mapa.setView(destino, z);
    else this.mapa.flyTo(destino, z, { duration: 0.9, easeLinearity: 0.2 });
  }

  private encuadrar(animar = true): void {
    if (!this.mapa || !this.visibles.length) return;
    const limites = this.L.latLngBounds(this.visibles.map(n => [n.lat, n.lng]));
    const ancho = this.mapaRef.nativeElement.clientWidth >= 992;
    this.mapa.flyToBounds(limites, {
      paddingTopLeft: [60, 60],
      paddingBottomRight: [ancho ? Math.min(460, this.mapaRef.nativeElement.clientWidth * 0.38) : 60, ancho ? 60 : 120],
      maxZoom: CONFIG_MAPA.zoomNegocio,
      animate: animar && !this.sinMovimiento,
      duration: 0.9,
    });
  }
}
