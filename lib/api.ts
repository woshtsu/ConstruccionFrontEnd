const API_BASE = "http://localhost:8080/api/v1"

export interface LoginResponse {
  estado: string
  token: string
  idCliente: string
}

export interface Proyecto {
  idProyecto: string
  idCliente: string
  titulo: string
  descripcion: string
  idAsesor: string | null
  fechaCreacion?: string
}

export interface Area {
  idArea: string
  idProyecto: string
  tipo: string
  largo: number
  alto: number
  espesor: number
  superficie: number
  archivoImportado: string | null
}

export interface Proforma {
  idProforma: string
  idProyecto: string
  costoTotal: number
  fechaCreacion?: string
}

export interface DetalleProforma {
  idDetalle: string
  idProforma: string
  idMaterial: string
  nombreMaterial: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface MaterialBusqueda {
  idMaterial: string
  titulo: string
  precio: number
  url: string
  tienda?: string
}

export interface Reporte {
  idReporte: string
  titulo: string
  fechaGeneracion: string
  tipo: string
}

// Auth
export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error("Credenciales inválidas")
  return res.json()
}

// Proyectos
export async function getProyectos(): Promise<Proyecto[]> {
  const res = await fetch(`${API_BASE}/proyectos`)
  if (!res.ok) throw new Error("Error al obtener proyectos")
  return res.json()
}

export async function getProyecto(id: string): Promise<Proyecto> {
  const res = await fetch(`${API_BASE}/proyectos/${id}`)
  if (!res.ok) throw new Error("Error al obtener proyecto")
  return res.json()
}

export async function createProyecto(data: {
  idCliente: string
  titulo: string
  descripcion: string
  idAsesor: null
}): Promise<Proyecto> {
  const res = await fetch(`${API_BASE}/proyectos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Error al crear proyecto")
  return res.json()
}

export async function deleteProyecto(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/proyectos/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Error al eliminar proyecto")
}

// Áreas
export async function getAreas(idProyecto: string): Promise<Area[]> {
  const res = await fetch(`${API_BASE}/proyectos/${idProyecto}/areas`)
  if (!res.ok) throw new Error("Error al obtener áreas")
  return res.json()
}

export async function createArea(data: {
  idProyecto: string
  tipo: string
  largo: number
  alto: number
  espesor: number
  superficie: number
  archivoImportado: null
}): Promise<Area> {
  const res = await fetch(`${API_BASE}/areas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Error al crear área")
  return res.json()
}

// Proformas
export async function getProformas(idProyecto: string): Promise<Proforma[]> {
  const res = await fetch(`${API_BASE}/proyectos/${idProyecto}/proformas`)
  if (!res.ok) throw new Error("Error al obtener proformas")
  return res.json()
}

export async function createProforma(idProyecto: string): Promise<Proforma> {
  const res = await fetch(`${API_BASE}/proformas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idProyecto }),
  })
  if (!res.ok) throw new Error("Error al crear proforma")
  return res.json()
}

export async function getDetallesProforma(idProforma: string): Promise<DetalleProforma[]> {
  const res = await fetch(`${API_BASE}/proformas/${idProforma}/detalles`)
  if (!res.ok) throw new Error("Error al obtener detalles")
  return res.json()
}

export async function addDetalleProforma(data: {
  idProforma: string
  idCotizacion: string
  idAreaConstruccion: string
  cantidad: number
}): Promise<DetalleProforma> {
  const res = await fetch(`${API_BASE}/proformas/detalles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    // Try to parse JSON error if available
    let message = text
    try {
      const json = JSON.parse(text)
      message = json.message || JSON.stringify(json)
    } catch {
      // ignore json parse error
    }
    throw new Error(message || `Error ${res.status}`)
  }
  return res.json()
}

// Búsqueda (Scraping)
export async function buscarMateriales(query: string): Promise<MaterialBusqueda[]> {
  const res = await fetch(`${API_BASE}/buscar?query=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error("Error en búsqueda")
  return res.json()
}

export async function getMaterialesSugeridos(tipoEstructura: string): Promise<MaterialBusqueda[]> {
  // Mapeo de tipo de área a términos de búsqueda relevantes para drywall
  const queryMap: Record<string, string> = {
    Muro: "placa yeso muro drywall",
    "Cielo Raso": "placa cielo raso suspendido",
    Tabique: "perfil tabique drywall",
    Revestimiento: "placa revestimiento drywall",
    División: "perfil division drywall",
  }
  const query = queryMap[tipoEstructura] || "drywall"
  const res = await fetch(`${API_BASE}/buscar?query=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error("Error al obtener sugerencias")
  return res.json()
}

export async function getCotizacionesMaterial(idMaterial: string): Promise<MaterialBusqueda[]> {
  const res = await fetch(`${API_BASE}/materiales/${idMaterial}/cotizaciones`)
  if (!res.ok) throw new Error("Error al obtener cotizaciones")
  return res.json()
}

export async function createCotizacion(data: {
  idMaterial: string
  nombreProveedor: string
  nombreMaterial: string
  precioMaterial: number
  enlaceCompra?: string
}): Promise<any> {
  const res = await fetch(`${API_BASE}/cotizaciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    let message = text
    try {
      const json = JSON.parse(text)
      message = json.message || JSON.stringify(json)
    } catch {}
    throw new Error(message || `Error ${res.status}`)
  }
  return res.json()
}

// Reportes
export async function getReportes(idPersona: string): Promise<Reporte[]> {
  const res = await fetch(`${API_BASE}/personas/${idPersona}/reportes`)
  if (!res.ok) throw new Error("Error al obtener reportes")
  return res.json()
}
