import { type NextRequest, NextResponse } from "next/server"
import { rngService } from "@/lib/rng-service"
import { db } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { gameType, userId, betAmount, clientSeed, gameParams } = await request.json()

    // Validate required fields
    if (!gameType || !userId || !betAmount) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: gameType, userId, betAmount",
        },
        { status: 400 },
      )
    }

    // Validate user and balance
    const user = await db.getUserById(userId)
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    if (user.balance < betAmount) {
      return NextResponse.json({ error: "Saldo insuficiente" }, { status: 400 })
    }

    // Set client seed if provided
    if (clientSeed) {
      rngService.setClientSeed(clientSeed)
    }

    let gameOutcome
    let winAmount = 0

    // Generate game outcome based on type
    switch (gameType) {
      case "crash":
        gameOutcome = rngService.generateCrashMultiplier(clientSeed)
        // For crash, win amount depends on when player cashes out (handled separately)
        break

      case "mines":
        const minesCount = gameParams?.minesCount || 3
        gameOutcome = rngService.generateMinesField(minesCount, 25, clientSeed)
        // For mines, win amount depends on how many safe spots player reveals
        break

      case "plinko":
        const rows = gameParams?.rows || 16
        gameOutcome = rngService.generatePlinkoPath(rows, clientSeed)
        winAmount = betAmount * gameOutcome.multiplier!
        break

      case "dice":
        const sides = gameParams?.sides || 6
        const prediction = gameParams?.prediction
        gameOutcome = rngService.generateDiceRoll(sides, clientSeed)

        // Check if prediction matches
        if (prediction && gameOutcome.result.roll === prediction) {
          winAmount = betAmount * sides * 0.95 // 5% house edge
        }
        break

      default:
        return NextResponse.json({ error: "Tipo de jogo não suportado" }, { status: 400 })
    }

    // Create bet transaction
    await db.createTransaction({
      userId,
      type: "bet",
      amount: betAmount,
      currency: "BRL",
      status: "completed",
      paymentMethod: "game_balance",
      paymentProvider: "internal_rng",
      description: `Aposta ${gameType}`,
      metadata: {
        gameType,
        gameOutcome,
        rngResults: gameOutcome.rngResults,
      },
      completedAt: new Date(),
    })

    // Create win transaction if applicable
    if (winAmount > 0) {
      await db.createTransaction({
        userId,
        type: "win",
        amount: winAmount,
        currency: "BRL",
        status: "completed",
        paymentMethod: "game_balance",
        paymentProvider: "internal_rng",
        description: `Ganho ${gameType}`,
        metadata: {
          gameType,
          gameOutcome,
          betAmount,
        },
        completedAt: new Date(),
      })
    }

    // Update user balance
    const newBalance = user.balance - betAmount + winAmount
    await db.updateUser(userId, { balance: newBalance })

    return NextResponse.json({
      success: true,
      gameOutcome,
      betAmount,
      winAmount,
      newBalance,
      seeds: rngService.getCurrentSeeds(),
    })
  } catch (error) {
    console.error("RNG game error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

// Get current RNG seeds for transparency
export async function GET() {
  try {
    const seeds = rngService.getCurrentSeeds()
    return NextResponse.json({ seeds })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
