import { type NextRequest, NextResponse } from "next/server"
import { BonusManager } from "@/lib/bonus-system"
import { verifyToken } from "@/lib/security-system"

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

    const vipLevel = await BonusManager.getUserVIPLevel(decoded.userId)

    return NextResponse.json({
      success: true,
      vipLevel,
    })
  } catch (error) {
    console.error("Erro ao obter nível VIP:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
