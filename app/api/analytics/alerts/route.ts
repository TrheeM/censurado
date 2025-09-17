import { type NextRequest, NextResponse } from "next/server"
import { analyticsService } from "@/lib/analytics-system"

export async function GET() {
  try {
    const alertRules = analyticsService.getAlertRules()
    return NextResponse.json({ alertRules })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const alertRule = await request.json()

    // Validate required fields
    const requiredFields = ["name", "metric", "condition", "threshold", "recipients"]
    for (const field of requiredFields) {
      if (!alertRule[field]) {
        return NextResponse.json(
          {
            error: `Campo obrigatório: ${field}`,
          },
          { status: 400 },
        )
      }
    }

    // Validate condition
    const validConditions = ["greater_than", "less_than", "equals", "percentage_change"]
    if (!validConditions.includes(alertRule.condition)) {
      return NextResponse.json(
        {
          error: "Condição inválida",
        },
        { status: 400 },
      )
    }

    const alertId = await analyticsService.createAlertRule({
      ...alertRule,
      isActive: alertRule.isActive !== false, // Default to true
    })

    return NextResponse.json({
      success: true,
      alertId,
      message: "Regra de alerta criada com sucesso",
    })
  } catch (error) {
    console.error("Alert rule creation error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json(
        {
          error: "ID da regra é obrigatório",
        },
        { status: 400 },
      )
    }

    const success = analyticsService.updateAlertRule(id, updates)

    if (success) {
      return NextResponse.json({
        success: true,
        message: "Regra de alerta atualizada com sucesso",
      })
    } else {
      return NextResponse.json(
        {
          error: "Regra de alerta não encontrada",
        },
        { status: 404 },
      )
    }
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        {
          error: "ID da regra é obrigatório",
        },
        { status: 400 },
      )
    }

    const success = analyticsService.deleteAlertRule(id)

    if (success) {
      return NextResponse.json({
        success: true,
        message: "Regra de alerta removida com sucesso",
      })
    } else {
      return NextResponse.json(
        {
          error: "Regra de alerta não encontrada",
        },
        { status: 404 },
      )
    }
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
