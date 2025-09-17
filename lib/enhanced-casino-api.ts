import { createHash, createHmac } from "crypto"

export interface GameProvider {
  id: string
  name: string
  apiUrl: string
  operatorId: string
  secretKey: string
  webhookSecret: string
  supportedGames: string[]
  isActive: boolean
}

export interface GameSession {
  id: string
  userId: string
  gameId: string
  provider: string
  balance: number
  currency: string
  language: string
  returnUrl: string
  lobbyUrl: string
  createdAt: Date
  expiresAt: Date
  status: "active" | "expired" | "closed"
}

export interface GameResult {
  sessionId: string
  gameId: string
  userId: string
  betAmount: number
  winAmount: number
  balanceBefore: number
  balanceAfter: number
  gameRound: string
  timestamp: Date
  transactionId: string
  gameData: any
}

export class CasinoAPI {
  private providers: Map<string, GameProvider> = new Map()

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    // Pragmatic Play
    this.providers.set("pragmatic", {
      id: "pragmatic",
      name: "Pragmatic Play",
      apiUrl: "https://api.pragmaticplay.net",
      operatorId: process.env.PRAGMATIC_OPERATOR_ID || "",
      secretKey: process.env.PRAGMATIC_SECRET_KEY || "",
      webhookSecret: process.env.PRAGMATIC_WEBHOOK_SECRET || "",
      supportedGames: ["gates-of-olympus", "sweet-bonanza", "the-dog-house"],
      isActive: true,
    })

    // Evolution Gaming
    this.providers.set("evolution", {
      id: "evolution",
      name: "Evolution Gaming",
      apiUrl: "https://api.evolutiongaming.com",
      operatorId: process.env.EVOLUTION_OPERATOR_ID || "",
      secretKey: process.env.EVOLUTION_API_KEY || "",
      webhookSecret: process.env.EVOLUTION_WEBHOOK_SECRET || "",
      supportedGames: ["lightning-roulette", "crazy-time", "monopoly-live"],
      isActive: true,
    })

    // Spribe (Crash games)
    this.providers.set("spribe", {
      id: "spribe",
      name: "Spribe",
      apiUrl: "https://api.spribe.co",
      operatorId: process.env.SPRIBE_OPERATOR_ID || "",
      secretKey: process.env.SPRIBE_API_KEY || "",
      webhookSecret: process.env.SPRIBE_WEBHOOK_SECRET || "",
      supportedGames: ["aviator", "mines", "plinko"],
      isActive: true,
    })

    // Play'n GO
    this.providers.set("playngo", {
      id: "playngo",
      name: "Play'n GO",
      apiUrl: "https://api.playngo.com",
      operatorId: process.env.PLAYNGO_OPERATOR_ID || "",
      secretKey: process.env.PLAYNGO_SECRET_KEY || "",
      webhookSecret: process.env.PLAYNGO_WEBHOOK_SECRET || "",
      supportedGames: ["book-of-dead", "reactoonz", "fire-joker"],
      isActive: true,
    })

    // NetEnt
    this.providers.set("netent", {
      id: "netent",
      name: "NetEnt",
      apiUrl: "https://api.netent.com",
      operatorId: process.env.NETENT_OPERATOR_ID || "",
      secretKey: process.env.NETENT_API_KEY || "",
      webhookSecret: process.env.NETENT_WEBHOOK_SECRET || "",
      supportedGames: ["starburst", "gonzo-quest", "dead-or-alive"],
      isActive: true,
    })
  }

  // Launch game session
  async launchGame(
    gameId: string,
    userId: string,
    provider: string,
    options: {
      balance: number
      currency?: string
      language?: string
      returnUrl?: string
      lobbyUrl?: string
    },
  ): Promise<{ gameUrl: string; sessionId: string }> {
    const gameProvider = this.providers.get(provider)
    if (!gameProvider) {
      throw new Error(`Provider ${provider} not found`)
    }

    const sessionId = `session_${Date.now()}_${userId}`
    const timestamp = Math.floor(Date.now() / 1000)

    // Create game session
    const session: GameSession = {
      id: sessionId,
      userId,
      gameId,
      provider,
      balance: options.balance,
      currency: options.currency || "BRL",
      language: options.language || "pt",
      returnUrl: options.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/games`,
      lobbyUrl: options.lobbyUrl || `${process.env.NEXT_PUBLIC_APP_URL}/games`,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      status: "active",
    }

    let gameUrl: string

    switch (provider) {
      case "pragmatic":
        gameUrl = await this.launchPragmaticGame(gameProvider, session)
        break
      case "evolution":
        gameUrl = await this.launchEvolutionGame(gameProvider, session)
        break
      case "spribe":
        gameUrl = await this.launchSpribeGame(gameProvider, session)
        break
      case "playngo":
        gameUrl = await this.launchPlaynGoGame(gameProvider, session)
        break
      case "netent":
        gameUrl = await this.launchNetEntGame(gameProvider, session)
        break
      default:
        throw new Error(`Provider ${provider} not implemented`)
    }

    return { gameUrl, sessionId }
  }

  private async launchPragmaticGame(provider: GameProvider, session: GameSession): Promise<string> {
    const params = {
      operatorId: provider.operatorId,
      gameId: session.gameId,
      userId: session.userId,
      sessionId: session.id,
      currency: session.currency,
      language: session.language,
      returnUrl: session.returnUrl,
      lobbyUrl: session.lobbyUrl,
      timestamp: Math.floor(Date.now() / 1000),
    }

    // Generate signature
    const signature = this.generatePragmaticSignature(params, provider.secretKey)

    const queryString = new URLSearchParams({
      ...params,
      signature,
      timestamp: params.timestamp.toString(),
    }).toString()

    return `${provider.apiUrl}/game/launch?${queryString}`
  }

  private async launchEvolutionGame(provider: GameProvider, session: GameSession): Promise<string> {
    const authToken = await this.getEvolutionAuthToken(provider)

    const launchData = {
      userId: session.userId,
      gameId: session.gameId,
      sessionId: session.id,
      currency: session.currency,
      language: session.language,
      returnUrl: session.returnUrl,
      balance: session.balance,
    }

    const response = await fetch(`${provider.apiUrl}/game/launch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(launchData),
    })

    const result = await response.json()
    return result.gameUrl
  }

  private async launchSpribeGame(provider: GameProvider, session: GameSession): Promise<string> {
    const params = {
      operator_id: provider.operatorId,
      game_id: session.gameId,
      user_id: session.userId,
      session_id: session.id,
      currency: session.currency,
      language: session.language,
      return_url: session.returnUrl,
      timestamp: Math.floor(Date.now() / 1000),
    }

    const signature = this.generateSpribeSignature(params, provider.secretKey)

    return `${provider.apiUrl}/game/launch?${new URLSearchParams({
      ...params,
      signature,
      timestamp: params.timestamp.toString(),
    }).toString()}`
  }

  private async launchPlaynGoGame(provider: GameProvider, session: GameSession): Promise<string> {
    const requestData = {
      operatorId: provider.operatorId,
      gameId: session.gameId,
      userId: session.userId,
      sessionId: session.id,
      currency: session.currency,
      language: session.language,
      returnUrl: session.returnUrl,
      timestamp: Date.now(),
    }

    const signature = this.generatePlaynGoSignature(requestData, provider.secretKey)

    const response = await fetch(`${provider.apiUrl}/game/launch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Signature": signature,
      },
      body: JSON.stringify(requestData),
    })

    const result = await response.json()
    return result.gameUrl
  }

  private async launchNetEntGame(provider: GameProvider, session: GameSession): Promise<string> {
    const launchParams = {
      operator: provider.operatorId,
      game: session.gameId,
      player: session.userId,
      session: session.id,
      currency: session.currency,
      lang: session.language,
      returnurl: session.returnUrl,
      timestamp: Math.floor(Date.now() / 1000),
    }

    const signature = this.generateNetEntSignature(launchParams, provider.secretKey)

    return `${provider.apiUrl}/game?${new URLSearchParams({
      ...launchParams,
      signature,
      timestamp: launchParams.timestamp.toString(),
    }).toString()}`
  }

  // Signature generation methods
  private generatePragmaticSignature(params: any, secretKey: string): string {
    const sortedKeys = Object.keys(params).sort()
    const signatureString = sortedKeys.map((key) => `${key}=${params[key]}`).join("&")
    return createHmac("sha256", secretKey).update(signatureString).digest("hex")
  }

  private generateSpribeSignature(params: any, secretKey: string): string {
    const signatureString = Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join("&")
    return createHash("md5")
      .update(signatureString + secretKey)
      .digest("hex")
  }

  private generatePlaynGoSignature(data: any, secretKey: string): string {
    const jsonString = JSON.stringify(data)
    return createHmac("sha256", secretKey).update(jsonString).digest("hex")
  }

  private generateNetEntSignature(params: any, secretKey: string): string {
    const signatureString = Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join("&")
    return createHmac("sha1", secretKey).update(signatureString).digest("hex")
  }

  private async getEvolutionAuthToken(provider: GameProvider): Promise<string> {
    const response = await fetch(`${provider.apiUrl}/auth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        operatorId: provider.operatorId,
        apiKey: provider.secretKey,
      }),
    })

    const result = await response.json()
    return result.token
  }

  // Webhook validation
  validateWebhook(provider: string, signature: string, payload: string): boolean {
    const gameProvider = this.providers.get(provider)
    if (!gameProvider) return false

    const expectedSignature = createHmac("sha256", gameProvider.webhookSecret).update(payload).digest("hex")

    return signature === expectedSignature
  }

  // Process game result
  async processGameResult(result: GameResult): Promise<void> {
    // Update user balance
    // Log transaction
    // Update game statistics
    // Trigger notifications if big win
    console.log("Processing game result:", result)
  }

  // Get game list from provider
  async getGameList(provider: string): Promise<any[]> {
    const gameProvider = this.providers.get(provider)
    if (!gameProvider) return []

    try {
      const response = await fetch(`${gameProvider.apiUrl}/games`, {
        headers: {
          Authorization: `Bearer ${gameProvider.secretKey}`,
        },
      })

      return await response.json()
    } catch (error) {
      console.error(`Error fetching games from ${provider}:`, error)
      return []
    }
  }

  // Get provider status
  getProviderStatus(provider: string): boolean {
    const gameProvider = this.providers.get(provider)
    return gameProvider?.isActive || false
  }

  // Get all active providers
  getActiveProviders(): GameProvider[] {
    return Array.from(this.providers.values()).filter((p) => p.isActive)
  }
}

export const casinoAPI = new CasinoAPI()
