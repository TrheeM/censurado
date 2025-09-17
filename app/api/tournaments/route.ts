import { type NextRequest, NextResponse } from "next/server"
import { BonusManager } from "@/lib/bonus-system"
import { verifyToken } from "@/lib/security-system"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const tournaments = await db.query("SELECT * FROM tournaments WHERE status IN (?, ?) ORDER BY start_date ASC", [
      "upcoming",
      "active",
    ])

    return NextResponse.json({
      success: true,
      tournaments,
    })
  } catch (error) {
    console.error("Erro ao listar torneios:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Token não fornecido" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const tournament = await request.json()

    const tournamentId = await BonusManager.createTournament(tournament)

    return NextResponse.json({
      success: true,
      tournamentId,
      message: "Torneio criado com sucesso!",
    })
  } catch (error) {
    console.error("Erro ao criar torneio:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
