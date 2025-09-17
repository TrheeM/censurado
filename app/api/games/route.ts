import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get("id")
    const category = searchParams.get("category")
    const featured = searchParams.get("featured")

    if (gameId) {
      const game = await db.getGameById(gameId)
      if (!game) {
        return NextResponse.json({ error: "Jogo não encontrado" }, { status: 404 })
      }
      return NextResponse.json({ game })
    }

    if (featured === "true") {
      const games = await db.getFeaturedGames()
      return NextResponse.json({ games })
    }

    if (category) {
      const games = await db.getGamesByCategory(category)
      return NextResponse.json({ games })
    }

    const games = await db.getAllGames()
    return NextResponse.json({ games })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
