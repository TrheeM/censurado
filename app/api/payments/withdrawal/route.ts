import { type NextRequest, NextResponse } from "next/server"
import { advancedPaymentSystem } from "@/lib/advanced-payment-system"

export async function POST(request: NextRequest) {
  try {
    const { userId, amount, currency = "BRL", method, destination, metadata } = await request.json()

    // Validate required fields
    if (!userId || !amount || !method || !destination) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: userId, amount, method, destination",
        },
        { status: 400 },
      )
    }

    // Validate amount
    if (amount <= 0) {
      return NextResponse.json(
        {
          error: "Valor deve ser maior que zero",
        },
        { status: 400 },
      )
    }

    // Validate destination based on method
    const validationError = validateWithdrawalDestination(method, destination)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    // Request withdrawal
    const result = await advancedPaymentSystem.requestWithdrawal({
      userId,
      amount: Number.parseFloat(amount),
      currency,
      method,
      destination,
      metadata,
    })

    if (result.success) {
      return NextResponse.json(
        {
          success: true,
          withdrawalId: result.withdrawalId,
          message: "Solicitação de saque criada com sucesso",
        },
        { status: 201 },
      )
    } else {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }
  } catch (error) {
    console.error("Withdrawal API error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

// Get user withdrawals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const withdrawalId = searchParams.get("withdrawalId")

    if (withdrawalId) {
      const withdrawal = advancedPaymentSystem.getWithdrawalById(withdrawalId)
      if (!withdrawal) {
        return NextResponse.json({ error: "Saque não encontrado" }, { status: 404 })
      }
      return NextResponse.json({ withdrawal })
    }

    if (userId) {
      const withdrawals = advancedPaymentSystem.getUserWithdrawals(userId)
      return NextResponse.json({ withdrawals })
    }

    // Admin only - get all withdrawals
    const withdrawals = advancedPaymentSystem.getAllWithdrawals()
    return NextResponse.json({ withdrawals })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

function validateWithdrawalDestination(method: string, destination: any): string | null {
  switch (method) {
    case "pix":
      if (!destination.pixKey) {
        return "Chave PIX é obrigatória"
      }
      break

    case "bank_transfer":
      const { bankAccount } = destination
      if (!bankAccount?.bank || !bankAccount?.agency || !bankAccount?.account || !bankAccount?.holderName) {
        return "Dados bancários incompletos"
      }
      break

    case "crypto_btc":
    case "crypto_eth":
    case "crypto_usdt":
      if (!destination.cryptoAddress) {
        return "Endereço de criptomoeda é obrigatório"
      }
      break

    default:
      return "Método de saque não suportado"
  }

  return null
}
