export interface GameProvider {
  id: string
  name: string
  type: "slots" | "live_casino" | "table_games" | "crash" | "sports"
  isActive: boolean
  apiEndpoint: string
  authConfig: {
    apiKey?: string
    secretKey?: string
    operatorId?: string
    currency: string
  }
  supportedFeatures: string[]
  webhookUrl?: string
}

export interface GameLaunchRequest {
  gameId: string
  userId: string
  providerId: string
  mode: "real" | "demo"
  returnUrl?: string
  language?: string
}

export interface GameLaunchResponse {
  success: boolean
  gameUrl?: string
  sessionToken?: string
  error?: string
}

export interface GameResult {
  sessionId: string
  userId: string
  gameId: string
  providerId: string
  betAmount: number
  winAmount: number
  netResult: number
  gameRound: string
  timestamp: Date
  metadata: Record<string, any>
}

class GameProviderService {
  private providers: Map<string, GameProvider> = new Map()

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    // Pragmatic Play Integration
    this.providers.set("pragmatic_play", {
      id: "pragmatic_play",
      name: "Pragmatic Play",
      type: "slots",
      isActive: true,
      apiEndpoint: "https://api.pragmaticplay.net",
      authConfig: {
        operatorId: process.env.PRAGMATIC_OPERATOR_ID || "nextbet",
        secretKey: process.env.PRAGMATIC_SECRET_KEY || "demo_secret",
        currency: "BRL",
      },
      supportedFeatures: ["real_money", "demo", "mobile", "desktop", "tournaments"],
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/pragmatic`,
    })

    // Evolution Gaming Integration
    this.providers.set("evolution", {
      id: "evolution",
      name: "Evolution Gaming",
      type: "live_casino",
      isActive: true,
      apiEndpoint: "https://api.evolutiongaming.com",
      authConfig: {
        operatorId: process.env.EVOLUTION_OPERATOR_ID || "nextbet",
        apiKey: process.env.EVOLUTION_API_KEY || "demo_key",
        currency: "BRL",
      },
      supportedFeatures: ["live_dealers", "mobile", "desktop", "chat"],
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/evolution`,
    })

    // Play'n GO Integration
    this.providers.set("playngo", {
      id: "playngo",
      name: "Play'n GO",
      type: "slots",
      isActive: true,
      apiEndpoint: "https://api.playngo.com",
      authConfig: {
        operatorId: process.env.PLAYNGO_OPERATOR_ID || "nextbet",
        secretKey: process.env.PLAYNGO_SECRET_KEY || "demo_secret",
        currency: "BRL",
      },
      supportedFeatures: ["real_money", "demo", "mobile", "desktop", "bonus_buy"],
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/playngo`,
    })

    // NetEnt Integration
    this.providers.set("netent", {
      id: "netent",
      name: "NetEnt",
      type: "slots",
      isActive: true,
      apiEndpoint: "https://api.netent.com",
      authConfig: {
        operatorId: process.env.NETENT_OPERATOR_ID || "nextbet",
        apiKey: process.env.NETENT_API_KEY || "demo_key",
        currency: "BRL",
      },
      supportedFeatures: ["real_money", "demo", "mobile", "desktop", "jackpots"],
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/netent`,
    })

    // Spribe (Crash Games) Integration
    this.providers.set("spribe", {
      id: "spribe",
      name: "Spribe",
      type: "crash",
      isActive: true,
      apiEndpoint: "https://api.spribe.co",
      authConfig: {
        operatorId: process.env.SPRIBE_OPERATOR_ID || "nextbet",
        apiKey: process.env.SPRIBE_API_KEY || "demo_key",
        currency: "BRL",
      },
      supportedFeatures: ["crash_games", "provably_fair", "mobile", "desktop"],
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/spribe`,
    })
  }

  async launchGame(request: GameLaunchRequest): Promise<GameLaunchResponse> {
    try {
      const provider = this.providers.get(request.providerId)
      if (!provider || !provider.isActive) {
        return {
          success: false,
          error: "Provedor de jogos não disponível",
        }
      }

      // Generate session token
      const sessionToken = this.generateSessionToken(request.userId, request.gameId)

      // Build game URL based on provider
      const gameUrl = await this.buildGameUrl(provider, request, sessionToken)

      return {
        success: true,
        gameUrl,
        sessionToken,
      }
    } catch (error) {
      return {
        success: false,
        error: "Erro ao iniciar jogo",
      }
    }
  }

  private generateSessionToken(userId: string, gameId: string): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substr(2, 9)
    return `${userId}_${gameId}_${timestamp}_${random}`
  }

  private async buildGameUrl(
    provider: GameProvider,
    request: GameLaunchRequest,
    sessionToken: string,
  ): Promise<string> {
    const baseUrl = provider.apiEndpoint
    const params = new URLSearchParams({
      game: request.gameId,
      user: request.userId,
      session: sessionToken,
      mode: request.mode,
      currency: provider.authConfig.currency,
      language: request.language || "pt",
      operator: provider.authConfig.operatorId || "",
      return_url: request.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/games`,
    })

    // Provider-specific URL building
    switch (provider.id) {
      case "pragmatic_play":
        return `${baseUrl}/gs2c/openGame.do?${params.toString()}`

      case "evolution":
        return `${baseUrl}/frontend/evo/r2/#${params.toString()}`

      case "playngo":
        return `${baseUrl}/casino/ContainerLauncher?${params.toString()}`

      case "netent":
        return `${baseUrl}/game/${request.gameId}?${params.toString()}`

      case "spribe":
        return `${baseUrl}/launch?${params.toString()}`

      default:
        return `${baseUrl}/game?${params.toString()}`
    }
  }

  async validateSession(sessionToken: string, providerId: string): Promise<boolean> {
    // Implement session validation logic
    const provider = this.providers.get(providerId)
    if (!provider) return false

    // For demo purposes, validate token format
    const parts = sessionToken.split("_")
    return parts.length === 4 && parts[0] && parts[1] && parts[2] && parts[3]
  }

  async processGameResult(result: GameResult): Promise<boolean> {
    try {
      // Update user balance
      const { db } = await import("./database")
      const user = await db.getUserById(result.userId)
      if (!user) return false

      // Create transaction record
      await db.createTransaction({
        userId: result.userId,
        type: result.netResult >= 0 ? "win" : "bet",
        amount: Math.abs(result.netResult),
        currency: "BRL",
        status: "completed",
        paymentMethod: "game_balance",
        paymentProvider: result.providerId,
        externalTransactionId: result.gameRound,
        description: `Jogo ${result.gameId} - ${result.netResult >= 0 ? "Ganho" : "Aposta"}`,
        metadata: {
          gameId: result.gameId,
          sessionId: result.sessionId,
          betAmount: result.betAmount,
          winAmount: result.winAmount,
        },
        completedAt: new Date(),
      })

      // Update user balance
      await db.updateUser(result.userId, {
        balance: user.balance + result.netResult,
      })

      return true
    } catch (error) {
      console.error("Error processing game result:", error)
      return false
    }
  }

  getActiveProviders(): GameProvider[] {
    return Array.from(this.providers.values()).filter((p) => p.isActive)
  }

  getProviderById(id: string): GameProvider | null {
    return this.providers.get(id) || null
  }

  async getProviderGames(providerId: string): Promise<any[]> {
    const provider = this.providers.get(providerId)
    if (!provider) return []

    // Mock game data - in production, fetch from provider API
    const mockGames = {
      pragmatic_play: [
        {
          id: "vs20olympgate",
          name: "Gates of Olympus",
          category: "slots",
          rtp: 96.5,
          volatility: "high",
          minBet: 0.2,
          maxBet: 125.0,
          thumbnailUrl: "/games/gates-of-olympus.jpg",
        },
        {
          id: "vs20doghouse",
          name: "The Dog House",
          category: "slots",
          rtp: 96.51,
          volatility: "high",
          minBet: 0.2,
          maxBet: 125.0,
          thumbnailUrl: "/games/dog-house.jpg",
        },
      ],
      evolution: [
        {
          id: "lightning_roulette",
          name: "Lightning Roulette",
          category: "live_casino",
          rtp: 97.3,
          minBet: 1.0,
          maxBet: 5000.0,
          thumbnailUrl: "/games/lightning-roulette.jpg",
        },
        {
          id: "crazy_time",
          name: "Crazy Time",
          category: "live_casino",
          rtp: 96.08,
          minBet: 0.1,
          maxBet: 2500.0,
          thumbnailUrl: "/games/crazy-time.jpg",
        },
      ],
      spribe: [
        {
          id: "aviator",
          name: "Aviator",
          category: "crash",
          rtp: 97.0,
          minBet: 1.0,
          maxBet: 100.0,
          thumbnailUrl: "/games/aviator.jpg",
        },
      ],
    }

    return mockGames[providerId as keyof typeof mockGames] || []
  }
}

export const gameProviderService = new GameProviderService()
