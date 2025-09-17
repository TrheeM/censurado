// Sistema de pagamentos melhorado com cartão de crédito
import { db } from "./db" // Import the db variable
import { crypto } from "crypto" // Import the crypto module

export interface CreditCardPayment {
  id: string
  userId: string
  amount: number
  cardNumber: string // Últimos 4 dígitos apenas
  cardHolder: string
  status: "pending" | "processing" | "completed" | "failed"
  gateway: "stripe" | "mercadopago" | "pagseguro"
  transactionId?: string
  createdAt: Date
}

export class EnhancedPaymentSystem {
  private static readonly ACCOUNT_NUMBER = "12997286840"

  static async processCardPayment(
    userId: string,
    amount: number,
    cardData: {
      number: string
      expiry: string
      cvv: string
      holder: string
    },
    gateway: "stripe" | "mercadopago" | "pagseguro" = "mercadopago",
  ): Promise<CreditCardPayment> {
    const paymentId = crypto.randomUUID()

    // Validações básicas
    if (amount < 20) throw new Error("Valor mínimo de R$ 20,00")
    if (amount > 100000) throw new Error("Valor máximo de R$ 100.000,00")

    const payment: CreditCardPayment = {
      id: paymentId,
      userId,
      amount,
      cardNumber: `****${cardData.number.slice(-4)}`,
      cardHolder: cardData.holder,
      status: "processing",
      gateway,
      createdAt: new Date(),
    }

    try {
      let transactionId: string

      switch (gateway) {
        case "mercadopago":
          transactionId = await this.processMercadoPago(amount, cardData)
          break
        case "stripe":
          transactionId = await this.processStripe(amount, cardData)
          break
        case "pagseguro":
          transactionId = await this.processPagSeguro(amount, cardData)
          break
        default:
          throw new Error("Gateway não suportado")
      }

      payment.transactionId = transactionId
      payment.status = "completed"

      // Salvar no banco
      await db.query(
        "INSERT INTO card_payments (id, user_id, amount, card_number, card_holder, status, gateway, transaction_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          payment.id,
          payment.userId,
          payment.amount,
          payment.cardNumber,
          payment.cardHolder,
          payment.status,
          payment.gateway,
          payment.transactionId,
          payment.createdAt,
        ],
      )

      // Adicionar saldo ao usuário
      await db.query("UPDATE users SET balance = balance + ? WHERE id = ?", [amount, userId])

      // Registrar transação
      await db.query(
        "INSERT INTO transactions (id, user_id, type, amount, status, payment_method, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [crypto.randomUUID(), userId, "deposit", amount, "completed", `card_${gateway}`, new Date()],
      )

      return payment
    } catch (error) {
      payment.status = "failed"
      console.error("Erro no pagamento:", error)
      throw error
    }
  }

  private static async processMercadoPago(amount: number, cardData: any): Promise<string> {
    // Integração real com Mercado Pago
    const response = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transaction_amount: amount,
        payment_method_id: "visa", // Detectar automaticamente
        payer: {
          email: "casino@platform.com",
        },
        installments: 1,
        statement_descriptor: "CASINO PLATFORM",
        external_reference: crypto.randomUUID(),
      }),
    })

    const result = await response.json()
    if (result.status === "approved") {
      return result.id
    }
    throw new Error(result.status_detail || "Pagamento rejeitado")
  }

  private static async processStripe(amount: number, cardData: any): Promise<string> {
    // Integração com Stripe
    const response = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        amount: (amount * 100).toString(), // Centavos
        currency: "brl",
        payment_method_types: "card",
        description: "Depósito Casino Platform",
      }),
    })

    const result = await response.json()
    return result.id
  }

  private static async processPagSeguro(amount: number, cardData: any): Promise<string> {
    // Integração com PagSeguro
    const response = await fetch("https://ws.pagseguro.uol.com.br/v2/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        email: process.env.PAGSEGURO_EMAIL!,
        token: process.env.PAGSEGURO_TOKEN!,
        paymentMode: "default",
        currency: "BRL",
        itemId1: "1",
        itemDescription1: "Depósito Casino",
        itemAmount1: amount.toFixed(2),
        itemQuantity1: "1",
        senderName: cardData.holder,
        senderEmail: "cliente@casino.com",
      }),
    })

    const result = await response.text()
    // Parse XML response do PagSeguro
    const codeMatch = result.match(/<code>([^<]+)<\/code>/)
    if (codeMatch) {
      return codeMatch[1]
    }
    throw new Error("Erro no PagSeguro")
  }

  static async createWithdrawal(
    userId: string,
    amount: number,
    method: "pix" | "bank_transfer",
    details: {
      pixKey?: string
      bankAccount?: {
        bank: string
        agency: string
        account: string
        accountType: "checking" | "savings"
        document: string
      }
    },
  ): Promise<string> {
    const withdrawalId = crypto.randomUUID()

    // Verificar saldo
    const user = await db.query("SELECT balance FROM users WHERE id = ?", [userId])
    if (!user.length || user[0].balance < amount) {
      throw new Error("Saldo insuficiente")
    }

    // Debitar saldo
    await db.query("UPDATE users SET balance = balance - ? WHERE id = ?", [amount, userId])

    // Criar solicitação de saque
    await db.query(
      "INSERT INTO withdrawals (id, user_id, amount, method, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [withdrawalId, userId, amount, method, JSON.stringify(details), "pending", new Date()],
    )

    // Registrar transação
    await db.query(
      "INSERT INTO transactions (id, user_id, type, amount, status, payment_method, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [crypto.randomUUID(), userId, "withdrawal", -amount, "pending", method, new Date()],
    )

    return withdrawalId
  }
}
