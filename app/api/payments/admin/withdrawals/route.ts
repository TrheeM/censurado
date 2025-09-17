import { type NextRequest, NextResponse } from "next/server"
import { advancedPaymentSystem } from "@/lib/advanced-payment-system"

export async function PUT(request: NextRequest) {
  try {
    const { withdrawalId, action, reason } = await request.json()

    // Validate required fields
    if (!withdrawalId || !action) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: withdrawalId, action",
        },
        { status: 400 },
      )
    }

    // Validate action
    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        {
          error: 'Ação deve ser "approve" ou "reject"',
        },
        { status: 400 },
      )
    }

    // Process withdrawal
    const success = await advancedPaymentSystem.processWithdrawal(withdrawalId, action, reason)

    if (success) {
      return NextResponse.json({
        success: true,
        message: `Saque ${action === "approve" ? "aprovado" : "rejeitado"} com sucesso`,
      })
    } else {
      return NextResponse.json(
        {
          error: "Falha ao processar saque",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Admin withdrawal processing error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

// Get pending withdrawals for admin review
export async function GET() {
  try {
    const allWithdrawals = advancedPaymentSystem.getAllWithdrawals()
    const pendingWithdrawals = allWithdrawals.filter((w) => w.status === "pending")

    return NextResponse.json({
      withdrawals: pendingWithdrawals,
      count: pendingWithdrawals.length,
    })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
