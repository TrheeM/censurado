export interface User {
  id: string
  email: string
  name: string
  cpf: string
  phone: string
  role: "user" | "admin" | "agent"
  balance: number
  totalDeposits: number
  totalWithdrawals: number
  totalBonus: number
  kycStatus: "pending" | "approved" | "rejected"
  kycDocuments: KYCDocument[]
  paymentMethods: PaymentMethod[]
  createdAt: Date
  updatedAt: Date
  lastLogin: Date
  isActive: boolean
  vipLevel: number
  referralCode: string
  referredBy?: string
}

export interface KYCDocument {
  id: string
  userId: string
  type: "cpf" | "rg" | "cnh" | "passport" | "selfie" | "address_proof"
  documentUrl: string
  status: "pending" | "approved" | "rejected"
  rejectionReason?: string
  uploadedAt: Date
  reviewedAt?: Date
  reviewedBy?: string
}

export interface PaymentMethod {
  id: string
  userId: string
  type: "pix" | "credit_card" | "debit_card" | "bank_transfer" | "crypto"
  details: {
    pix?: { key: string; keyType: "cpf" | "email" | "phone" | "random" }
    card?: {
      lastFour: string
      brand: string
      expiryMonth: number
      expiryYear: number
      holderName: string
    }
    crypto?: { address: string; currency: string }
  }
  isDefault: boolean
  isActive: boolean
  createdAt: Date
}

export interface Transaction {
  id: string
  userId: string
  type: "deposit" | "withdrawal" | "bet" | "win" | "bonus" | "refund"
  amount: number
  currency: string
  status: "pending" | "processing" | "completed" | "failed" | "cancelled"
  paymentMethod: string
  paymentProvider: string
  externalTransactionId?: string
  description: string
  metadata: Record<string, any>
  createdAt: Date
  completedAt?: Date
  failureReason?: string
}

export interface Game {
  id: string
  providerId: string
  name: string
  category: string
  subcategory?: string
  rtp: number
  volatility: "low" | "medium" | "high"
  minBet: number
  maxBet: number
  jackpot?: number
  isActive: boolean
  isFeatured: boolean
  thumbnailUrl: string
  gameUrl: string
  demoUrl?: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

export interface GameSession {
  id: string
  userId: string
  gameId: string
  providerId: string
  sessionToken: string
  startTime: Date
  endTime?: Date
  totalBets: number
  totalWins: number
  netResult: number
  isActive: boolean
}

export interface Bonus {
  id: string
  name: string
  type: "welcome" | "deposit" | "cashback" | "free_spins" | "loyalty" | "referral"
  amount: number
  percentage?: number
  minDeposit?: number
  maxBonus?: number
  wageringRequirement: number
  validDays: number
  isActive: boolean
  conditions: string[]
  createdAt: Date
  expiresAt?: Date
}

export interface UserBonus {
  id: string
  userId: string
  bonusId: string
  amount: number
  wageringRequired: number
  wageringCompleted: number
  status: "active" | "completed" | "expired" | "cancelled"
  awardedAt: Date
  expiresAt: Date
  completedAt?: Date
}

// Database operations
class DatabaseService {
  private users: Map<string, User> = new Map()
  private transactions: Map<string, Transaction> = new Map()
  private games: Map<string, Game> = new Map()
  private gameSessions: Map<string, GameSession> = new Map()
  private bonuses: Map<string, Bonus> = new Map()
  private userBonuses: Map<string, UserBonus> = new Map()

  constructor() {
    this.initializeData()
  }

  private initializeData() {
    // Initialize with sample data
    const adminUser: User = {
      id: "admin_001",
      email: "admin@nextbet.com",
      name: "Administrador Master",
      cpf: "000.000.000-00",
      phone: "(11) 99999-9999",
      role: "admin",
      balance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalBonus: 0,
      kycStatus: "approved",
      kycDocuments: [],
      paymentMethods: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLogin: new Date(),
      isActive: true,
      vipLevel: 10,
      referralCode: "ADMIN001",
    }

    this.users.set(adminUser.id, adminUser)

    // Initialize sample games
    const sampleGames: Game[] = [
      {
        id: "game_001",
        providerId: "pragmatic_play",
        name: "Gates of Olympus",
        category: "slots",
        subcategory: "video_slots",
        rtp: 96.5,
        volatility: "high",
        minBet: 0.2,
        maxBet: 125.0,
        jackpot: 5000,
        isActive: true,
        isFeatured: true,
        thumbnailUrl: "/games/gates-of-olympus.jpg",
        gameUrl:
          "https://demogamesfree.pragmaticplay.net/gs2c/openGame.do?gameSymbol=vs20olympgate&websiteUrl=https://nextbet.com",
        demoUrl:
          "https://demogamesfree.pragmaticplay.net/gs2c/openGame.do?gameSymbol=vs20olympgate&websiteUrl=https://nextbet.com&mode=demo",
        tags: ["popular", "high_rtp", "bonus_buy"],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "game_002",
        providerId: "evolution",
        name: "Lightning Roulette",
        category: "live_casino",
        subcategory: "roulette",
        rtp: 97.3,
        volatility: "medium",
        minBet: 1.0,
        maxBet: 5000.0,
        isActive: true,
        isFeatured: true,
        thumbnailUrl: "/games/lightning-roulette.jpg",
        gameUrl: "https://evolution.com/games/lightning-roulette",
        tags: ["live", "multipliers", "popular"],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    sampleGames.forEach((game) => this.games.set(game.id, game))

    // Initialize sample bonuses
    const welcomeBonus: Bonus = {
      id: "bonus_001",
      name: "Bônus de Boas-vindas 100%",
      type: "welcome",
      amount: 0,
      percentage: 100,
      minDeposit: 20,
      maxBonus: 500,
      wageringRequirement: 35,
      validDays: 30,
      isActive: true,
      conditions: [
        "Válido apenas para novos usuários",
        "Depósito mínimo de R$ 20",
        "Rollover de 35x o valor do bônus",
        "Válido por 30 dias",
      ],
      createdAt: new Date(),
    }

    this.bonuses.set(welcomeBonus.id, welcomeBonus)
  }

  // User operations
  async createUser(userData: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const user: User = {
      ...userData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.users.set(id, user)
    return user
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null
  }

  async getUserByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return user
    }
    return null
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const user = this.users.get(id)
    if (!user) return null

    const updatedUser = { ...user, ...updates, updatedAt: new Date() }
    this.users.set(id, updatedUser)
    return updatedUser
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values())
  }

  // Transaction operations
  async createTransaction(transactionData: Omit<Transaction, "id" | "createdAt">): Promise<Transaction> {
    const id = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const transaction: Transaction = {
      ...transactionData,
      id,
      createdAt: new Date(),
    }
    this.transactions.set(id, transaction)
    return transaction
  }

  async getTransactionById(id: string): Promise<Transaction | null> {
    return this.transactions.get(id) || null
  }

  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter((t) => t.userId === userId)
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | null> {
    const transaction = this.transactions.get(id)
    if (!transaction) return null

    const updatedTransaction = { ...transaction, ...updates }
    this.transactions.set(id, updatedTransaction)
    return updatedTransaction
  }

  // Game operations
  async getAllGames(): Promise<Game[]> {
    return Array.from(this.games.values()).filter((g) => g.isActive)
  }

  async getGameById(id: string): Promise<Game | null> {
    return this.games.get(id) || null
  }

  async getFeaturedGames(): Promise<Game[]> {
    return Array.from(this.games.values()).filter((g) => g.isActive && g.isFeatured)
  }

  async getGamesByCategory(category: string): Promise<Game[]> {
    return Array.from(this.games.values()).filter((g) => g.isActive && g.category === category)
  }

  // Bonus operations
  async getAllBonuses(): Promise<Bonus[]> {
    return Array.from(this.bonuses.values()).filter((b) => b.isActive)
  }

  async getBonusById(id: string): Promise<Bonus | null> {
    return this.bonuses.get(id) || null
  }

  async getUserBonuses(userId: string): Promise<UserBonus[]> {
    return Array.from(this.userBonuses.values()).filter((ub) => ub.userId === userId)
  }

  async awardBonus(userId: string, bonusId: string): Promise<UserBonus | null> {
    const bonus = this.bonuses.get(bonusId)
    if (!bonus) return null

    const id = `user_bonus_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const userBonus: UserBonus = {
      id,
      userId,
      bonusId,
      amount: bonus.amount,
      wageringRequired: bonus.amount * bonus.wageringRequirement,
      wageringCompleted: 0,
      status: "active",
      awardedAt: new Date(),
      expiresAt: new Date(Date.now() + bonus.validDays * 24 * 60 * 60 * 1000),
    }

    this.userBonuses.set(id, userBonus)
    return userBonus
  }
}

export const db = new DatabaseService()

export async function query(sql: string, params: any[] = []): Promise<any[]> {
  // This is a compatibility layer for the existing code that expects SQL queries
  // In a real implementation, this would connect to an actual database
  console.log(`[DB Query] ${sql}`, params)

  // For now, return empty array - this maintains compatibility
  // while the actual operations use the DatabaseService methods
  return []
}
