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

    const { tournamentId } = await request.json()

    if (!tournamentId) {
      return NextResponse.json({ error: "ID do torneio é obrigatório" }, { status: 400 })
    }

    const success = await BonusManager.joinTournament(decoded.userId, tournamentId)

    if (!success) {
      return NextResponse.json({ error: "Não foi possível participar do torneio" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: "Participação no torneio confirmada!",
    })
  } catch (error) {
    console.error("Erro ao participar do torneio:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
