import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")
    const email = searchParams.get("email")

    if (userId) {
      const user = await db.getUserById(userId)
      if (!user) {
        return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
      }
      return NextResponse.json({ user })
    }

    if (email) {
      const user = await db.getUserByEmail(email)
      if (!user) {
        return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
      }
      return NextResponse.json({ user })
    }

    const users = await db.getAllUsers()
    return NextResponse.json({ users })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()

    // Validate required fields
    const requiredFields = ["email", "name", "cpf", "phone"]
    for (const field of requiredFields) {
      if (!userData[field]) {
        return NextResponse.json({ error: `Campo obrigatório: ${field}` }, { status: 400 })
      }
    }

    // Check if user already exists
    const existingUser = await db.getUserByEmail(userData.email)
    if (existingUser) {
      return NextResponse.json({ error: "Email já cadastrado" }, { status: 409 })
    }

    // Create user with default values
    const newUser = await db.createUser({
      ...userData,
      role: userData.role || "user",
      balance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalBonus: 0,
      kycStatus: "pending",
      kycDocuments: [],
      paymentMethods: [],
      lastLogin: new Date(),
      isActive: true,
      vipLevel: 1,
      referralCode: `REF${Date.now().toString().slice(-6)}`,
    })

    return NextResponse.json({ user: newUser }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")

    if (!userId) {
      return NextResponse.json({ error: "ID do usuário é obrigatório" }, { status: 400 })
    }

    const updates = await request.json()
    const updatedUser = await db.updateUser(userId, updates)

    if (!updatedUser) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
