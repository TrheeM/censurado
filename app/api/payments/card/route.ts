import { type NextRequest, NextResponse } from "next/server"
import { EnhancedPaymentSystem } from "@/lib/enhanced-payment-system"
import { verifyToken } from "@/lib/security-system"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Token não fornecido" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { amount, cardData, gateway } = await request.json()

    if (!amount || !cardData) {
      return NextResponse.json({ error: "Dados incompletos" }, { status: 400 })
    }

    const payment = await EnhancedPaymentSystem.processCardPayment(decoded.userId, amount, cardData, gateway)

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        transactionId: payment.transactionId,
      },
    })
  } catch (error) {
    console.error("Erro no pagamento com cartão:", error)
    return NextResponse.json({ error: error.message || "Erro interno do servidor" }, { status: 500 })
  }
}
