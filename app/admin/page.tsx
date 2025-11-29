"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { ComingSoonButton } from "@/components/coming-soon-button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  FolderKanban,
  Package,
  TrendingUp,
  Activity,
  ShieldCheck,
  FileSpreadsheet,
  MapPin,
  Loader2,
} from "lucide-react"

export default function AdminPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user && !user.isAdmin) {
      router.push("/dashboard")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const metricas = [
    {
      titulo: "Usuarios Registrados",
      valor: "147",
      cambio: "+12%",
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      titulo: "Proyectos Totales",
      valor: "89",
      cambio: "+23%",
      icon: FolderKanban,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      titulo: "Materiales en BD",
      valor: "1,234",
      cambio: "+5%",
      icon: Package,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      titulo: "Proformas Generadas",
      valor: "56",
      cambio: "+18%",
      icon: TrendingUp,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold text-foreground">Panel de Administración</h1>
              <Badge className="bg-primary text-primary-foreground">
                <ShieldCheck className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            </div>
            <p className="text-muted-foreground">Bienvenido al centro de control de Smart Inventory Alert</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ComingSoonButton icon={<FileSpreadsheet className="mr-2 h-4 w-4" />}>Exportar Datos</ComingSoonButton>
            <ComingSoonButton icon={<MapPin className="mr-2 h-4 w-4" />}>Ver Mapa de Proyectos</ComingSoonButton>
          </div>
        </div>

        {/* Métricas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metricas.map((metrica) => {
            const Icon = metrica.icon
            return (
              <Card key={metrica.titulo} className="border-border bg-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl ${metrica.bgColor} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${metrica.color}`} />
                    </div>
                    <Badge variant="outline" className="text-success border-success/30 bg-success/10">
                      {metrica.cambio}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{metrica.titulo}</p>
                  <p className="text-3xl font-bold text-card-foreground">{metrica.valor}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Actividad Reciente */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Actividad Reciente
              </CardTitle>
              <CardDescription>Últimas acciones en la plataforma</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { accion: "Nuevo proyecto creado", usuario: "Juan Pérez", tiempo: "Hace 5 min" },
                  { accion: "Proforma generada", usuario: "María García", tiempo: "Hace 15 min" },
                  { accion: "Material agregado", usuario: "Carlos López", tiempo: "Hace 30 min" },
                  { accion: "Usuario registrado", usuario: "Ana Torres", tiempo: "Hace 1 hora" },
                  { accion: "Área creada", usuario: "Pedro Sánchez", tiempo: "Hace 2 horas" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium text-card-foreground">{item.accion}</p>
                      <p className="text-sm text-muted-foreground">{item.usuario}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{item.tiempo}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Package className="h-5 w-5 text-accent" />
                Top Materiales
              </CardTitle>
              <CardDescription>Materiales más cotizados esta semana</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { nombre: 'Placa de Yeso 1/2"', cantidad: 1250, precio: "S/ 25.50" },
                  { nombre: "Perfil Omega 90mm", cantidad: 890, precio: "S/ 12.80" },
                  { nombre: 'Tornillo Drywall 1"', cantidad: 15600, precio: "S/ 0.08" },
                  { nombre: "Cinta de Papel", cantidad: 456, precio: "S/ 8.90" },
                  { nombre: "Masilla para Juntas", cantidad: 234, precio: "S/ 45.00" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium text-card-foreground">{item.nombre}</p>
                        <p className="text-sm text-muted-foreground">{item.cantidad} unidades</p>
                      </div>
                    </div>
                    <span className="font-semibold text-success">{item.precio}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Nota de desarrollo */}
        <Card className="mt-8 border-border bg-card/50 border-dashed">
          <CardContent className="flex items-center gap-4 py-6">
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <Activity className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="font-semibold text-card-foreground">Panel en Desarrollo</p>
              <p className="text-sm text-muted-foreground">
                Este dashboard muestra datos simulados. Las métricas reales estarán disponibles cuando la API de
                reportes esté implementada.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
