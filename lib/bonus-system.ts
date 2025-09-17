import { db } from "./database"

export interface Bonus {
  id: string
  type: "welcome" | "deposit" | "cashback" | "vip" | "promo_code" | "tournament" | "referral" | "birthday"
  name: string
  description: string
  amount: number
  percentage?: number
  minDeposit?: number
  maxBonus?: number
  wageringRequirement: number
  validFrom: Date
  validTo: Date
  isActive: boolean
  conditions: BonusConditions
  usageLimit?: number
  usedCount: number
}

export interface BonusConditions {
  minAge?: number
  maxAge?: number
  countries?: string[]
  excludedCountries?: string[]
  firstDepositOnly?: boolean
  vipLevelRequired?: number
  gameRestrictions?: string[]
  maxCashout?: number
}

export interface UserBonus {
  id: string
  userId: string
  bonusId: string
  amount: number
  wageringRequired: number
  wageringCompleted: number
  status: "active" | "completed" | "expired" | "cancelled"
  grantedAt: Date
  expiresAt: Date
  completedAt?: Date
}

export interface VIPLevel {
  level: number
  name: string
  minPoints: number
  benefits: {
    cashbackPercentage: number
    bonusMultiplier: number
    withdrawalLimit: number
    personalManager: boolean
    exclusiveBonuses: boolean
    fasterWithdrawals: boolean
  }
}

export class BonusManager {
  static async grantWelcomeBonus(userId: string): Promise<UserBonus | null> {
    const welcomeBonus = await db.query(
      "SELECT * FROM bonuses WHERE type = ? AND is_active = true ORDER BY created_at DESC LIMIT 1",
      ["welcome"],
    )

    if (!welcomeBonus.length) return null

    const bonus = welcomeBonus[0]
    const userBonus: UserBonus = {
      id: crypto.randomUUID(),
      userId,
      bonusId: bonus.id,
      amount: bonus.amount,
      wageringRequired: bonus.amount * bonus.wagering_requirement,
      wageringCompleted: 0,
      status: "active",
      grantedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
    }

    await db.query(
      "INSERT INTO user_bonuses (id, user_id, bonus_id, amount, wagering_required, wagering_completed, status, granted_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        userBonus.id,
        userBonus.userId,
        userBonus.bonusId,
        userBonus.amount,
        userBonus.wageringRequired,
        userBonus.wageringCompleted,
        userBonus.status,
        userBonus.grantedAt,
        userBonus.expiresAt,
      ],
    )

    // Adicionar saldo de bônus ao usuário
    await db.query("UPDATE users SET bonus_balance = bonus_balance + ? WHERE id = ?", [userBonus.amount, userId])

    return userBonus
  }

  static async grantDepositBonus(userId: string, depositAmount: number): Promise<UserBonus | null> {
    const depositBonuses = await db.query(
      "SELECT * FROM bonuses WHERE type = ? AND is_active = true AND (min_deposit IS NULL OR min_deposit <= ?) ORDER BY percentage DESC",
      ["deposit", depositAmount],
    )

    if (!depositBonuses.length) return null

    const bonus = depositBonuses[0]
    let bonusAmount = depositAmount * (bonus.percentage / 100)

    if (bonus.max_bonus && bonusAmount > bonus.max_bonus) {
      bonusAmount = bonus.max_bonus
    }

    const userBonus: UserBonus = {
      id: crypto.randomUUID(),
      userId,
      bonusId: bonus.id,
      amount: bonusAmount,
      wageringRequired: bonusAmount * bonus.wagering_requirement,
      wageringCompleted: 0,
      status: "active",
      grantedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    }

    await db.query(
      "INSERT INTO user_bonuses (id, user_id, bonus_id, amount, wagering_required, wagering_completed, status, granted_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        userBonus.id,
        userBonus.userId,
        userBonus.bonusId,
        userBonus.amount,
        userBonus.wageringRequired,
        userBonus.wageringCompleted,
        userBonus.status,
        userBonus.grantedAt,
        userBonus.expiresAt,
      ],
    )

    await db.query("UPDATE users SET bonus_balance = bonus_balance + ? WHERE id = ?", [userBonus.amount, userId])

    return userBonus
  }

  static async processCashback(userId: string): Promise<number> {
    const user = await db.query("SELECT * FROM users WHERE id = ?", [userId])
    if (!user.length) return 0

    const vipLevel = await this.getUserVIPLevel(userId)
    const cashbackPercentage = vipLevel.benefits.cashbackPercentage

    // Calcular perdas das últimas 24 horas
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const losses = await db.query(
      "SELECT SUM(amount) as total_loss FROM transactions WHERE user_id = ? AND type = ? AND amount < 0 AND created_at >= ?",
      [userId, "game_loss", yesterday],
    )

    const totalLoss = Math.abs(losses[0]?.total_loss || 0)
    const cashbackAmount = totalLoss * (cashbackPercentage / 100)

    if (cashbackAmount > 0) {
      await db.query("UPDATE users SET bonus_balance = bonus_balance + ? WHERE id = ?", [cashbackAmount, userId])

      await db.query(
        "INSERT INTO transactions (id, user_id, type, amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        [crypto.randomUUID(), userId, "cashback", cashbackAmount, "completed", new Date()],
      )
    }

    return cashbackAmount
  }

  static async getUserVIPLevel(userId: string): Promise<VIPLevel> {
    const user = await db.query("SELECT vip_points FROM users WHERE id = ?", [userId])
    const vipPoints = user[0]?.vip_points || 0

    const vipLevels: VIPLevel[] = [
      {
        level: 0,
        name: "Bronze",
        minPoints: 0,
        benefits: {
          cashbackPercentage: 1,
          bonusMultiplier: 1,
          withdrawalLimit: 1000,
          personalManager: false,
          exclusiveBonuses: false,
          fasterWithdrawals: false,
        },
      },
      {
        level: 1,
        name: "Silver",
        minPoints: 1000,
        benefits: {
          cashbackPercentage: 2,
          bonusMultiplier: 1.2,
          withdrawalLimit: 5000,
          personalManager: false,
          exclusiveBonuses: true,
          fasterWithdrawals: false,
        },
      },
      {
        level: 2,
        name: "Gold",
        minPoints: 5000,
        benefits: {
          cashbackPercentage: 3,
          bonusMultiplier: 1.5,
          withdrawalLimit: 10000,
          personalManager: true,
          exclusiveBonuses: true,
          fasterWithdrawals: true,
        },
      },
      {
        level: 3,
        name: "Platinum",
        minPoints: 15000,
        benefits: {
          cashbackPercentage: 5,
          bonusMultiplier: 2,
          withdrawalLimit: 25000,
          personalManager: true,
          exclusiveBonuses: true,
          fasterWithdrawals: true,
        },
      },
      {
        level: 4,
        name: "Diamond",
        minPoints: 50000,
        benefits: {
          cashbackPercentage: 8,
          bonusMultiplier: 3,
          withdrawalLimit: 100000,
          personalManager: true,
          exclusiveBonuses: true,
          fasterWithdrawals: true,
        },
      },
    ]

    return vipLevels.reverse().find((level) => vipPoints >= level.minPoints) || vipLevels[0]
  }

  static async applyPromoCode(userId: string, promoCode: string): Promise<UserBonus | null> {
    const promo = await db.query(
      "SELECT * FROM bonuses WHERE type = ? AND promo_code = ? AND is_active = true AND valid_from <= ? AND valid_to >= ?",
      ["promo_code", promoCode, new Date(), new Date()],
    )

    if (!promo.length) return null

    const bonus = promo[0]

    // Verificar se já foi usado
    const existingUse = await db.query("SELECT * FROM user_bonuses WHERE user_id = ? AND bonus_id = ?", [
      userId,
      bonus.id,
    ])

    if (existingUse.length > 0) return null

    // Verificar limite de uso
    if (bonus.usage_limit && bonus.used_count >= bonus.usage_limit) return null

    const userBonus: UserBonus = {
      id: crypto.randomUUID(),
      userId,
      bonusId: bonus.id,
      amount: bonus.amount,
      wageringRequired: bonus.amount * bonus.wagering_requirement,
      wageringCompleted: 0,
      status: "active",
      grantedAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
    }

    await db.query(
      "INSERT INTO user_bonuses (id, user_id, bonus_id, amount, wagering_required, wagering_completed, status, granted_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        userBonus.id,
        userBonus.userId,
        userBonus.bonusId,
        userBonus.amount,
        userBonus.wageringRequired,
        userBonus.wageringCompleted,
        userBonus.status,
        userBonus.grantedAt,
        userBonus.expiresAt,
      ],
    )

    await db.query("UPDATE bonuses SET used_count = used_count + 1 WHERE id = ?", [bonus.id])

    await db.query("UPDATE users SET bonus_balance = bonus_balance + ? WHERE id = ?", [userBonus.amount, userId])

    return userBonus
  }

  static async updateWagering(userId: string, betAmount: number): Promise<void> {
    const activeBonuses = await db.query(
      "SELECT * FROM user_bonuses WHERE user_id = ? AND status = ? ORDER BY granted_at ASC",
      [userId, "active"],
    )

    for (const bonus of activeBonuses) {
      const remainingWagering = bonus.wagering_required - bonus.wagering_completed
      const wageringContribution = Math.min(betAmount, remainingWagering)

      await db.query("UPDATE user_bonuses SET wagering_completed = wagering_completed + ? WHERE id = ?", [
        wageringContribution,
        bonus.id,
      ])

      // Verificar se o wagering foi completado
      if (bonus.wagering_completed + wageringContribution >= bonus.wagering_required) {
        await db.query("UPDATE user_bonuses SET status = ?, completed_at = ? WHERE id = ?", [
          "completed",
          new Date(),
          bonus.id,
        ])

        // Converter saldo de bônus para saldo real
        await db.query("UPDATE users SET balance = balance + ?, bonus_balance = bonus_balance - ? WHERE id = ?", [
          bonus.amount,
          bonus.amount,
          userId,
        ])
      }

      betAmount -= wageringContribution
      if (betAmount <= 0) break
    }
  }

  static async createTournament(tournament: {
    name: string
    description: string
    gameId: string
    startDate: Date
    endDate: Date
    entryFee: number
    prizePool: number
    maxParticipants: number
  }): Promise<string> {
    const tournamentId = crypto.randomUUID()

    await db.query(
      "INSERT INTO tournaments (id, name, description, game_id, start_date, end_date, entry_fee, prize_pool, max_participants, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        tournamentId,
        tournament.name,
        tournament.description,
        tournament.gameId,
        tournament.startDate,
        tournament.endDate,
        tournament.entryFee,
        tournament.prizePool,
        tournament.maxParticipants,
        "upcoming",
      ],
    )

    return tournamentId
  }

  static async joinTournament(userId: string, tournamentId: string): Promise<boolean> {
    const tournament = await db.query("SELECT * FROM tournaments WHERE id = ?", [tournamentId])
    if (!tournament.length) return false

    const participantCount = await db.query(
      "SELECT COUNT(*) as count FROM tournament_participants WHERE tournament_id = ?",
      [tournamentId],
    )

    if (participantCount[0].count >= tournament[0].max_participants) return false

    // Verificar saldo do usuário
    const user = await db.query("SELECT balance FROM users WHERE id = ?", [userId])
    if (user[0].balance < tournament[0].entry_fee) return false

    // Debitar taxa de entrada
    await db.query("UPDATE users SET balance = balance - ? WHERE id = ?", [tournament[0].entry_fee, userId])

    // Adicionar participante
    await db.query(
      "INSERT INTO tournament_participants (id, tournament_id, user_id, joined_at, score) VALUES (?, ?, ?, ?, ?)",
      [crypto.randomUUID(), tournamentId, userId, new Date(), 0],
    )

    return true
  }
}
