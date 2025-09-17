import { type NextRequest, NextResponse } from "next/server"
import { kycService } from "@/lib/kyc-system"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const userId = formData.get("userId") as string
    const documentType = formData.get("documentType") as string
    const file = formData.get("file") as File

    if (!userId || !documentType || !file) {
      return NextResponse.json(
        {
          error: "Campos obrigatórios: userId, documentType, file",
        },
        { status: 400 },
      )
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    const result = await kycService.uploadDocument(userId, documentType, {
      name: file.name,
      size: file.size,
      type: file.type,
      data: buffer,
    })

    if (result.success) {
      return NextResponse.json({
        success: true,
        documentId: result.documentId,
        message: "Documento enviado com sucesso",
      })
    } else {
      return NextResponse.json(
        {
          error: result.error,
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Document upload error:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}
