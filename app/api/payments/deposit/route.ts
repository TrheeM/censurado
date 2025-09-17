import { type NextRequest, NextResponse } from "next/server"
import { advancedPaymentSystem } from "@/lib/advanced-payment-system"

export async function POST(request: NextRequest) {
  try {
    const { userId, amount, currency = "BRL", gatewayId, paymentMethod, metadata } = await request.json()

    // Validate required fields
    if (!userId || !amount || !gatewayId) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: userId, amount, gatewayId",
        },
        { status: 400 },
      )
    }

    // Validate amount
    if (amount <= 0) {
      return NextResponse.json(
        {
          error: "Valor deve ser maior que zero",
        },
        { status: 400 },
      )
    }

    // Process deposit
    const result = await advancedPaymentSystem.processDeposit({
      userId,
      amount: Number.parseFloat(amount),
      currency,
      gatewayId,
      paymentMethod,
      metadata,
    })

    if (result.success) {
      return NextResponse.json(
        {
          success: true,
          transactionId: result.transactionId,
          paymentUrl: result.paymentUrl,
          qrCode: result.qrCode,
          pixKey: result.pixKey,
          fees: result.fees,
          netAmount: result.netAmount,
          message: "Depósito iniciado com sucesso",
        },
        { status: 201 },
      )
    } else {
      return NextResponse.json(
        {
          error: result.error,
          fees: result.fees,
          netAmount: result.netAmount,
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Deposit API error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

// Get available payment gateways
export async function GET() {
  try {
    const gateways = advancedPaymentSystem.getActiveGateways()

    // Remove sensitive config data
    const publicGateways = gateways.map((gateway) => ({
      id: gateway.id,
      name: gateway.name,
      type: gateway.type,
      supportedCurrencies: gateway.supportedCurrencies,
      fees: gateway.fees,
      limits: gateway.limits,
      processingTime: gateway.processingTime,
    }))

    return NextResponse.json({ gateways: publicGateways })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
