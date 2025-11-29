"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  getProyecto,
  getAreas,
  createArea,
  getProformas,
  createProforma,
  getDetallesProforma,
  addDetalleProforma,
  buscarMateriales,
  getMaterialesSugeridos,
  getCotizacionesMaterial,
  createCotizacion,
  getReportes,
  type Proyecto,
  type Area,
  type Proforma,
  type DetalleProforma,
  type MaterialBusqueda,
  type Reporte,
} from "@/lib/api"
import { AppHeader } from "@/components/app-header"
import { ComingSoonButton } from "@/components/coming-soon-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import {
  ArrowLeft,
  Plus,
  Loader2,
  Search,
  ShoppingCart,
  FileText,
  Download,
  Box,
  Ruler,
  Store,
  ExternalLink,
  FileSpreadsheet,
  Receipt,
  LayoutGrid,
  Sparkles,
  RefreshCw,
} from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}

const TIPOS_AREA = ["Muro", "Cielo Raso", "Tabique", "Revestimiento", "División"]

export default function ProyectoPage({ params }: PageProps) {
  const { id: idProyecto } = use(params)
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  // Estados principales
  const [proyecto, setProyecto] = useState<Proyecto | null>(null)
  const [loading, setLoading] = useState(true)

  // Estados de Áreas
  const [areas, setAreas] = useState<Area[]>([])
  const [loadingAreas, setLoadingAreas] = useState(false)
  const [areaModalOpen, setAreaModalOpen] = useState(false)
  const [creatingArea, setCreatingArea] = useState(false)
  const [areaTipo, setAreaTipo] = useState("")
  const [areaLargo, setAreaLargo] = useState("")
  const [areaAlto, setAreaAlto] = useState("")
  const [areaEspesor, setAreaEspesor] = useState("")

  // Estados de Proformas
  const [proforma, setProforma] = useState<Proforma | null>(null)
  const [detalles, setDetalles] = useState<DetalleProforma[]>([])
  const [loadingProforma, setLoadingProforma] = useState(false)
  const [creatingProforma, setCreatingProforma] = useState(false)

  // Estados de Búsqueda
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<MaterialBusqueda[]>([])
  const [searching, setSearching] = useState(false)

  const [suggestedMaterials, setSuggestedMaterials] = useState<MaterialBusqueda[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [selectedAreaForSuggestion, setSelectedAreaForSuggestion] = useState<Area | null>(null)

  // Estados del Modal de Cantidad
  const [quantityModalOpen, setQuantityModalOpen] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialBusqueda | null>(null)
  const [selectedAreaId, setSelectedAreaId] = useState<string>("") // Renombrado para claridad
  const [cantidad, setCantidad] = useState("")
  const [addingMaterial, setAddingMaterial] = useState(false)

  // Estados de Reportes
  const [reportes, setReportes] = useState<Reporte[]>([])
  const [loadingReportes, setLoadingReportes] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      loadProyecto()
    }
  }, [user, idProyecto])

  const loadProyecto = async () => {
    try {
      const data = await getProyecto(idProyecto)
      setProyecto(data)
    } catch {
      toast.error("Error al cargar el proyecto")
      router.push("/dashboard")
    } finally {
      setLoading(false)
    }
  }

  // === ÁREAS ===
  const loadAreas = useCallback(async () => {
    setLoadingAreas(true)
    try {
      const data = await getAreas(idProyecto)
      // Normalizar: algunos endpoints devuelven `idAreaConstruccion` en vez de `idArea`
      const normalized = data.map((a: any) => ({
        ...a,
        idArea: a.idArea ?? a.idAreaConstruccion ?? "",
      }))
      setAreas(normalized)
    } catch {
      toast.error("Error al cargar áreas")
    } finally {
      setLoadingAreas(false)
    }
  }, [idProyecto])

  // Cargar áreas cuando el usuario/proyecto esté listo
  useEffect(() => {
    if (user) {
      loadAreas()
    }
  }, [user, loadAreas])

  // Debug: log areas when modal opens to compare structure with Áreas tab
  useEffect(() => {
    if (quantityModalOpen) {
      console.log("[debug] areas al abrir modal:", areas)
    }
  }, [quantityModalOpen, areas])

  // Si el modal de cantidad está abierto, refrescar áreas cada 5s (polling)
  // NOTE: removed polling to avoid repeated requests; areas are loaded on mount and when needed

  const handleCreateArea = async () => {
    if (!areaTipo || !areaLargo || !areaAlto || !areaEspesor) {
      toast.error("Todos los campos son requeridos")
      return
    }

    const largo = Number.parseFloat(areaLargo)
    const alto = Number.parseFloat(areaAlto)
    const espesor = Number.parseFloat(areaEspesor)
    const superficie = largo * alto

    setCreatingArea(true)
    try {
      await createArea({
        idProyecto,
        tipo: areaTipo,
        largo,
        alto,
        espesor,
        superficie,
        archivoImportado: null,
      })
      toast.success("Área creada exitosamente")
      setAreaModalOpen(false)
      setAreaTipo("")
      setAreaLargo("")
      setAreaAlto("")
      setAreaEspesor("")
      loadAreas()
    } catch {
      toast.error("Error al crear área")
    } finally {
      setCreatingArea(false)
    }
  }

  // === PROFORMAS ===
  const loadProformas = async () => {
    setLoadingProforma(true)
    try {
      // Cargar áreas también para tenerlas disponibles en la selección
      const areasData = await getAreas(idProyecto)
      const normalized = areasData.map((a: any) => ({
        ...a,
        idArea: a.idArea ?? a.idAreaConstruccion ?? "",
      }))
      setAreas(normalized)

      const proformas = await getProformas(idProyecto)
      if (proformas.length > 0) {
        setProforma(proformas[0])
        const detallesData = await getDetallesProforma(proformas[0].idProforma)
        setDetalles(detallesData)
      }
    } catch {
      // No hay proforma aún
    } finally {
      setLoadingProforma(false)
    }
  }

  const handleCreateProforma = async () => {
    setCreatingProforma(true)
    try {
      const newProforma = await createProforma(idProyecto)
      setProforma(newProforma)
      toast.success("Proforma generada exitosamente")
    } catch {
      toast.error("Error al generar proforma")
    } finally {
      setCreatingProforma(false)
    }
  }

  const loadSuggestedMaterials = async (area: Area) => {
    setSelectedAreaForSuggestion(area)
    setLoadingSuggestions(true)
    setSuggestedMaterials([])
    try {
      const materials = await getMaterialesSugeridos(area.tipo)
      setSuggestedMaterials(materials)
      if (materials.length === 0) {
        toast.info(`No se encontraron sugerencias para ${area.tipo}`)
      }
    } catch {
      toast.error("Error al cargar sugerencias")
    } finally {
      setLoadingSuggestions(false)
    }
  }

  // === BÚSQUEDA MANUAL ===
  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setSearching(true)
    // Limpiar sugerencias al buscar manualmente
    setSuggestedMaterials([])
    setSelectedAreaForSuggestion(null)
    try {
      const results = await buscarMateriales(searchQuery)
      setSearchResults(results)
      if (results.length === 0) {
        toast.info("No se encontraron materiales")
      }
    } catch {
      toast.error("Error en la búsqueda")
    } finally {
      setSearching(false)
    }
  }

  const handleOpenQuantityModal = (material: MaterialBusqueda, preselectedAreaId?: string) => {
    setSelectedMaterial(material)
    setCantidad("")
    setSelectedAreaId(preselectedAreaId || "")
    setQuantityModalOpen(true)
  }

  const handleAddMaterial = async () => {
    console.log(
      "[v0] handleAddMaterial - cantidad:",
      cantidad,
      "selectedAreaId:",
      selectedAreaId,
      "selectedMaterial:",
      selectedMaterial?.idMaterial,
      "proforma:",
      proforma?.idProforma,
    )

    if (!cantidad || cantidad === "0") {
      toast.error("Ingresa una cantidad válida")
      return
    }

    if (!selectedAreaId) {
      toast.error("Selecciona un área")
      return
    }

    if (!selectedMaterial) {
      toast.error("No hay material seleccionado")
      return
    }

    if (!proforma) {
      toast.error("No hay proforma activa")
      return
    }

    setAddingMaterial(true)
    try {
        // Antes de POST, obtener cotizaciones válidas para el material seleccionado
        const cotizaciones = await getCotizacionesMaterial(selectedMaterial.idMaterial)
        console.log("[debug] cotizaciones obtenidas:", cotizaciones)
        if (!cotizaciones || cotizaciones.length === 0) {
          // Intentar crear una cotización automática con los datos del material
          try {
            const created = await createCotizacion({
              idMaterial: selectedMaterial.idMaterial,
              nombreProveedor: selectedMaterial.tienda || "Proveedor Externo",
              nombreMaterial: selectedMaterial.titulo,
              precioMaterial: selectedMaterial.precio ?? 0,
              enlaceCompra: selectedMaterial.url ?? "",
            })
            console.log("[debug] cotizacion creada:", created)
            // usar la cotización creada como única cotización disponible
            const createdId = created.idCotizacion ?? created.id ?? created.idCotizacionMaterial ?? null
            if (!createdId) {
              toast.error("No se pudo obtener id de la cotización creada")
              setAddingMaterial(false)
              return
            }
            // sustituir cotizaciones por la creada para seguir el flujo
            // @ts-ignore
            cotizaciones.push(created)
            // y continuar
          } catch (err: any) {
            toast.error(err?.message || "Error al crear cotización automática")
            setAddingMaterial(false)
            return
          }
        }

        // Intentar obtener un id de cotización válido de la respuesta
        const first = cotizaciones[0] as any
        const idCotizacion = first.idCotizacion ?? first.id ?? first.idMaterial ?? null
        if (!idCotizacion) {
          toast.error("Respuesta de cotizaciones no contiene id válido")
          setAddingMaterial(false)
          return
        }

        const payload = {
          idProforma: proforma.idProforma,
          idCotizacion: idCotizacion,
          idAreaConstruccion: selectedAreaId,
          cantidad: Number.parseInt(cantidad),
        }
        console.log("[debug] addDetalleProforma payload:", payload)
        await addDetalleProforma(payload)
      toast.success("Material agregado a la proforma")
      setQuantityModalOpen(false)
      setSelectedAreaId("") // Limpiar selección
      setCantidad("")
      loadProformas()
    } catch (err: any) {
      // Mostrar mensaje del servidor si existe
      const msg = err?.message || "Error al agregar material"
      toast.error(msg)
    } finally {
      setAddingMaterial(false)
    }
  }

  // === REPORTES ===
  const loadReportes = async () => {
    if (!user) return
    setLoadingReportes(true)
    try {
      const data = await getReportes(user.idCliente)
      setReportes(data)
    } catch {
      // Sin reportes
    } finally {
      setLoadingReportes(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard")}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">{proyecto?.titulo}</h1>
            <p className="text-muted-foreground">{proyecto?.descripcion}</p>
          </div>
          <Badge variant="outline" className="font-mono border-border text-muted-foreground">
            {idProyecto}
          </Badge>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="areas" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger
              value="areas"
              onClick={loadAreas}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Áreas
            </TabsTrigger>
            <TabsTrigger
              value="proformas"
              onClick={loadProformas}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Receipt className="mr-2 h-4 w-4" />
              Proformas y Materiales
            </TabsTrigger>
            <TabsTrigger
              value="reportes"
              onClick={loadReportes}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <FileText className="mr-2 h-4 w-4" />
              Reportes
            </TabsTrigger>
          </TabsList>

          {/* TAB A: Áreas */}
          <TabsContent value="areas" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Áreas de Construcción</h2>
                <p className="text-muted-foreground text-sm">Define las áreas de tu proyecto</p>
              </div>
              <Dialog open={areaModalOpen} onOpenChange={setAreaModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Área
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle className="text-card-foreground">Nueva Área</DialogTitle>
                    <DialogDescription>Ingresa las dimensiones del área de construcción</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label className="text-card-foreground">Tipo de Área</Label>
                      <Select value={areaTipo} onValueChange={setAreaTipo}>
                        <SelectTrigger className="h-12 bg-secondary border-border text-foreground">
                          <SelectValue placeholder="Selecciona el tipo" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border">
                          {TIPOS_AREA.map((tipo) => (
                            <SelectItem key={tipo} value={tipo} className="text-popover-foreground">
                              {tipo}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-card-foreground">Largo (m)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="5.0"
                          value={areaLargo}
                          onChange={(e) => setAreaLargo(e.target.value)}
                          className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-card-foreground">Alto (m)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="2.5"
                          value={areaAlto}
                          onChange={(e) => setAreaAlto(e.target.value)}
                          className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-card-foreground">Espesor (m)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.12"
                          value={areaEspesor}
                          onChange={(e) => setAreaEspesor(e.target.value)}
                          className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>
                    {areaLargo && areaAlto && (
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <p className="text-sm text-muted-foreground">Superficie calculada:</p>
                        <p className="text-2xl font-bold text-primary">
                          {(Number.parseFloat(areaLargo) * Number.parseFloat(areaAlto)).toFixed(2)} m²
                        </p>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setAreaModalOpen(false)}
                      className="border-border text-foreground hover:bg-secondary"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleCreateArea}
                      disabled={creatingArea}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {creatingArea ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creando...
                        </>
                      ) : (
                        "Crear Área"
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {loadingAreas ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : areas.length === 0 ? (
              <Card className="border-border bg-card border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Ruler className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">Sin áreas definidas</h3>
                  <p className="text-muted-foreground text-center max-w-sm">
                    Agrega las áreas de construcción para calcular materiales
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {areas.map((area, index) => (
                  <Card key={area.idArea || `area-${index}`} className="border-border bg-card">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-accent text-accent-foreground">{area.tipo}</Badge>
                        <span className="text-xs text-muted-foreground font-mono">{area.idArea}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Dimensiones</p>
                          <p className="font-semibold text-card-foreground">
                            {area.largo}m × {area.alto}m
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Espesor</p>
                          <p className="font-semibold text-card-foreground">{area.espesor}m</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-muted-foreground">Superficie</p>
                          <p className="text-2xl font-bold text-primary">{area.superficie.toFixed(2)} m²</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB B: Proformas y Materiales */}
          <TabsContent value="proformas" className="space-y-6">
            {loadingProforma ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : !proforma ? (
              <Card className="border-border bg-card border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Receipt className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">Sin proforma</h3>
                  <p className="text-muted-foreground text-center max-w-sm mb-4">
                    Genera una proforma para comenzar a agregar materiales
                  </p>
                  <Button
                    onClick={handleCreateProforma}
                    disabled={creatingProforma}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {creatingProforma ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Generar Proforma
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Info de Proforma */}
                <Card className="border-border bg-card">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-card-foreground">Proforma Activa</CardTitle>
                        <CardDescription>ID: {proforma.idProforma}</CardDescription>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Costo Total</p>
                        <p className="text-3xl font-bold text-green-500">
                          S/ {proforma.costoTotal?.toFixed(2) || "0.00"}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="text-card-foreground flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-500" />
                      Materiales Sugeridos por Área
                    </CardTitle>
                    <CardDescription>
                      Selecciona un área para obtener sugerencias automáticas de materiales basadas en el tipo de
                      estructura
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {areas.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground">
                        <p>Primero debes crear áreas en la pestaña "Áreas" para obtener sugerencias</p>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {areas.map((area, index) => (
                            <Button
                              key={area.idArea || `suggest-area-${index}`}
                              variant={selectedAreaForSuggestion?.idArea === area.idArea ? "default" : "outline"}
                              onClick={() => loadSuggestedMaterials(area)}
                              disabled={loadingSuggestions}
                              className={
                                selectedAreaForSuggestion?.idArea === area.idArea
                                  ? "bg-primary text-primary-foreground"
                                  : "border-border text-foreground hover:bg-secondary"
                              }
                            >
                              {area.tipo} ({area.superficie.toFixed(1)}m²)
                            </Button>
                          ))}
                        </div>

                        {loadingSuggestions && (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
                            <span className="text-muted-foreground">Buscando materiales sugeridos...</span>
                          </div>
                        )}

                        {suggestedMaterials.length > 0 && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-muted-foreground">
                                Materiales sugeridos para{" "}
                                <span className="font-semibold text-foreground">{selectedAreaForSuggestion?.tipo}</span>
                                :
                              </p>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  selectedAreaForSuggestion && loadSuggestedMaterials(selectedAreaForSuggestion)
                                }
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <RefreshCw className="h-4 w-4 mr-1" />
                                Actualizar
                              </Button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {suggestedMaterials.map((material, index) => (
                                <Card
                                  key={material.idMaterial || `suggested-${index}`}
                                  className="border-border bg-secondary"
                                >
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between gap-4">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2">
                                          <Box className="h-4 w-4 text-primary flex-shrink-0" />
                                          <p className="font-semibold text-foreground truncate">{material.titulo}</p>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                          <Store className="h-3 w-3" />
                                          <span>{material.tienda || "Tienda Externa"}</span>
                                        </div>
                                        <p className="text-xl font-bold text-green-500">
                                          S/ {(material.precio ?? 0).toFixed(2)}
                                        </p>
                                      </div>
                                      <div className="flex flex-col gap-2">
                                        <Button
                                          size="sm"
                                          onClick={() =>
                                            handleOpenQuantityModal(material, selectedAreaForSuggestion?.idArea)
                                          }
                                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                        >
                                          <ShoppingCart className="mr-1 h-3 w-3" />
                                          Agregar
                                        </Button>
                                        {material.url && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => window.open(material.url, "_blank")}
                                            className="border-border text-muted-foreground hover:bg-card"
                                          >
                                            <ExternalLink className="mr-1 h-3 w-3" />
                                            Ver
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Búsqueda Manual de Materiales */}
                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="text-card-foreground flex items-center gap-2">
                      <Search className="h-5 w-5" />
                      Búsqueda Manual de Materiales
                    </CardTitle>
                    <CardDescription>Busca materiales específicos de drywall en tiendas externas</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Buscar: placa, tornillo, perfil..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        className="h-12 flex-1 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                      />
                      <Button
                        onClick={handleSearch}
                        disabled={searching}
                        className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                      </Button>
                    </div>

                    {/* Resultados de búsqueda manual */}
                    {searchResults.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        {searchResults.map((material, index) => (
                          <Card key={material.idMaterial || `search-${index}`} className="border-border bg-secondary">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Box className="h-4 w-4 text-primary flex-shrink-0" />
                                    <p className="font-semibold text-foreground truncate">{material.titulo}</p>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                    <Store className="h-3 w-3" />
                                    <span>{material.tienda || "Tienda Externa"}</span>
                                  </div>
                                  <p className="text-xl font-bold text-green-500">S/ {(material.precio ?? 0).toFixed(2)}</p>
                                </div>
                                <div className="flex flex-col gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleOpenQuantityModal(material)}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                  >
                                    <ShoppingCart className="mr-1 h-3 w-3" />
                                    Agregar
                                  </Button>
                                  {material.url && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => window.open(material.url, "_blank")}
                                      className="border-border text-muted-foreground hover:bg-card"
                                    >
                                      <ExternalLink className="mr-1 h-3 w-3" />
                                      Ver
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Modal de Cantidad */}
                <Dialog
                  open={quantityModalOpen}
                  onOpenChange={(open) => {
                    setQuantityModalOpen(open)
                    if (!open) {
                      setSelectedAreaId("")
                      setCantidad("")
                    }
                  }}
                >
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle className="text-card-foreground">Agregar Material</DialogTitle>
                      <DialogDescription>{selectedMaterial?.titulo}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label className="text-card-foreground">Asignar a Área</Label>
                        {loadingAreas ? (
                          <select disabled className="h-12 bg-secondary border-border text-foreground w-full rounded-sm px-3">
                            <option>Cargando áreas...</option>
                          </select>
                        ) : (
                          <select
                            value={selectedAreaId}
                            onChange={(e) => {
                              const v = e.target.value
                              console.log("[v0] Area seleccionada:", v)
                              setSelectedAreaId(v)
                            }}
                            className="h-12 bg-secondary border-border text-foreground w-full rounded-sm px-3"
                          >
                            <option value="">Selecciona el área</option>
                            {areas
                              .filter((area) => area.idArea != null && area.idArea !== "")
                              .map((area, index) => (
                                <option key={area.idArea || `area-${index}`} value={area.idArea!} className="text-popover-foreground">
                                  {area.tipo} - {(area.superficie ?? 0).toFixed(2)}m²
                                </option>
                              ))}
                          </select>
                        )}
                        {areas.filter((area) => area.idArea != null && area.idArea !== "").length === 0 && (
                          <p className="text-sm text-destructive">No hay áreas disponibles. Crea un área primero.</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-card-foreground">Cantidad</Label>
                        <Input
                          type="number"
                          min="1"
                          placeholder="10"
                          value={cantidad}
                          onChange={(e) => setCantidad(e.target.value)}
                          className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                      {cantidad && selectedMaterial && (
                        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                          <p className="text-sm text-muted-foreground">Subtotal estimado:</p>
                          <p className="text-2xl font-bold text-primary">
                            S/ {(Number.parseInt(cantidad) * (selectedMaterial.precio ?? 0)).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setQuantityModalOpen(false)}
                        className="border-border text-foreground hover:bg-secondary"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleAddMaterial}
                        disabled={addingMaterial || !selectedAreaId || !cantidad}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        {addingMaterial ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Agregando...
                          </>
                        ) : (
                          "Agregar"
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Tabla de Detalles */}
                {detalles.length > 0 && (
                  <Card className="border-border bg-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-card-foreground">Materiales Agregados</CardTitle>
                        <ComingSoonButton icon={<FileSpreadsheet className="mr-2 h-4 w-4" />}>
                          Exportar Excel
                        </ComingSoonButton>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow className="border-border">
                            <TableHead className="text-muted-foreground">Material</TableHead>
                            <TableHead className="text-muted-foreground text-center">Cantidad</TableHead>
                            <TableHead className="text-muted-foreground text-right">P. Unitario</TableHead>
                            <TableHead className="text-muted-foreground text-right">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {detalles.map((detalle, index) => (
                            <TableRow key={detalle.idDetalle || `detalle-${index}`} className="border-border">
                              <TableCell className="font-medium text-foreground">{detalle.nombreMaterial}</TableCell>
                              <TableCell className="text-center text-foreground">{detalle.cantidad}</TableCell>
                              <TableCell className="text-right text-foreground">
                                S/ {detalle.precioUnitario?.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-green-500">
                                S/ {detalle.subtotal?.toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          {/* TAB C: Reportes */}
          <TabsContent value="reportes" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Reportes del Proyecto</h2>
                <p className="text-muted-foreground text-sm">Documentos y reportes generados</p>
              </div>
            </div>

            {loadingReportes ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : reportes.length === 0 ? (
              <Card className="border-border bg-card border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">Sin reportes</h3>
                  <p className="text-muted-foreground text-center max-w-sm">
                    Los reportes se generarán automáticamente al completar la proforma
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reportes.map((reporte, index) => (
                  <Card key={reporte.idReporte || `reporte-${index}`} className="border-border bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-destructive" />
                          </div>
                          <div>
                            <p className="font-semibold text-card-foreground">{reporte.titulo}</p>
                            <p className="text-sm text-muted-foreground">{reporte.fechaGeneracion}</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.info("Descarga simulada")}
                          className="border-border text-foreground hover:bg-secondary"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
