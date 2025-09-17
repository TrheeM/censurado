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

    const bonus = await BonusManager.grantWelcomeBonus(decoded.userId)

    if (!bonus) {
      return NextResponse.json({ error: "Nenhum bônus de boas-vindas disponível" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      bonus: {
        id: bonus.id,
        amount: bonus.amount,
        wageringRequired: bonus.wageringRequired,
        expiresAt: bonus.expiresAt,
      },
    })
  } catch (error) {
    console.error("Erro ao conceder bônus de boas-vindas:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
