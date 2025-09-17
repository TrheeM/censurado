export interface PaymentGateway {
  id: string
  name: string
  type: "pix" | "credit_card" | "debit_card" | "crypto" | "bank_transfer" | "digital_wallet"
  isActive: boolean
  supportedCurrencies: string[]
  fees: {
    fixed: number
    percentage: number
    minFee: number
    maxFee: number
  }
  limits: {
    minAmount: number
    maxAmount: number
    dailyLimit: number
    monthlyLimit: number
  }
  processingTime: {
    min: number // minutes
    max: number // minutes
  }
  config: Record<string, any>
}

export interface WithdrawalRequest {
  id: string
  userId: string
  amount: number
  currency: string
  method: string
  destination: {
    pixKey?: string
    bankAccount?: {
      bank: string
      agency: string
      account: string
      accountType: "checking" | "savings"
      holderName: string
      holderDocument: string
    }
    cryptoAddress?: string
  }
  status: "pending" | "processing" | "approved" | "rejected" | "completed" | "cancelled"
  requestedAt: Date
  processedAt?: Date
  completedAt?: Date
  rejectionReason?: string
  fees: number
  netAmount: number
  metadata: Record<string, any>
}

export interface PaymentVerification {
  transactionId: string
  status: "verified" | "pending" | "failed"
  verifiedAt: Date
  verificationMethod: string
  confidence: number
  details: Record<string, any>
}

class AdvancedPaymentSystem {
  private gateways: Map<string, PaymentGateway> = new Map()
  private withdrawalRequests: Map<string, WithdrawalRequest> = new Map()

  constructor() {
    this.initializeGateways()
  }

  private initializeGateways() {
    // Mercado Pago PIX Gateway
    this.gateways.set("mercadopago_pix", {
      id: "mercadopago_pix",
      name: "Mercado Pago PIX",
      type: "pix",
      isActive: true,
      supportedCurrencies: ["BRL"],
      fees: { fixed: 0, percentage: 2.99, minFee: 0, maxFee: 50 },
      limits: { minAmount: 1, maxAmount: 50000, dailyLimit: 100000, monthlyLimit: 500000 },
      processingTime: { min: 1, max: 5 },
      config: {
        accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
        publicKey: process.env.MERCADOPAGO_PUBLIC_KEY,
        webhookUrl: process.env.MERCADOPAGO_WEBHOOK_URL,
      },
    })

    // PagSeguro PIX Gateway
    this.gateways.set("pagseguro_pix", {
      id: "pagseguro_pix",
      name: "PagSeguro PIX",
      type: "pix",
      isActive: true,
      supportedCurrencies: ["BRL"],
      fees: { fixed: 0, percentage: 1.99, minFee: 0, maxFee: 30 },
      limits: { minAmount: 1, maxAmount: 25000, dailyLimit: 75000, monthlyLimit: 300000 },
      processingTime: { min: 1, max: 3 },
      config: {
        email: process.env.PAGSEGURO_EMAIL,
        token: process.env.PAGSEGURO_TOKEN,
        appId: process.env.PAGSEGURO_APP_ID,
        appKey: process.env.PAGSEGURO_APP_KEY,
      },
    })

    // Stripe Credit Cards
    this.gateways.set("stripe_cards", {
      id: "stripe_cards",
      name: "Stripe Cards",
      type: "credit_card",
      isActive: true,
      supportedCurrencies: ["BRL", "USD", "EUR"],
      fees: { fixed: 0.39, percentage: 3.99, minFee: 0.39, maxFee: 100 },
      limits: { minAmount: 5, maxAmount: 100000, dailyLimit: 200000, monthlyLimit: 1000000 },
      processingTime: { min: 5, max: 30 },
      config: {
        secretKey: process.env.STRIPE_SECRET_KEY,
        publicKey: process.env.STRIPE_PUBLIC_KEY,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      },
    })

    // Coinbase Crypto
    this.gateways.set("coinbase_crypto", {
      id: "coinbase_crypto",
      name: "Coinbase Commerce",
      type: "crypto",
      isActive: true,
      supportedCurrencies: ["BTC", "ETH", "USDT", "USDC"],
      fees: { fixed: 0, percentage: 1.0, minFee: 0, maxFee: 0 },
      limits: { minAmount: 10, maxAmount: 1000000, dailyLimit: 2000000, monthlyLimit: 10000000 },
      processingTime: { min: 10, max: 60 },
      config: {
        apiKey: process.env.COINBASE_API_KEY,
        webhookSecret: process.env.COINBASE_WEBHOOK_SECRET,
      },
    })

    // Binance Pay
    this.gateways.set("binance_pay", {
      id: "binance_pay",
      name: "Binance Pay",
      type: "crypto",
      isActive: true,
      supportedCurrencies: ["USDT", "BUSD", "BNB", "BTC", "ETH"],
      fees: { fixed: 0, percentage: 0.5, minFee: 0, maxFee: 0 },
      limits: { minAmount: 5, maxAmount: 500000, dailyLimit: 1000000, monthlyLimit: 5000000 },
      processingTime: { min: 2, max: 10 },
      config: {
        apiKey: process.env.BINANCE_API_KEY,
        secretKey: process.env.BINANCE_SECRET_KEY,
        merchantId: process.env.BINANCE_MERCHANT_ID,
      },
    })
  }

  async processDeposit(request: {
    userId: string
    amount: number
    currency: string
    gatewayId: string
    paymentMethod: any
    metadata?: Record<string, any>
  }): Promise<{
    success: boolean
    transactionId?: string
    paymentUrl?: string
    qrCode?: string
    pixKey?: string
    fees: number
    netAmount: number
    error?: string
  }> {
    try {
      const gateway = this.gateways.get(request.gatewayId)
      if (!gateway || !gateway.isActive) {
        return { success: false, error: "Gateway não disponível", fees: 0, netAmount: 0 }
      }

      // Validate amount limits
      if (request.amount < gateway.limits.minAmount || request.amount > gateway.limits.maxAmount) {
        return {
          success: false,
          error: `Valor deve estar entre R$ ${gateway.limits.minAmount} e R$ ${gateway.limits.maxAmount}`,
          fees: 0,
          netAmount: 0,
        }
      }

      // Calculate fees
      const fees = this.calculateFees(request.amount, gateway)
      const netAmount = request.amount - fees

      // Create transaction in database
      const { db } = await import("./database")
      const transaction = await db.createTransaction({
        userId: request.userId,
        type: "deposit",
        amount: request.amount,
        currency: request.currency,
        status: "pending",
        paymentMethod: request.gatewayId,
        paymentProvider: gateway.name,
        description: `Depósito via ${gateway.name}`,
        metadata: {
          ...request.metadata,
          fees,
          netAmount,
          gatewayId: request.gatewayId,
        },
      })

      // Process payment based on gateway type
      let paymentResult
      switch (gateway.type) {
        case "pix":
          paymentResult = await this.processPixPayment(transaction.id, request, gateway)
          break
        case "credit_card":
          paymentResult = await this.processCreditCardPayment(transaction.id, request, gateway)
          break
        case "crypto":
          paymentResult = await this.processCryptoPayment(transaction.id, request, gateway)
          break
        default:
          return { success: false, error: "Tipo de pagamento não suportado", fees, netAmount }
      }

      if (paymentResult.success) {
        await db.updateTransaction(transaction.id, {
          status: "processing",
          externalTransactionId: paymentResult.externalId,
        })
      } else {
        await db.updateTransaction(transaction.id, {
          status: "failed",
          failureReason: paymentResult.error,
        })
      }

      return {
        success: paymentResult.success,
        transactionId: transaction.id,
        paymentUrl: paymentResult.paymentUrl,
        qrCode: paymentResult.qrCode,
        pixKey: paymentResult.pixKey,
        fees,
        netAmount,
        error: paymentResult.error,
      }
    } catch (error) {
      console.error("Deposit processing error:", error)
      return { success: false, error: "Erro interno do servidor", fees: 0, netAmount: 0 }
    }
  }

  private calculateFees(amount: number, gateway: PaymentGateway): number {
    const percentageFee = (amount * gateway.fees.percentage) / 100
    const totalFee = gateway.fees.fixed + percentageFee

    return Math.min(Math.max(totalFee, gateway.fees.minFee), gateway.fees.maxFee)
  }

  private async processPixPayment(transactionId: string, request: any, gateway: PaymentGateway) {
    // Simulate PIX payment processing
    const externalId = `pix_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return {
      success: true,
      externalId,
      qrCode: this.generatePixQRCode(request.amount, transactionId),
      pixKey:
        "00020126580014br.gov.bcb.pix013636c4b8e8-7c4a-4b5a-9f8e-1234567890ab5204000053039865802BR5925NextBet Pagamentos LTDA6009SAO PAULO62070503***6304ABCD",
    }
  }

  private async processCreditCardPayment(transactionId: string, request: any, gateway: PaymentGateway) {
    // Simulate credit card payment processing
    const externalId = `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return {
      success: true,
      externalId,
      paymentUrl: `https://checkout.stripe.com/pay/${externalId}`,
    }
  }

  private async processCryptoPayment(transactionId: string, request: any, gateway: PaymentGateway) {
    // Simulate crypto payment processing
    const externalId = `crypto_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return {
      success: true,
      externalId,
      paymentUrl: `https://commerce.coinbase.com/checkout/${externalId}`,
    }
  }

  private generatePixQRCode(amount: number, transactionId: string): string {
    // Generate a mock PIX QR code
    return `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`
  }

  async requestWithdrawal(request: {
    userId: string
    amount: number
    currency: string
    method: string
    destination: any
    metadata?: Record<string, any>
  }): Promise<{ success: boolean; withdrawalId?: string; error?: string }> {
    try {
      const { db } = await import("./database")

      // Validate user and balance
      const user = await db.getUserById(request.userId)
      if (!user) {
        return { success: false, error: "Usuário não encontrado" }
      }

      if (user.balance < request.amount) {
        return { success: false, error: "Saldo insuficiente" }
      }

      // Get gateway for fee calculation
      const gateway = this.getWithdrawalGateway(request.method)
      if (!gateway) {
        return { success: false, error: "Método de saque não disponível" }
      }

      // Calculate withdrawal fees
      const fees = this.calculateFees(request.amount, gateway)
      const netAmount = request.amount - fees

      // Validate minimum withdrawal after fees
      if (netAmount < gateway.limits.minAmount) {
        return {
          success: false,
          error: `Valor líquido mínimo para saque: R$ ${gateway.limits.minAmount}`,
        }
      }

      // Create withdrawal request
      const withdrawalId = `withdrawal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const withdrawal: WithdrawalRequest = {
        id: withdrawalId,
        userId: request.userId,
        amount: request.amount,
        currency: request.currency,
        method: request.method,
        destination: request.destination,
        status: "pending",
        requestedAt: new Date(),
        fees,
        netAmount,
        metadata: request.metadata || {},
      }

      this.withdrawalRequests.set(withdrawalId, withdrawal)

      // Create transaction record
      await db.createTransaction({
        userId: request.userId,
        type: "withdrawal",
        amount: request.amount,
        currency: request.currency,
        status: "pending",
        paymentMethod: request.method,
        paymentProvider: gateway.name,
        description: `Saque via ${gateway.name}`,
        metadata: {
          withdrawalId,
          fees,
          netAmount,
          destination: request.destination,
        },
      })

      // Reserve balance (subtract from user balance)
      await db.updateUser(request.userId, {
        balance: user.balance - request.amount,
      })

      return { success: true, withdrawalId }
    } catch (error) {
      console.error("Withdrawal request error:", error)
      return { success: false, error: "Erro interno do servidor" }
    }
  }

  private getWithdrawalGateway(method: string): PaymentGateway | null {
    // Map withdrawal methods to gateways
    const methodGatewayMap: Record<string, string> = {
      pix: "mercadopago_pix",
      bank_transfer: "mercadopago_pix",
      crypto_btc: "coinbase_crypto",
      crypto_eth: "coinbase_crypto",
      crypto_usdt: "binance_pay",
    }

    const gatewayId = methodGatewayMap[method]
    return gatewayId ? this.gateways.get(gatewayId) || null : null
  }

  async processWithdrawal(withdrawalId: string, action: "approve" | "reject", reason?: string): Promise<boolean> {
    try {
      const withdrawal = this.withdrawalRequests.get(withdrawalId)
      if (!withdrawal) return false

      const { db } = await import("./database")

      if (action === "approve") {
        // Process the actual withdrawal
        const success = await this.executeWithdrawal(withdrawal)

        if (success) {
          withdrawal.status = "completed"
          withdrawal.completedAt = new Date()

          // Update transaction status
          const transactions = await db.getTransactionsByUserId(withdrawal.userId)
          const transaction = transactions.find(
            (t) => t.metadata?.withdrawalId === withdrawalId && t.type === "withdrawal",
          )

          if (transaction) {
            await db.updateTransaction(transaction.id, {
              status: "completed",
              completedAt: new Date(),
            })
          }
        } else {
          withdrawal.status = "rejected"
          withdrawal.rejectionReason = "Falha no processamento"

          // Refund balance to user
          const user = await db.getUserById(withdrawal.userId)
          if (user) {
            await db.updateUser(withdrawal.userId, {
              balance: user.balance + withdrawal.amount,
            })
          }
        }
      } else {
        withdrawal.status = "rejected"
        withdrawal.rejectionReason = reason || "Rejeitado pelo administrador"

        // Refund balance to user
        const user = await db.getUserById(withdrawal.userId)
        if (user) {
          await db.updateUser(withdrawal.userId, {
            balance: user.balance + withdrawal.amount,
          })
        }
      }

      withdrawal.processedAt = new Date()
      this.withdrawalRequests.set(withdrawalId, withdrawal)

      return true
    } catch (error) {
      console.error("Withdrawal processing error:", error)
      return false
    }
  }

  private async executeWithdrawal(withdrawal: WithdrawalRequest): Promise<boolean> {
    // Simulate withdrawal execution
    // In production, this would integrate with actual payment providers
    return Math.random() > 0.1 // 90% success rate
  }

  async verifyPayment(transactionId: string, providerId: string): Promise<PaymentVerification> {
    try {
      // Simulate payment verification
      const isVerified = Math.random() > 0.05 // 95% verification success rate

      return {
        transactionId,
        status: isVerified ? "verified" : "failed",
        verifiedAt: new Date(),
        verificationMethod: `${providerId}_api`,
        confidence: isVerified ? 0.95 : 0.1,
        details: {
          providerId,
          verificationId: `verify_${Date.now()}`,
          checks: ["amount", "sender", "timestamp", "signature"],
        },
      }
    } catch (error) {
      return {
        transactionId,
        status: "failed",
        verifiedAt: new Date(),
        verificationMethod: "error",
        confidence: 0,
        details: { error: error.message },
      }
    }
  }

  getActiveGateways(): PaymentGateway[] {
    return Array.from(this.gateways.values()).filter((g) => g.isActive)
  }

  getGatewayById(id: string): PaymentGateway | null {
    return this.gateways.get(id) || null
  }

  getAllWithdrawals(): WithdrawalRequest[] {
    return Array.from(this.withdrawalRequests.values())
  }

  getUserWithdrawals(userId: string): WithdrawalRequest[] {
    return Array.from(this.withdrawalRequests.values()).filter((w) => w.userId === userId)
  }

  getWithdrawalById(id: string): WithdrawalRequest | null {
    return this.withdrawalRequests.get(id) || null
  }
}

export const advancedPaymentSystem = new AdvancedPaymentSystem()
