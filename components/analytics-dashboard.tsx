"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Gamepad2,
  CreditCard,
  AlertTriangle,
  Download,
  RefreshCw,
  BarChart3,
  Activity,
} from "lucide-react"

interface AnalyticsMetric {
  id: string
  name: string
  value: number
  previousValue?: number
  change?: number
  changePercentage?: number
  trend: "up" | "down" | "stable"
  timestamp: Date
  category: "revenue" | "users" | "games" | "transactions" | "security"
}

export function AnalyticsDashboard() {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  useEffect(() => {
    fetchMetrics()
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchMetrics, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const fetchMetrics = async () => {
    try {
      const response = await fetch("/api/analytics/metrics")
      const data = await response.json()
      setMetrics(data.metrics || [])
    } catch (error) {
      console.error("Error fetching metrics:", error)
    } finally {
      setLoading(false)
    }
  }

  const refreshMetrics = async () => {
    setLoading(true)
    try {
      await fetch("/api/analytics/metrics", { method: "POST" })
      await fetchMetrics()
    } catch (error) {
      console.error("Error refreshing metrics:", error)
    }
  }

  const generateReport = async (type: string) => {
    try {
      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000) // Last 30 days

      const response = await fetch("/api/analytics/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          generatedBy: "admin",
        }),
      })

      const data = await response.json()
      if (data.success) {
        // In production, trigger download or show report
        console.log("Report generated:", data.report)
        alert("Relatório gerado com sucesso!")
      }
    } catch (error) {
      console.error("Error generating report:", error)
    }
  }

  const filteredMetrics = selectedCategory === "all" ? metrics : metrics.filter((m) => m.category === selectedCategory)

  const categories = [
    { id: "all", name: "Todos", icon: BarChart3 },
    { id: "revenue", name: "Receita", icon: DollarSign },
    { id: "users", name: "Usuários", icon: Users },
    { id: "games", name: "Jogos", icon: Gamepad2 },
    { id: "transactions", name: "Transações", icon: CreditCard },
    { id: "security", name: "Segurança", icon: AlertTriangle },
  ]

  const getMetricIcon = (category: string) => {
    switch (category) {
      case "revenue":
        return DollarSign
      case "users":
        return Users
      case "games":
        return Gamepad2
      case "transactions":
        return CreditCard
      case "security":
        return AlertTriangle
      default:
        return Activity
    }
  }

  const formatValue = (value: number, category: string): string => {
    if (category === "revenue" || category === "transactions") {
      return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
    }
    if (category === "security" && value < 1) {
      return `${value.toFixed(2)}%`
    }
    return value.toLocaleString("pt-BR")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Analytics Dashboard</h2>
          <p className="text-slate-300">Métricas em tempo real da plataforma</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button onClick={refreshMetrics} variant="outline" size="sm" disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={() => generateReport("revenue")} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-4">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === category.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{category.name}</span>
            </button>
          )
        })}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredMetrics.map((metric) => {
          const Icon = getMetricIcon(metric.category)
          const isPositive = (metric.changePercentage || 0) >= 0
          const isRevenue = metric.category === "revenue"
          const trendColor = isRevenue
            ? isPositive
              ? "text-emerald-400"
              : "text-red-400"
            : metric.trend === "up"
              ? "text-emerald-400"
              : metric.trend === "down"
                ? "text-red-400"
                : "text-slate-400"

          return (
            <Card key={metric.id} className="bg-slate-800/50 border-slate-600/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-300">{metric.name}</CardTitle>
                  <Icon className="w-4 h-4 text-slate-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-white">{formatValue(metric.value, metric.category)}</div>
                  {metric.changePercentage !== undefined && (
                    <div className="flex items-center space-x-2">
                      {metric.trend === "up" ? (
                        <TrendingUp className={`w-4 h-4 ${trendColor}`} />
                      ) : metric.trend === "down" ? (
                        <TrendingDown className={`w-4 h-4 ${trendColor}`} />
                      ) : (
                        <div className="w-4 h-4" />
                      )}
                      <span className={`text-sm font-medium ${trendColor}`}>
                        {isPositive ? "+" : ""}
                        {metric.changePercentage.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-400">vs período anterior</span>
                    </div>
                  )}
                  <div className="text-xs text-slate-500">
                    Atualizado: {new Date(metric.timestamp).toLocaleString("pt-BR")}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { name: "Relatório de Receita", type: "revenue", icon: DollarSign },
          { name: "Relatório de Usuários", type: "users", icon: Users },
          { name: "Relatório de Jogos", type: "games", icon: Gamepad2 },
          { name: "Relatório de Transações", type: "transactions", icon: CreditCard },
        ].map((report) => {
          const Icon = report.icon
          return (
            <Button
              key={report.type}
              onClick={() => generateReport(report.type)}
              variant="outline"
              className="h-auto p-4 flex-col space-y-2"
            >
              <Icon className="w-6 h-6" />
              <span className="text-sm">{report.name}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
