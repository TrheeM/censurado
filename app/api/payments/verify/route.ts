import { type NextRequest, NextResponse } from "next/server"
import { advancedPaymentSystem } from "@/lib/advanced-payment-system"
import { db } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { transactionId, providerId } = await request.json()

    if (!transactionId || !providerId) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: transactionId, providerId",
        },
        { status: 400 },
      )
    }

    // Verify payment
    const verification = await advancedPaymentSystem.verifyPayment(transactionId, providerId)

    // Update transaction status based on verification
    if (verification.status === "verified") {
      const transaction = await db.getTransactionById(transactionId)
      if (transaction && transaction.status === "processing") {
        await db.updateTransaction(transactionId, {
          status: "completed",
          completedAt: new Date(),
        })

        // Update user balance for deposits
        if (transaction.type === "deposit") {
          const user = await db.getUserById(transaction.userId)
          if (user) {
            const netAmount = transaction.metadata?.netAmount || transaction.amount
            await db.updateUser(transaction.userId, {
              balance: user.balance + netAmount,
              totalDeposits: user.totalDeposits + transaction.amount,
            })
          }
        }
      }
    }

    return NextResponse.json({
      verification,
      message: verification.status === "verified" ? "Pagamento verificado com sucesso" : "Falha na verificação",
    })
  } catch (error) {
    console.error("Payment verification error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
