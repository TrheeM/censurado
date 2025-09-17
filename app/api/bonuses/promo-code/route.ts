import { type NextRequest, NextResponse } from "next/server"
import { BonusManager } from "@/lib/bonus-system"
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

    const { promoCode } = await request.json()

    if (!promoCode) {
      return NextResponse.json({ error: "Código promocional é obrigatório" }, { status: 400 })
    }

    const bonus = await BonusManager.applyPromoCode(decoded.userId, promoCode)

    if (!bonus) {
      return NextResponse.json({ error: "Código promocional inválido ou já utilizado" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: "Código promocional aplicado com sucesso!",
      bonus: {
        id: bonus.id,
        amount: bonus.amount,
        wageringRequired: bonus.wageringRequired,
        expiresAt: bonus.expiresAt,
      },
    })
  } catch (error) {
    console.error("Erro ao aplicar código promocional:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
