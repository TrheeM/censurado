export interface AnalyticsMetric {
  id: string
  name: string
  value: number
  previousValue?: number
  change?: number
  changePercentage?: number
  trend: "up" | "down" | "stable"
  timestamp: Date
  category: "revenue" | "users" | "games" | "transactions" | "security"
}

export interface RevenueMetrics {
  totalRevenue: number
  dailyRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  grossGamingRevenue: number
  netGamingRevenue: number
  averageRevenuePerUser: number
  revenueByGame: { gameId: string; gameName: string; revenue: number }[]
  revenueByProvider: { providerId: string; providerName: string; revenue: number }[]
  revenueGrowth: {
    daily: number
    weekly: number
    monthly: number
    yearly: number
  }
}

export interface UserMetrics {
  totalUsers: number
  activeUsers: {
    daily: number
    weekly: number
    monthly: number
  }
  newUsers: {
    today: number
    thisWeek: number
    thisMonth: number
  }
  userRetention: {
    day1: number
    day7: number
    day30: number
  }
  usersByCountry: { country: string; count: number }[]
  usersByDevice: { device: string; count: number }[]
  averageSessionDuration: number
  bounceRate: number
}

export interface GameMetrics {
  totalGames: number
  activeGames: number
  gamesSessions: number
  popularGames: {
    gameId: string
    gameName: string
    sessions: number
    revenue: number
    rtp: number
  }[]
  gamesByCategory: { category: string; count: number; revenue: number }[]
  averageSessionLength: number
  totalBets: number
  totalWins: number
  houseEdge: number
}

export interface TransactionMetrics {
  totalTransactions: number
  totalDeposits: number
  totalWithdrawals: number
  averageDepositAmount: number
  averageWithdrawalAmount: number
  depositSuccessRate: number
  withdrawalProcessingTime: number
  transactionsByMethod: { method: string; count: number; amount: number }[]
  chargebackRate: number
  fraudRate: number
}

export interface AlertRule {
  id: string
  name: string
  metric: string
  condition: "greater_than" | "less_than" | "equals" | "percentage_change"
  threshold: number
  isActive: boolean
  recipients: string[]
  lastTriggered?: Date
  triggerCount: number
}

export interface AnalyticsReport {
  id: string
  name: string
  type: "revenue" | "users" | "games" | "transactions" | "custom"
  dateRange: {
    start: Date
    end: Date
  }
  data: any
  generatedAt: Date
  generatedBy: string
}

class AnalyticsService {
  private metrics: Map<string, AnalyticsMetric> = new Map()
  private alertRules: Map<string, AlertRule> = new Map()
  private reports: Map<string, AnalyticsReport> = new Map()

  constructor() {
    this.initializeAlertRules()
    this.startRealTimeUpdates()
  }

  private initializeAlertRules() {
    // Default alert rules
    const defaultRules: AlertRule[] = [
      {
        id: "high_fraud_rate",
        name: "Taxa de Fraude Alta",
        metric: "fraud_rate",
        condition: "greater_than",
        threshold: 5, // 5%
        isActive: true,
        recipients: ["admin@nextbet.com"],
        triggerCount: 0,
      },
      {
        id: "low_deposit_success",
        name: "Baixa Taxa de Sucesso em Depósitos",
        metric: "deposit_success_rate",
        condition: "less_than",
        threshold: 85, // 85%
        isActive: true,
        recipients: ["admin@nextbet.com"],
        triggerCount: 0,
      },
      {
        id: "revenue_drop",
        name: "Queda na Receita",
        metric: "daily_revenue",
        condition: "percentage_change",
        threshold: -20, // -20%
        isActive: true,
        recipients: ["admin@nextbet.com"],
        triggerCount: 0,
      },
    ]

    defaultRules.forEach((rule) => this.alertRules.set(rule.id, rule))
  }

  private startRealTimeUpdates() {
    // Update metrics every 5 minutes
    setInterval(
      () => {
        this.updateAllMetrics()
      },
      5 * 60 * 1000,
    )

    // Initial update
    this.updateAllMetrics()
  }

  async updateAllMetrics(): Promise<void> {
    try {
      await Promise.all([
        this.updateRevenueMetrics(),
        this.updateUserMetrics(),
        this.updateGameMetrics(),
        this.updateTransactionMetrics(),
        this.updateSecurityMetrics(),
      ])

      // Check alert rules
      await this.checkAlertRules()
    } catch (error) {
      console.error("Error updating metrics:", error)
    }
  }

  private async updateRevenueMetrics(): Promise<void> {
    const { db } = await import("./database")
    const transactions = await db.getAllTransactions()

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const thisYear = new Date(now.getFullYear(), 0, 1)

    // Calculate revenue metrics
    const deposits = transactions.filter((t) => t.type === "deposit" && t.status === "completed")
    const bets = transactions.filter((t) => t.type === "bet")
    const wins = transactions.filter((t) => t.type === "win")

    const totalRevenue = deposits.reduce((sum, t) => sum + t.amount, 0)
    const dailyRevenue = deposits.filter((t) => new Date(t.createdAt) >= today).reduce((sum, t) => sum + t.amount, 0)

    const monthlyRevenue = deposits
      .filter((t) => new Date(t.createdAt) >= thisMonth)
      .reduce((sum, t) => sum + t.amount, 0)

    const grossGamingRevenue = bets.reduce((sum, t) => sum + t.amount, 0)
    const totalWins = wins.reduce((sum, t) => sum + t.amount, 0)
    const netGamingRevenue = grossGamingRevenue - totalWins

    // Update metrics
    this.updateMetric("total_revenue", totalRevenue, "revenue")
    this.updateMetric("daily_revenue", dailyRevenue, "revenue")
    this.updateMetric("monthly_revenue", monthlyRevenue, "revenue")
    this.updateMetric("gross_gaming_revenue", grossGamingRevenue, "revenue")
    this.updateMetric("net_gaming_revenue", netGamingRevenue, "revenue")
  }

  private async updateUserMetrics(): Promise<void> {
    const { db } = await import("./database")
    const users = await db.getAllUsers()

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const totalUsers = users.length
    const activeUsers = users.filter((u) => u.isActive).length

    const newUsersToday = users.filter((u) => new Date(u.createdAt) >= today).length

    const newUsersThisWeek = users.filter((u) => new Date(u.createdAt) >= thisWeek).length

    const newUsersThisMonth = users.filter((u) => new Date(u.createdAt) >= thisMonth).length

    // Update metrics
    this.updateMetric("total_users", totalUsers, "users")
    this.updateMetric("active_users", activeUsers, "users")
    this.updateMetric("new_users_today", newUsersToday, "users")
    this.updateMetric("new_users_week", newUsersThisWeek, "users")
    this.updateMetric("new_users_month", newUsersThisMonth, "users")
  }

  private async updateGameMetrics(): Promise<void> {
    const { db } = await import("./database")
    const games = await db.getAllGames()
    const transactions = await db.getAllTransactions()

    const gameBets = transactions.filter((t) => t.type === "bet")
    const gameWins = transactions.filter((t) => t.type === "win")

    const totalBets = gameBets.reduce((sum, t) => sum + t.amount, 0)
    const totalWins = gameWins.reduce((sum, t) => sum + t.amount, 0)
    const houseEdge = totalBets > 0 ? ((totalBets - totalWins) / totalBets) * 100 : 0

    // Update metrics
    this.updateMetric("total_games", games.length, "games")
    this.updateMetric("total_bets", totalBets, "games")
    this.updateMetric("total_wins", totalWins, "games")
    this.updateMetric("house_edge", houseEdge, "games")
  }

  private async updateTransactionMetrics(): Promise<void> {
    const { db } = await import("./database")
    const transactions = await db.getAllTransactions()

    const deposits = transactions.filter((t) => t.type === "deposit")
    const withdrawals = transactions.filter((t) => t.type === "withdrawal")
    const completedDeposits = deposits.filter((t) => t.status === "completed")
    const failedDeposits = deposits.filter((t) => t.status === "failed")

    const totalDeposits = completedDeposits.reduce((sum, t) => sum + t.amount, 0)
    const totalWithdrawals = withdrawals.reduce((sum, t) => sum + t.amount, 0)
    const depositSuccessRate = deposits.length > 0 ? (completedDeposits.length / deposits.length) * 100 : 100

    // Update metrics
    this.updateMetric("total_deposits", totalDeposits, "transactions")
    this.updateMetric("total_withdrawals", totalWithdrawals, "transactions")
    this.updateMetric("deposit_success_rate", depositSuccessRate, "transactions")
    this.updateMetric("total_transactions", transactions.length, "transactions")
  }

  private async updateSecurityMetrics(): Promise<void> {
    const { securityService } = await import("./security-system")
    const securityEvents = securityService.getSecurityEvents()

    const fraudAttempts = securityEvents.filter((e) => e.type === "fraud_attempt" || e.severity === "critical").length

    const failedLogins = securityEvents.filter((e) => e.type === "failed_login").length

    const fraudRate = securityEvents.length > 0 ? (fraudAttempts / securityEvents.length) * 100 : 0

    // Update metrics
    this.updateMetric("fraud_attempts", fraudAttempts, "security")
    this.updateMetric("failed_logins", failedLogins, "security")
    this.updateMetric("fraud_rate", fraudRate, "security")
  }

  private updateMetric(id: string, value: number, category: any): void {
    const existing = this.metrics.get(id)
    const previousValue = existing?.value || 0
    const change = value - previousValue
    const changePercentage = previousValue > 0 ? (change / previousValue) * 100 : 0

    let trend: "up" | "down" | "stable" = "stable"
    if (changePercentage > 1) trend = "up"
    else if (changePercentage < -1) trend = "down"

    const metric: AnalyticsMetric = {
      id,
      name: this.getMetricName(id),
      value,
      previousValue,
      change,
      changePercentage,
      trend,
      timestamp: new Date(),
      category,
    }

    this.metrics.set(id, metric)
  }

  private getMetricName(id: string): string {
    const names: Record<string, string> = {
      total_revenue: "Receita Total",
      daily_revenue: "Receita Diária",
      monthly_revenue: "Receita Mensal",
      gross_gaming_revenue: "Receita Bruta de Jogos",
      net_gaming_revenue: "Receita Líquida de Jogos",
      total_users: "Total de Usuários",
      active_users: "Usuários Ativos",
      new_users_today: "Novos Usuários Hoje",
      new_users_week: "Novos Usuários (Semana)",
      new_users_month: "Novos Usuários (Mês)",
      total_games: "Total de Jogos",
      total_bets: "Total de Apostas",
      total_wins: "Total de Ganhos",
      house_edge: "Margem da Casa (%)",
      total_deposits: "Total de Depósitos",
      total_withdrawals: "Total de Saques",
      deposit_success_rate: "Taxa de Sucesso Depósitos (%)",
      total_transactions: "Total de Transações",
      fraud_attempts: "Tentativas de Fraude",
      failed_logins: "Logins Falhados",
      fraud_rate: "Taxa de Fraude (%)",
    }

    return names[id] || id
  }

  private async checkAlertRules(): Promise<void> {
    for (const [ruleId, rule] of this.alertRules.entries()) {
      if (!rule.isActive) continue

      const metric = this.metrics.get(rule.metric)
      if (!metric) continue

      let shouldTrigger = false

      switch (rule.condition) {
        case "greater_than":
          shouldTrigger = metric.value > rule.threshold
          break
        case "less_than":
          shouldTrigger = metric.value < rule.threshold
          break
        case "equals":
          shouldTrigger = metric.value === rule.threshold
          break
        case "percentage_change":
          shouldTrigger = (metric.changePercentage || 0) <= rule.threshold
          break
      }

      if (shouldTrigger) {
        await this.triggerAlert(rule, metric)
      }
    }
  }

  private async triggerAlert(rule: AlertRule, metric: AnalyticsMetric): Promise<void> {
    // Prevent spam - only trigger once per hour
    if (rule.lastTriggered && new Date().getTime() - rule.lastTriggered.getTime() < 60 * 60 * 1000) {
      return
    }

    rule.lastTriggered = new Date()
    rule.triggerCount++
    this.alertRules.set(rule.id, rule)

    // In production, send email/SMS/Slack notifications
    console.warn(`[ALERT] ${rule.name}: ${metric.name} = ${metric.value}`)

    // Log alert event
    const { securityService } = await import("./security-system")
    await securityService.logSecurityEvent({
      type: "suspicious_activity",
      severity: "high",
      description: `Alert triggered: ${rule.name}`,
      metadata: { rule, metric },
      ip: "127.0.0.1",
      userAgent: "Analytics System",
    })
  }

  async generateReport(
    type: "revenue" | "users" | "games" | "transactions" | "custom",
    dateRange: { start: Date; end: Date },
    generatedBy: string,
  ): Promise<AnalyticsReport> {
    const reportId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    let data: any = {}

    switch (type) {
      case "revenue":
        data = await this.generateRevenueReport(dateRange)
        break
      case "users":
        data = await this.generateUserReport(dateRange)
        break
      case "games":
        data = await this.generateGameReport(dateRange)
        break
      case "transactions":
        data = await this.generateTransactionReport(dateRange)
        break
    }

    const report: AnalyticsReport = {
      id: reportId,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
      type,
      dateRange,
      data,
      generatedAt: new Date(),
      generatedBy,
    }

    this.reports.set(reportId, report)
    return report
  }

  private async generateRevenueReport(dateRange: { start: Date; end: Date }): Promise<RevenueMetrics> {
    const { db } = await import("./database")
    const transactions = await db.getAllTransactions()

    // Filter transactions by date range
    const filteredTransactions = transactions.filter((t) => {
      const date = new Date(t.createdAt)
      return date >= dateRange.start && date <= dateRange.end
    })

    const deposits = filteredTransactions.filter((t) => t.type === "deposit" && t.status === "completed")
    const bets = filteredTransactions.filter((t) => t.type === "bet")
    const wins = filteredTransactions.filter((t) => t.type === "win")

    const totalRevenue = deposits.reduce((sum, t) => sum + t.amount, 0)
    const grossGamingRevenue = bets.reduce((sum, t) => sum + t.amount, 0)
    const totalWins = wins.reduce((sum, t) => sum + t.amount, 0)
    const netGamingRevenue = grossGamingRevenue - totalWins

    // Calculate daily revenue for the period
    const days = Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24))
    const dailyRevenue = totalRevenue / days

    // Get unique users for ARPU calculation
    const uniqueUsers = new Set(deposits.map((t) => t.userId)).size
    const averageRevenuePerUser = uniqueUsers > 0 ? totalRevenue / uniqueUsers : 0

    return {
      totalRevenue,
      dailyRevenue,
      monthlyRevenue: dailyRevenue * 30,
      yearlyRevenue: dailyRevenue * 365,
      grossGamingRevenue,
      netGamingRevenue,
      averageRevenuePerUser,
      revenueByGame: [], // Would be calculated from game sessions
      revenueByProvider: [], // Would be calculated from provider data
      revenueGrowth: {
        daily: 0, // Would compare with previous period
        weekly: 0,
        monthly: 0,
        yearly: 0,
      },
    }
  }

  private async generateUserReport(dateRange: { start: Date; end: Date }): Promise<UserMetrics> {
    const { db } = await import("./database")
    const users = await db.getAllUsers()

    const filteredUsers = users.filter((u) => {
      const date = new Date(u.createdAt)
      return date >= dateRange.start && date <= dateRange.end
    })

    return {
      totalUsers: users.length,
      activeUsers: {
        daily: users.filter((u) => u.isActive).length,
        weekly: users.filter((u) => u.isActive).length,
        monthly: users.filter((u) => u.isActive).length,
      },
      newUsers: {
        today: filteredUsers.length,
        thisWeek: filteredUsers.length,
        thisMonth: filteredUsers.length,
      },
      userRetention: {
        day1: 85, // Mock data - would calculate from actual user sessions
        day7: 65,
        day30: 45,
      },
      usersByCountry: [
        { country: "BR", count: users.length * 0.8 },
        { country: "AR", count: users.length * 0.1 },
        { country: "Other", count: users.length * 0.1 },
      ],
      usersByDevice: [
        { device: "Mobile", count: users.length * 0.7 },
        { device: "Desktop", count: users.length * 0.3 },
      ],
      averageSessionDuration: 25, // minutes
      bounceRate: 15, // percentage
    }
  }

  private async generateGameReport(dateRange: { start: Date; end: Date }): Promise<GameMetrics> {
    const { db } = await import("./database")
    const games = await db.getAllGames()
    const transactions = await db.getAllTransactions()

    const filteredTransactions = transactions.filter((t) => {
      const date = new Date(t.createdAt)
      return date >= dateRange.start && date <= dateRange.end
    })

    const bets = filteredTransactions.filter((t) => t.type === "bet")
    const wins = filteredTransactions.filter((t) => t.type === "win")

    const totalBets = bets.reduce((sum, t) => sum + t.amount, 0)
    const totalWins = wins.reduce((sum, t) => sum + t.amount, 0)
    const houseEdge = totalBets > 0 ? ((totalBets - totalWins) / totalBets) * 100 : 0

    return {
      totalGames: games.length,
      activeGames: games.filter((g) => g.isActive).length,
      gamesSessions: bets.length,
      popularGames: games.slice(0, 10).map((g) => ({
        gameId: g.id,
        gameName: g.name,
        sessions: Math.floor(Math.random() * 1000),
        revenue: Math.floor(Math.random() * 50000),
        rtp: g.rtp,
      })),
      gamesByCategory: [
        { category: "slots", count: games.filter((g) => g.category === "slots").length, revenue: totalBets * 0.6 },
        {
          category: "live_casino",
          count: games.filter((g) => g.category === "live_casino").length,
          revenue: totalBets * 0.3,
        },
        {
          category: "table_games",
          count: games.filter((g) => g.category === "table_games").length,
          revenue: totalBets * 0.1,
        },
      ],
      averageSessionLength: 15, // minutes
      totalBets,
      totalWins,
      houseEdge,
    }
  }

  private async generateTransactionReport(dateRange: { start: Date; end: Date }): Promise<TransactionMetrics> {
    const { db } = await import("./database")
    const transactions = await db.getAllTransactions()

    const filteredTransactions = transactions.filter((t) => {
      const date = new Date(t.createdAt)
      return date >= dateRange.start && date <= dateRange.end
    })

    const deposits = filteredTransactions.filter((t) => t.type === "deposit")
    const withdrawals = filteredTransactions.filter((t) => t.type === "withdrawal")
    const completedDeposits = deposits.filter((t) => t.status === "completed")

    const totalDeposits = completedDeposits.reduce((sum, t) => sum + t.amount, 0)
    const totalWithdrawals = withdrawals.reduce((sum, t) => sum + t.amount, 0)
    const averageDepositAmount = completedDeposits.length > 0 ? totalDeposits / completedDeposits.length : 0
    const averageWithdrawalAmount = withdrawals.length > 0 ? totalWithdrawals / withdrawals.length : 0
    const depositSuccessRate = deposits.length > 0 ? (completedDeposits.length / deposits.length) * 100 : 100

    return {
      totalTransactions: filteredTransactions.length,
      totalDeposits,
      totalWithdrawals,
      averageDepositAmount,
      averageWithdrawalAmount,
      depositSuccessRate,
      withdrawalProcessingTime: 24, // hours
      transactionsByMethod: [
        { method: "PIX", count: deposits.length * 0.7, amount: totalDeposits * 0.7 },
        { method: "Credit Card", count: deposits.length * 0.2, amount: totalDeposits * 0.2 },
        { method: "Crypto", count: deposits.length * 0.1, amount: totalDeposits * 0.1 },
      ],
      chargebackRate: 0.5, // percentage
      fraudRate: 0.1, // percentage
    }
  }

  // Public methods
  getMetric(id: string): AnalyticsMetric | null {
    return this.metrics.get(id) || null
  }

  getAllMetrics(): AnalyticsMetric[] {
    return Array.from(this.metrics.values())
  }

  getMetricsByCategory(category: string): AnalyticsMetric[] {
    return Array.from(this.metrics.values()).filter((m) => m.category === category)
  }

  getReport(id: string): AnalyticsReport | null {
    return this.reports.get(id) || null
  }

  getAllReports(): AnalyticsReport[] {
    return Array.from(this.reports.values())
  }

  getAlertRules(): AlertRule[] {
    return Array.from(this.alertRules.values())
  }

  async createAlertRule(rule: Omit<AlertRule, "id" | "triggerCount">): Promise<string> {
    const id = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const alertRule: AlertRule = {
      ...rule,
      id,
      triggerCount: 0,
    }

    this.alertRules.set(id, alertRule)
    return id
  }

  updateAlertRule(id: string, updates: Partial<AlertRule>): boolean {
    const rule = this.alertRules.get(id)
    if (!rule) return false

    const updatedRule = { ...rule, ...updates }
    this.alertRules.set(id, updatedRule)
    return true
  }

  deleteAlertRule(id: string): boolean {
    return this.alertRules.delete(id)
  }
}

export const analyticsService = new AnalyticsService()
