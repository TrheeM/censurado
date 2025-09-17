import { type NextRequest, NextResponse } from "next/server"
import { securityService } from "@/lib/security-system"

export async function POST(request: NextRequest) {
  try {
    const { email, password, twoFactorCode } = await request.json()

    // Get device info
    const deviceInfo = {
      userAgent: request.headers.get("user-agent") || "",
      ip: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1",
    }

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        {
          error: "Email e senha são obrigatórios",
        },
        { status: 400 },
      )
    }

    // Authenticate user
    const authResult = await securityService.authenticateUser(email, password, deviceInfo)

    if (!authResult.success) {
      return NextResponse.json(
        {
          error: authResult.error,
        },
        { status: 401 },
      )
    }

    // Handle 2FA requirement
    if (authResult.requiresTwoFactor) {
      if (!twoFactorCode) {
        return NextResponse.json(
          {
            requiresTwoFactor: true,
            message: "Código 2FA necessário",
          },
          { status: 200 },
        )
      }

      // Verify 2FA code
      const twoFactorResult = await securityService.verifyTwoFactor(authResult.user.id, twoFactorCode, deviceInfo)

      if (!twoFactorResult.success) {
        return NextResponse.json(
          {
            error: twoFactorResult.error,
          },
          { status: 401 },
        )
      }

      return NextResponse.json({
        success: true,
        user: authResult.user,
        tokens: twoFactorResult.tokens,
      })
    }

    // Regular login success
    return NextResponse.json({
      success: true,
      user: authResult.user,
      tokens: authResult.tokens,
    })
  } catch (error) {
    console.error("Login API error:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
      },
      { status: 500 },
    )
  }
}
