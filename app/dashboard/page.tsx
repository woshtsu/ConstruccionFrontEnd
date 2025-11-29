"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getProyectos, createProyecto, deleteProyecto, type Proyecto } from "@/lib/api"
import { AppHeader } from "@/components/app-header"
import { ComingSoonButton } from "@/components/coming-soon-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Plus, FolderOpen, Trash2, Eye, Loader2, Layers, UserPlus, MessageSquare, MapPin } from "lucide-react"

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [proyectos, setProyectos] = useState<Proyecto[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [titulo, setTitulo] = useState("")
  const [descripcion, setDescripcion] = useState("")

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user?.isAdmin) {
      router.push("/admin")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user && !user.isAdmin) {
      loadProyectos()
    }
  }, [user])

  const loadProyectos = async () => {
    try {
      const data = await getProyectos()
      setProyectos(data)
    } catch {
      toast.error("Error al cargar proyectos")
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!titulo.trim()) {
      toast.error("El título es requerido")
      return
    }

    setCreating(true)
    try {
      await createProyecto({
        idCliente: user!.idCliente,
        titulo,
        descripcion,
        idAsesor: null,
      })
      toast.success("Proyecto creado exitosamente")
      setCreateOpen(false)
      setTitulo("")
      setDescripcion("")
      loadProyectos()
    } catch {
      toast.error("Error al crear proyecto")
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProyecto(id)
      toast.success("Proyecto eliminado")
      loadProyectos()
    } catch {
      toast.error("Error al eliminar proyecto")
    }
  }

  if (isLoading || loading) {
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Mis Proyectos</h1>
            <p className="text-muted-foreground mt-1">Gestiona tus proyectos de construcción en seco</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ComingSoonButton icon={<UserPlus className="mr-2 h-4 w-4" />}>Asignar Experto</ComingSoonButton>
            <ComingSoonButton icon={<MessageSquare className="mr-2 h-4 w-4" />}>Chat con Asesor</ComingSoonButton>
            <ComingSoonButton icon={<MapPin className="mr-2 h-4 w-4" />}>Geolocalización</ComingSoonButton>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Proyecto
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-card-foreground">Crear Nuevo Proyecto</DialogTitle>
                  <DialogDescription>Ingresa los datos del nuevo proyecto de construcción</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="titulo" className="text-card-foreground">
                      Título del Proyecto
                    </Label>
                    <Input
                      id="titulo"
                      placeholder="Ej: Remodelación Oficina Central"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcion" className="text-card-foreground">
                      Descripción
                    </Label>
                    <Textarea
                      id="descripcion"
                      placeholder="Describe brevemente el proyecto..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      rows={4}
                      className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setCreateOpen(false)}
                    className="border-border text-foreground hover:bg-secondary"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={creating}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creando...
                      </>
                    ) : (
                      "Crear Proyecto"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Grid de Proyectos */}
        {proyectos.length === 0 ? (
          <Card className="border-border bg-card border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
                <FolderOpen className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-card-foreground mb-2">Sin proyectos</h3>
              <p className="text-muted-foreground text-center max-w-sm mb-4">
                Crea tu primer proyecto para comenzar a gestionar materiales de drywall
              </p>
              <Button
                onClick={() => setCreateOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="mr-2 h-4 w-4" />
                Crear Primer Proyecto
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proyectos.map((proyecto) => (
              <Card
                key={proyecto.idProyecto}
                className="border-border bg-card hover:border-primary/50 transition-colors"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Layers className="w-6 h-6 text-primary" />
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-card border-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-card-foreground">¿Eliminar proyecto?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción no se puede deshacer. Se eliminarán todas las áreas y proformas asociadas.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(proyecto.idProyecto)}
                            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                          >
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <CardTitle className="text-card-foreground mt-4">{proyecto.titulo}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {proyecto.descripcion || "Sin descripción"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-mono">ID: {proyecto.idProyecto}</span>
                    <Button
                      onClick={() => router.push(`/proyecto/${proyecto.idProyecto}`)}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Ver Detalles
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
