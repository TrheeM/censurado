import { type NextRequest, NextResponse } from "next/server"
import { gameProviderService } from "@/lib/game-providers"
import { db } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { gameId, userId, providerId, mode = "real", language = "pt" } = await request.json()

    // Validate required fields
    if (!gameId || !userId || !providerId) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: gameId, userId, providerId",
        },
        { status: 400 },
      )
    }

    // Validate user exists
    const user = await db.getUserById(userId)
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    // Check user balance for real money games
    if (mode === "real" && user.balance <= 0) {
      return NextResponse.json(
        {
          error: "Saldo insuficiente para jogar com dinheiro real",
        },
        { status: 400 },
      )
    }

    // Launch game
    const launchResult = await gameProviderService.launchGame({
      gameId,
      userId,
      providerId,
      mode,
      language,
      returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/games`,
    })

    if (!launchResult.success) {
      return NextResponse.json({ error: launchResult.error }, { status: 400 })
    }

    // Create game session record
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // In a real implementation, you would store this in the database
    // For now, we'll return the launch data

    return NextResponse.json({
      success: true,
      gameUrl: launchResult.gameUrl,
      sessionToken: launchResult.sessionToken,
      sessionId,
    })
  } catch (error) {
    console.error("Game launch error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
