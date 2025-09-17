import { type NextRequest, NextResponse } from "next/server"
import { analyticsService } from "@/lib/analytics-system"

export async function POST(request: NextRequest) {
  try {
    const { type, startDate, endDate, generatedBy } = await request.json()

    if (!type || !startDate || !endDate || !generatedBy) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: type, startDate, endDate, generatedBy",
        },
        { status: 400 },
      )
    }

    const dateRange = {
      start: new Date(startDate),
      end: new Date(endDate),
    }

    // Validate date range
    if (dateRange.start >= dateRange.end) {
      return NextResponse.json(
        {
          error: "Data de início deve ser anterior à data de fim",
        },
        { status: 400 },
      )
    }

    const report = await analyticsService.generateReport(type, dateRange, generatedBy)

    return NextResponse.json({
      success: true,
      report,
      message: "Relatório gerado com sucesso",
    })
  } catch (error) {
    console.error("Analytics report generation error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reportId = searchParams.get("id")

    if (reportId) {
      const report = analyticsService.getReport(reportId)
      if (!report) {
        return NextResponse.json({ error: "Relatório não encontrado" }, { status: 404 })
      }
      return NextResponse.json({ report })
    }

    const reports = analyticsService.getAllReports()
    return NextResponse.json({ reports })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
