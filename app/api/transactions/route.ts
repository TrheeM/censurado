import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import { paymentService } from "@/lib/payment-providers"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const transactionId = searchParams.get("id")

    if (transactionId) {
      const transaction = await db.getTransactionById(transactionId)
      if (!transaction) {
        return NextResponse.json({ error: "Transação não encontrada" }, { status: 404 })
      }
      return NextResponse.json({ transaction })
    }

    if (userId) {
      const transactions = await db.getTransactionsByUserId(userId)
      return NextResponse.json({ transactions })
    }

    const transactions = await db.getAllTransactions()
    return NextResponse.json({ transactions })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, amount, type, paymentMethod, description } = await request.json()

    // Validate required fields
    if (!userId || !amount || !type || !paymentMethod) {
      return NextResponse.json({ error: "Campos obrigatórios: userId, amount, type, paymentMethod" }, { status: 400 })
    }

    // Validate user exists
    const user = await db.getUserById(userId)
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    // Create transaction
    const transaction = await db.createTransaction({
      userId,
      type,
      amount: Number.parseFloat(amount),
      currency: "BRL",
      status: "pending",
      paymentMethod,
      paymentProvider: paymentMethod === "pix" ? "mercadopago_pix" : "stripe_card",
      description: description || `${type} de R$ ${amount}`,
      metadata: {},
    })

    // Process payment if it's a deposit
    if (type === "deposit") {
      const paymentResponse = await paymentService.processPayment({
        amount: Number.parseFloat(amount),
        currency: "BRL",
        userId,
        paymentMethod,
        metadata: { transactionId: transaction.id },
      })

      if (paymentResponse.success) {
        await db.updateTransaction(transaction.id, {
          status: "processing",
          externalTransactionId: paymentResponse.transactionId,
        })

        return NextResponse.json(
          {
            transaction,
            payment: {
              qrCode: paymentResponse.qrCode,
              pixKey: paymentResponse.pixKey,
              paymentUrl: paymentResponse.paymentUrl,
            },
          },
          { status: 201 },
        )
      } else {
        await db.updateTransaction(transaction.id, {
          status: "failed",
          failureReason: paymentResponse.error,
        })

        return NextResponse.json({ error: paymentResponse.error }, { status: 400 })
      }
    }

    return NextResponse.json({ transaction }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
