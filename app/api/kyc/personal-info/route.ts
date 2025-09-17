import { type NextRequest, NextResponse } from "next/server"
import { kycService } from "@/lib/kyc-system"

export async function POST(request: NextRequest) {
  try {
    const personalInfo = await request.json()

    if (!personalInfo.userId) {
      return NextResponse.json(
        {
          error: "ID do usuário é obrigatório",
        },
        { status: 400 },
      )
    }

    const success = await kycService.submitPersonalInfo(personalInfo.userId, personalInfo)

    if (success) {
      return NextResponse.json({
        success: true,
        message: "Informações pessoais salvas com sucesso",
      })
    } else {
      return NextResponse.json(
        {
          error: "Erro ao salvar informações pessoais",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Personal info error:", error)
    return NextResponse.json(
      {
        error: error.message || "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}
