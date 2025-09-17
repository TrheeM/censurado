import crypto from "crypto"

export interface WebhookPayload {
  id: string
  event: string
  data: any
  timestamp: Date
  signature?: string
}

export interface WebhookProcessor {
  provider: string
  verifySignature: (payload: string, signature: string) => boolean
  processEvent: (event: WebhookPayload) => Promise<boolean>
}

class PaymentWebhookService {
  private processors: Map<string, WebhookProcessor> = new Map()

  constructor() {
    this.initializeProcessors()
  }

  private initializeProcessors() {
    // Mercado Pago Webhook Processor
    this.processors.set("mercadopago", {
      provider: "mercadopago",
      verifySignature: (payload: string, signature: string) => {
        const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET || ""
        const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex")
        return signature === expectedSignature
      },
      processEvent: async (event: WebhookPayload) => {
        switch (event.event) {
          case "payment":
            return await this.processMercadoPagoPayment(event.data)
          default:
            return true
        }
      },
    })

    // Stripe Webhook Processor
    this.processors.set("stripe", {
      provider: "stripe",
      verifySignature: (payload: string, signature: string) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET || ""
        const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex")
        return signature === `sha256=${expectedSignature}`
      },
      processEvent: async (event: WebhookPayload) => {
        switch (event.event) {
          case "payment_intent.succeeded":
            return await this.processStripePayment(event.data)
          case "payment_intent.payment_failed":
            return await this.processStripeFailure(event.data)
          default:
            return true
        }
      },
    })

    // Coinbase Webhook Processor
    this.processors.set("coinbase", {
      provider: "coinbase",
      verifySignature: (payload: string, signature: string) => {
        const secret = process.env.COINBASE_WEBHOOK_SECRET || ""
        const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex")
        return signature === expectedSignature
      },
      processEvent: async (event: WebhookPayload) => {
        switch (event.event) {
          case "charge:confirmed":
            return await this.processCoinbasePayment(event.data)
          case "charge:failed":
            return await this.processCoinbaseFailure(event.data)
          default:
            return true
        }
      },
    })
  }

  async processWebhook(provider: string, payload: string, signature: string): Promise<boolean> {
    try {
      const processor = this.processors.get(provider)
      if (!processor) {
        console.error(`Unknown webhook provider: ${provider}`)
        return false
      }

      // Verify signature
      if (!processor.verifySignature(payload, signature)) {
        console.error(`Invalid webhook signature for provider: ${provider}`)
        return false
      }

      // Parse payload
      const data = JSON.parse(payload)
      const event: WebhookPayload = {
        id: data.id || `webhook_${Date.now()}`,
        event: data.type || data.event || "unknown",
        data: data.data || data,
        timestamp: new Date(data.created || data.timestamp || Date.now()),
        signature,
      }

      // Process event
      return await processor.processEvent(event)
    } catch (error) {
      console.error("Webhook processing error:", error)
      return false
    }
  }

  private async processMercadoPagoPayment(data: any): Promise<boolean> {
    try {
      const { db } = await import("./database")

      // Find transaction by external ID
      const transactions = await db.getAllTransactions()
      const transaction = transactions.find(
        (t) => t.externalTransactionId === data.id.toString() && t.status === "processing",
      )

      if (!transaction) {
        console.error(`Transaction not found for Mercado Pago payment: ${data.id}`)
        return false
      }

      if (data.status === "approved") {
        // Update transaction status
        await db.updateTransaction(transaction.id, {
          status: "completed",
          completedAt: new Date(),
        })

        // Update user balance
        const user = await db.getUserById(transaction.userId)
        if (user && transaction.type === "deposit") {
          const netAmount = transaction.metadata?.netAmount || transaction.amount
          await db.updateUser(transaction.userId, {
            balance: user.balance + netAmount,
            totalDeposits: user.totalDeposits + transaction.amount,
          })
        }

        return true
      } else {
        // Payment failed
        await db.updateTransaction(transaction.id, {
          status: "failed",
          failureReason: data.status_detail || "Payment rejected",
        })
        return true
      }
    } catch (error) {
      console.error("Mercado Pago payment processing error:", error)
      return false
    }
  }

  private async processStripePayment(data: any): Promise<boolean> {
    try {
      const { db } = await import("./database")

      const transactions = await db.getAllTransactions()
      const transaction = transactions.find((t) => t.externalTransactionId === data.id && t.status === "processing")

      if (!transaction) {
        console.error(`Transaction not found for Stripe payment: ${data.id}`)
        return false
      }

      // Update transaction status
      await db.updateTransaction(transaction.id, {
        status: "completed",
        completedAt: new Date(),
      })

      // Update user balance
      const user = await db.getUserById(transaction.userId)
      if (user && transaction.type === "deposit") {
        const netAmount = transaction.metadata?.netAmount || transaction.amount
        await db.updateUser(transaction.userId, {
          balance: user.balance + netAmount,
          totalDeposits: user.totalDeposits + transaction.amount,
        })
      }

      return true
    } catch (error) {
      console.error("Stripe payment processing error:", error)
      return false
    }
  }

  private async processStripeFailure(data: any): Promise<boolean> {
    try {
      const { db } = await import("./database")

      const transactions = await db.getAllTransactions()
      const transaction = transactions.find((t) => t.externalTransactionId === data.id && t.status === "processing")

      if (transaction) {
        await db.updateTransaction(transaction.id, {
          status: "failed",
          failureReason: data.last_payment_error?.message || "Payment failed",
        })
      }

      return true
    } catch (error) {
      console.error("Stripe failure processing error:", error)
      return false
    }
  }

  private async processCoinbasePayment(data: any): Promise<boolean> {
    try {
      const { db } = await import("./database")

      const transactions = await db.getAllTransactions()
      const transaction = transactions.find((t) => t.externalTransactionId === data.id && t.status === "processing")

      if (!transaction) {
        console.error(`Transaction not found for Coinbase payment: ${data.id}`)
        return false
      }

      // Update transaction status
      await db.updateTransaction(transaction.id, {
        status: "completed",
        completedAt: new Date(),
      })

      // Update user balance
      const user = await db.getUserById(transaction.userId)
      if (user && transaction.type === "deposit") {
        const netAmount = transaction.metadata?.netAmount || transaction.amount
        await db.updateUser(transaction.userId, {
          balance: user.balance + netAmount,
          totalDeposits: user.totalDeposits + transaction.amount,
        })
      }

      return true
    } catch (error) {
      console.error("Coinbase payment processing error:", error)
      return false
    }
  }

  private async processCoinbaseFailure(data: any): Promise<boolean> {
    try {
      const { db } = await import("./database")

      const transactions = await db.getAllTransactions()
      const transaction = transactions.find((t) => t.externalTransactionId === data.id && t.status === "processing")

      if (transaction) {
        await db.updateTransaction(transaction.id, {
          status: "failed",
          failureReason: "Crypto payment failed",
        })
      }

      return true
    } catch (error) {
      console.error("Coinbase failure processing error:", error)
      return false
    }
  }
}

export const paymentWebhookService = new PaymentWebhookService()
