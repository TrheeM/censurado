import { type NextRequest, NextResponse } from "next/server"
import { PixPaymentSystem } from "@/lib/pix-payment"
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

    const { amount } = await request.json()

    if (!amount || amount < 10) {
      return NextResponse.json({ error: "Valor mínimo de R$ 10,00" }, { status: 400 })
    }

    if (amount > 50000) {
      return NextResponse.json({ error: "Valor máximo de R$ 50.000,00" }, { status: 400 })
    }

    const pixPayment = await PixPaymentSystem.createPixPayment(decoded.userId, amount)

    return NextResponse.json({
      success: true,
      payment: {
        id: pixPayment.id,
        amount: pixPayment.amount,
        pixKey: pixPayment.pixKey,
        qrCode: pixPayment.qrCode,
        pixCopyPaste: pixPayment.pixCopyPaste,
        expiresAt: pixPayment.expiresAt,
      },
    })
  } catch (error) {
    console.error("Erro ao criar pagamento PIX:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Token não fornecido" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get("id")

    if (!paymentId) {
      return NextResponse.json({ error: "ID do pagamento é obrigatório" }, { status: 400 })
    }

    const isCompleted = await PixPaymentSystem.verifyPixPayment(paymentId)

    return NextResponse.json({
      success: true,
      completed: isCompleted,
    })
  } catch (error) {
    console.error("Erro ao verificar pagamento PIX:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
