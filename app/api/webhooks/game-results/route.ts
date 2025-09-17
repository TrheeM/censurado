import { type NextRequest, NextResponse } from "next/server"
import { gameProviderService } from "@/lib/game-providers"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-signature")
    const providerId = request.headers.get("x-provider-id")

    if (!providerId) {
      return NextResponse.json({ error: "Provider ID required" }, { status: 400 })
    }

    // Verify webhook signature (implement based on provider requirements)
    if (!verifyWebhookSignature(body, signature, providerId)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const data = JSON.parse(body)

    // Process game result based on provider format
    const gameResult = parseGameResult(data, providerId)

    if (gameResult) {
      const success = await gameProviderService.processGameResult(gameResult)

      if (success) {
        return NextResponse.json({ status: "success" })
      } else {
        return NextResponse.json({ error: "Failed to process result" }, { status: 500 })
      }
    }

    return NextResponse.json({ error: "Invalid game result data" }, { status: 400 })
  } catch (error) {
    console.error("Webhook processing error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function verifyWebhookSignature(body: string, signature: string | null, providerId: string): boolean {
  if (!signature) return false

  // Get provider secret key
  const secretKey = getProviderSecretKey(providerId)
  if (!secretKey) return false

  // Calculate expected signature
  const expectedSignature = crypto.createHmac("sha256", secretKey).update(body).digest("hex")

  return signature === expectedSignature
}

function getProviderSecretKey(providerId: string): string | null {
  const secrets: Record<string, string> = {
    pragmatic_play: process.env.PRAGMATIC_WEBHOOK_SECRET || "",
    evolution: process.env.EVOLUTION_WEBHOOK_SECRET || "",
    playngo: process.env.PLAYNGO_WEBHOOK_SECRET || "",
    netent: process.env.NETENT_WEBHOOK_SECRET || "",
    spribe: process.env.SPRIBE_WEBHOOK_SECRET || "",
  }

  return secrets[providerId] || null
}

function parseGameResult(data: any, providerId: string): any {
  // Parse game result based on provider format
  switch (providerId) {
    case "pragmatic_play":
      return {
        sessionId: data.sessionId,
        userId: data.userId,
        gameId: data.gameId,
        providerId,
        betAmount: Number.parseFloat(data.betAmount),
        winAmount: Number.parseFloat(data.winAmount),
        netResult: Number.parseFloat(data.winAmount) - Number.parseFloat(data.betAmount),
        gameRound: data.roundId,
        timestamp: new Date(data.timestamp),
        metadata: data,
      }

    case "evolution":
      return {
        sessionId: data.sid,
        userId: data.uid,
        gameId: data.game,
        providerId,
        betAmount: Number.parseFloat(data.bet),
        winAmount: Number.parseFloat(data.win),
        netResult: Number.parseFloat(data.win) - Number.parseFloat(data.bet),
        gameRound: data.rid,
        timestamp: new Date(data.ts),
        metadata: data,
      }

    default:
      return null
  }
}
