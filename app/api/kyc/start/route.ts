import { type NextRequest, NextResponse } from "next/server"
import { kycService } from "@/lib/kyc-system"

export async function POST(request: NextRequest) {
  try {
    const { userId, level = 1 } = await request.json()

    if (!userId) {
      return NextResponse.json(
        {
          error: "ID do usuário é obrigatório",
        },
        { status: 400 },
      )
    }

    // Validate KYC level
    if (![1, 2, 3].includes(level)) {
      return NextResponse.json(
        {
          error: "Nível KYC deve ser 1, 2 ou 3",
        },
        { status: 400 },
      )
    }

    // Start KYC process
    const verification = await kycService.startKYCProcess(userId, level)

    return NextResponse.json({
      success: true,
      verification,
      message: "Processo KYC iniciado com sucesso",
    })
  } catch (error) {
    console.error("KYC start error:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}

// Get KYC status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json(
        {
          error: "ID do usuário é obrigatório",
        },
        { status: 400 },
      )
    }

    const verification = kycService.getKYCStatus(userId)
    const riskAssessment = kycService.getUserRiskAssessment(userId)

    return NextResponse.json({
      verification,
      riskAssessment,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}
