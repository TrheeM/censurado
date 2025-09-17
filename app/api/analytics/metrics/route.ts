import { type NextRequest, NextResponse } from "next/server"
import { analyticsService } from "@/lib/analytics-system"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const metricId = searchParams.get("id")

    if (metricId) {
      const metric = analyticsService.getMetric(metricId)
      if (!metric) {
        return NextResponse.json({ error: "Métrica não encontrada" }, { status: 404 })
      }
      return NextResponse.json({ metric })
    }

    if (category) {
      const metrics = analyticsService.getMetricsByCategory(category)
      return NextResponse.json({ metrics })
    }

    const metrics = analyticsService.getAllMetrics()
    return NextResponse.json({ metrics })
  } catch (error) {
    console.error("Analytics metrics API error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

// Force metrics update
export async function POST() {
  try {
    await analyticsService.updateAllMetrics()
    return NextResponse.json({
      success: true,
      message: "Métricas atualizadas com sucesso",
    })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
