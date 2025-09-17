import { type NextRequest, NextResponse } from "next/server"
import { kycService } from "@/lib/kyc-system"

export async function POST(request: NextRequest) {
  try {
    const { documentId, decision, reason, reviewerId } = await request.json()

    if (!documentId || !decision || !reviewerId) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: documentId, decision, reviewerId",
        },
        { status: 400 },
      )
    }

    if (!["approve", "reject"].includes(decision)) {
      return NextResponse.json(
        {
          error: 'Decisão deve ser "approve" ou "reject"',
        },
        { status: 400 },
      )
    }

    const success = await kycService.reviewDocument(documentId, reviewerId, decision, reason)

    if (success) {
      return NextResponse.json({
        success: true,
        message: `Documento ${decision === "approve" ? "aprovado" : "rejeitado"} com sucesso`,
      })
    } else {
      return NextResponse.json(
        {
          error: "Erro ao processar revisão",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("KYC review error:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}

// Get pending reviews
export async function GET() {
  try {
    const pendingReviews = kycService.getAllPendingReviews()

    return NextResponse.json({
      reviews: pendingReviews,
      count: pendingReviews.length,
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
