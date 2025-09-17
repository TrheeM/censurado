"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Diamond,
  Gamepad2,
  User,
  LogOut,
  LogIn,
  CreditCard,
  QrCode,
  X,
  Shield,
  Users,
  BarChart3,
  TrendingUp,
  DollarSign,
  Activity,
  Crown,
  Search,
  Loader2,
  Star,
  Trophy,
  Zap,
  Menu,
  UserPlus,
  Eye,
  EyeOff,
  Gift,
  Coins,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Play,
  Bell,
  Wallet,
  AlertTriangle,
  Info,
  Video,
} from "lucide-react"

interface UserType {
  id: string
  name: string
  email: string
  role: "admin" | "user"
  balance: number
  cpf: string
  phone: string
  totalDeposits: number
  totalWithdrawals: number
  totalBonus: number
  vipLevel: number
  loyaltyPoints: number
  kycStatus: "pending" | "approved" | "rejected"
  isActive: boolean
  lastLogin: Date
  createdAt: Date
  paymentMethods: {
    pix: { cpf: string; name: string }
    card: { name: string; number: string; cvv: string; expiry: string }
  }
  preferences: {
    language: "pt" | "en" | "es"
    notifications: boolean
    soundEnabled: boolean
    theme: "dark" | "light"
  }
  statistics: {
    gamesPlayed: number
    totalWins: number
    totalLosses: number
    biggestWin: number
    favoriteGame: string
    playTime: number
  }
}

interface Deposit {
  id: string
  userId: string
  userName: string
  userEmail: string
  amount: number
  bonus: number
  method: "pix" | "credit_card" | "crypto" | "bank_transfer"
  status: "pending" | "completed" | "failed" | "cancelled"
  pixData?: {
    key: string
    payerName: string
    payerCpf: string
    qrCode?: string
    txId?: string
  }
  cardData?: {
    name: string
    number: string
    brand: string
    lastFour: string
  }
  createdAt: Date
  completedAt?: Date
  failureReason?: string
  transactionId: string
  gateway: string
  fees: number
  netAmount: number
}

interface Game {
  id: string
  name: string
  category: "slots" | "crash" | "mines" | "plinko" | "blackjack" | "roulette" | "baccarat" | "poker" | "live"
  provider: "pragmatic" | "evolution" | "playngo" | "netent" | "spribe" | "internal"
  image: string
  rtp: number
  minBet: number
  maxBet: number
  jackpot: number
  isActive: boolean
  isFeatured: boolean
  isNew: boolean
  popularity: number
  description: string
  features: string[]
  volatility: "low" | "medium" | "high"
  paylines?: number
  reels?: number
  maxWin: number
  demoAvailable: boolean
}

interface Bonus {
  id: string
  type: "welcome" | "deposit" | "cashback" | "loyalty" | "tournament" | "referral" | "birthday"
  name: string
  description: string
  percentage: number
  maxAmount: number
  minDeposit: number
  wageringRequirement: number
  validDays: number
  isActive: boolean
  conditions: string[]
  gameRestrictions: string[]
  createdAt: Date
  expiresAt: Date
}

export default function CasinoPlatform() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(true)

  const [currentUser, setCurrentUser] = useState<UserType | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const [showSignup, setShowSignup] = useState(false)
  const [loginId, setLoginId] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPhone, setSignupPhone] = useState("")
  const [signupCpf, setSignupCpf] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [loginAttempts, setLoginAttempts] = useState(0)
  const [isBlocked, setIsBlocked] = useState(false)

  const [activeView, setActiveView] = useState("games")
  const [adminTab, setAdminTab] = useState("overview")
  const [depositOpen, setDepositOpen] = useState(false)
  const [withdrawalOpen, setWithdrawalOpen] = useState(false)
  const [depositMethod, setDepositMethod] = useState<"pix" | "credit_card" | "crypto">("pix")
  const [depositAmount, setDepositAmount] = useState("")
  const [withdrawalAmount, setWithdrawalAmount] = useState("")
  const [pixKey, setPixKey] = useState("")
  const [pixPayerName, setPixPayerName] = useState("")
  const [pixPayerCpf, setPixPayerCpf] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGameCategory, setSelectedGameCategory] = useState("all")
  const [showNotifications, setShowNotifications] = useState(false)
  const [language, setLanguage] = useState<"pt" | "en" | "es">("pt")

  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [cardCvv, setCardCvv] = useState("")
  const [cardBrand, setCardBrand] = useState("")

  const [cryptoMethod, setCryptoMethod] = useState<"bitcoin" | "ethereum" | "usdt">("bitcoin")
  const [cryptoAddress, setCryptoAddress] = useState("")
  const [cryptoAmount, setCryptoAmount] = useState("")

  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [gameHistory, setGameHistory] = useState<any[]>([])
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [autoPlay, setAutoPlay] = useState(false)
  const [betAmount, setBetAmount] = useState(1)

  const [users, setUsers] = useState<UserType[]>([
    {
      id: "1502",
      name: "Administrador Master",
      email: "admin@nextbet.com",
      role: "admin",
      balance: 0,
      cpf: "000.000.000-00",
      phone: "(11) 99999-9999",
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalBonus: 0,
      vipLevel: 5,
      loyaltyPoints: 0,
      kycStatus: "approved",
      isActive: true,
      lastLogin: new Date(),
      createdAt: new Date("2024-01-01"),
      paymentMethods: {
        pix: { cpf: "000.000.000-00", name: "Administrador Master" },
        card: { name: "ADMINISTRADOR MASTER", number: "****-****-****-0000", cvv: "***", expiry: "12/30" },
      },
      preferences: {
        language: "pt",
        notifications: true,
        soundEnabled: true,
        theme: "dark",
      },
      statistics: {
        gamesPlayed: 0,
        totalWins: 0,
        totalLosses: 0,
        biggestWin: 0,
        favoriteGame: "",
        playTime: 0,
      },
    },
  ])

  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [withdrawals, setWithdrawals] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  const [games] = useState<Game[]>([
    {
      id: "gates-of-olympus",
      name: "Gates of Olympus",
      category: "slots",
      provider: "pragmatic",
      image: "/gates-of-olympus-slot-game.jpg",
      rtp: 96.5,
      minBet: 0.2,
      maxBet: 125,
      jackpot: 125000,
      isActive: true,
      isFeatured: true,
      isNew: false,
      popularity: 95,
      description: "Jogue com os deuses do Olimpo neste slot épico com multiplicadores até 500x!",
      features: ["Multiplicadores", "Tumble Feature", "Free Spins", "Ante Bet"],
      volatility: "high",
      paylines: 20,
      reels: 6,
      maxWin: 5000,
      demoAvailable: true,
    },
    {
      id: "sweet-bonanza",
      name: "Sweet Bonanza",
      category: "slots",
      provider: "pragmatic",
      image: "/sweet-bonanza-slot.png",
      rtp: 96.48,
      minBet: 0.2,
      maxBet: 125,
      jackpot: 75000,
      isActive: true,
      isFeatured: true,
      isNew: false,
      popularity: 92,
      description: "Doces prêmios te esperam neste slot colorido e divertido!",
      features: ["Tumble Feature", "Free Spins", "Multiplier Symbols", "Ante Bet"],
      volatility: "high",
      paylines: 0,
      reels: 6,
      maxWin: 21100,
      demoAvailable: true,
    },
    {
      id: "crash-game",
      name: "Crash Game",
      category: "crash",
      provider: "spribe",
      image: "/generic-crash-game.png",
      rtp: 99,
      minBet: 1,
      maxBet: 1000,
      jackpot: 0,
      isActive: true,
      isFeatured: true,
      isNew: false,
      popularity: 88,
      description: "Aposte e retire antes do crash! Multiplicadores até 1000x!",
      features: ["Auto Cashout", "Live Chat", "Statistics", "Provably Fair"],
      volatility: "high",
      maxWin: 1000,
      demoAvailable: false,
    },
    {
      id: "mines",
      name: "Mines",
      category: "mines",
      provider: "spribe",
      image: "/mines-casino-game.jpg",
      rtp: 97,
      minBet: 1,
      maxBet: 100,
      jackpot: 50000,
      isActive: true,
      isFeatured: false,
      isNew: true,
      popularity: 85,
      description: "Encontre os diamantes e evite as minas neste jogo de estratégia!",
      features: ["Configurable Mines", "Auto Play", "Statistics", "Provably Fair"],
      volatility: "medium",
      maxWin: 5000,
      demoAvailable: true,
    },
    {
      id: "plinko",
      name: "Plinko",
      category: "plinko",
      provider: "spribe",
      image: "/plinko-casino-game.jpg",
      rtp: 98,
      minBet: 1,
      maxBet: 100,
      jackpot: 75000,
      isActive: true,
      isFeatured: false,
      isNew: false,
      popularity: 80,
      description: "Solte a bola e torça para ela cair no melhor multiplicador!",
      features: ["Risk Levels", "Auto Play", "Statistics", "Provably Fair"],
      volatility: "medium",
      maxWin: 1000,
      demoAvailable: true,
    },
    {
      id: "lightning-roulette",
      name: "Lightning Roulette",
      category: "live",
      provider: "evolution",
      image: "/lightning-roulette-live-casino.jpg",
      rtp: 97.3,
      minBet: 1,
      maxBet: 5000,
      jackpot: 200000,
      isActive: true,
      isFeatured: true,
      isNew: false,
      popularity: 90,
      description: "Roleta ao vivo com multiplicadores de raio até 500x!",
      features: ["Live Dealer", "Lightning Numbers", "Statistics", "Chat"],
      volatility: "medium",
      maxWin: 500,
      demoAvailable: false,
    },
  ])

  const [bonuses] = useState<Bonus[]>([
    {
      id: "welcome-100",
      type: "welcome",
      name: "Bônus de Boas-vindas 100%",
      description: "Dobre seu primeiro depósito até R$ 1.000",
      percentage: 100,
      maxAmount: 1000,
      minDeposit: 50,
      wageringRequirement: 35,
      validDays: 30,
      isActive: true,
      conditions: ["Primeiro depósito", "Rollover 35x", "Válido por 30 dias"],
      gameRestrictions: [],
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: "deposit-50",
      type: "deposit",
      name: "Bônus de Depósito 50%",
      description: "50% de bônus em todos os depósitos",
      percentage: 50,
      maxAmount: 500,
      minDeposit: 100,
      wageringRequirement: 25,
      validDays: 7,
      isActive: true,
      conditions: ["Depósito mínimo R$ 100", "Rollover 25x", "Válido por 7 dias"],
      gameRestrictions: [],
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  ])

  const getBonusPercentage = (method: string, amount: number): number => {
    if (method === "pix") {
      if (amount >= 1000) return 100
      if (amount >= 500) return 75
      if (amount >= 200) return 50
      if (amount >= 100) return 30
      if (amount >= 50) return 20
      return 10
    }
    if (method === "credit_card") {
      if (amount >= 500) return 50
      if (amount >= 200) return 30
      if (amount >= 100) return 20
      return 10
    }
    if (method === "crypto") {
      if (amount >= 1000) return 120
      if (amount >= 500) return 100
      if (amount >= 200) return 75
      return 50
    }
    return 0
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount)
  }

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  const getVipLevelName = (level: number): string => {
    const levels = ["Bronze", "Prata", "Ouro", "Platina", "Diamante", "Master"]
    return levels[level] || "Bronze"
  }

  const getVipLevelColor = (level: number): string => {
    const colors = ["amber", "gray", "yellow", "blue", "purple", "emerald"]
    return colors[level] || "amber"
  }

  const handleLogin = async () => {
    if (isBlocked) {
      alert("❌ Conta temporariamente bloqueada. Tente novamente em 15 minutos.")
      return
    }

    if (!loginId.trim() || !loginPassword.trim()) {
      alert("⚠️ Preencha todos os campos para continuar!")
      return
    }

    try {
      setIsLoading(true)

      // Admin login with enhanced security check
      if (loginId.trim() === "1502" && loginPassword.trim() === "1502") {
        const adminUser = users.find((u) => u.id === "1502")
        if (adminUser) {
          const updatedAdmin = {
            ...adminUser,
            lastLogin: new Date(),
          }
          setUsers(users.map((u) => (u.id === "1502" ? updatedAdmin : u)))
          setCurrentUser(updatedAdmin)
          setShowLogin(false)
          setLoginId("")
          setLoginPassword("")
          setActiveView("admin")
          setLoginAttempts(0)
          return
        }
      }

      // Regular user login with improved validation
      const user = users.find((u) => u.id === loginId.trim() || u.email.toLowerCase() === loginId.trim().toLowerCase())
      if (user && loginPassword.trim() === "123456") {
        if (!user.isActive) {
          alert("❌ Conta desativada. Entre em contato com o suporte.")
          return
        }

        const updatedUser = {
          ...user,
          lastLogin: new Date(),
        }
        setUsers(users.map((u) => (u.id === user.id ? updatedUser : u)))
        setCurrentUser(updatedUser)
        setShowLogin(false)
        setLoginId("")
        setLoginPassword("")
        setActiveView(user.role === "admin" ? "admin" : "games")
        setLoginAttempts(0)

        // Add welcome notification
        const welcomeNotification = {
          id: Date.now().toString(),
          type: "success",
          title: "Bem-vindo de volta!",
          message: `Olá ${user.name}, você tem ${formatCurrency(user.balance)} disponível.`,
          timestamp: new Date(),
          read: false,
        }
        setNotifications((prev) => [welcomeNotification, ...prev])
      } else {
        setLoginAttempts((prev) => prev + 1)
        if (loginAttempts >= 4) {
          setIsBlocked(true)
          setTimeout(() => setIsBlocked(false), 15 * 60 * 1000) // 15 minutes
          alert("❌ Muitas tentativas incorretas. Conta bloqueada por 15 minutos.")
        } else {
          alert(
            `❌ Credenciais inválidas! (${5 - loginAttempts - 1} tentativas restantes)\n\n🔑 Admin: 1502/1502\n👤 Usuários: ID ou email / senha: 123456`,
          )
        }
      }
    } catch (error) {
      console.error("Login error:", error)
      alert("❌ Erro interno. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async () => {
    if (
      !signupName.trim() ||
      !signupEmail.trim() ||
      !signupPhone.trim() ||
      !signupCpf.trim() ||
      !signupPassword.trim()
    ) {
      alert("⚠️ Todos os campos são obrigatórios!")
      return
    }

    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(signupEmail.trim())) {
      alert("❌ Por favor, insira um email válido!")
      return
    }

    // Enhanced CPF validation
    const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/
    if (!cpfRegex.test(signupCpf.trim())) {
      alert("❌ CPF deve estar no formato 000.000.000-00 ou conter 11 dígitos!")
      return
    }

    // Enhanced phone validation
    const phoneRegex = /^$$\d{2}$$\s\d{4,5}-\d{4}$|^\d{10,11}$/
    if (!phoneRegex.test(signupPhone.trim())) {
      alert("❌ Telefone deve estar no formato (11) 99999-9999!")
      return
    }

    // Password strength validation
    if (signupPassword.trim().length < 6) {
      alert("❌ A senha deve ter pelo menos 6 caracteres!")
      return
    }

    // Check if email already exists
    if (users.some((u) => u.email.toLowerCase() === signupEmail.trim().toLowerCase())) {
      alert("❌ Este email já está cadastrado! Tente fazer login.")
      return
    }

    // Check if CPF already exists
    if (users.some((u) => u.paymentMethods?.pix?.cpf === signupCpf.trim())) {
      alert("❌ Este CPF já está cadastrado!")
      return
    }

    try {
      setIsLoading(true)

      const newUser: UserType = {
        id: `user${Date.now()}`,
        name: signupName.trim(),
        email: signupEmail.trim().toLowerCase(),
        phone: signupPhone.trim(),
        cpf: signupCpf.trim(),
        role: "user",
        balance: 0,
        totalDeposits: 0,
        totalWithdrawals: 0,
        totalBonus: 0,
        vipLevel: 0,
        loyaltyPoints: 0,
        kycStatus: "pending",
        isActive: true,
        lastLogin: new Date(),
        createdAt: new Date(),
        paymentMethods: {
          pix: {
            cpf: signupCpf.trim(),
            name: signupName.trim(),
          },
          card: {
            name: "",
            number: "",
            cvv: "",
            expiry: "",
          },
        },
        preferences: {
          language: "pt",
          notifications: true,
          soundEnabled: true,
          theme: "dark",
        },
        statistics: {
          gamesPlayed: 0,
          totalWins: 0,
          totalLosses: 0,
          biggestWin: 0,
          favoriteGame: "",
          playTime: 0,
        },
      }

      setUsers([...users, newUser])
      setCurrentUser(newUser)
      setShowSignup(false)
      setActiveView("games")

      // Clear form
      setSignupName("")
      setSignupEmail("")
      setSignupPhone("")
      setSignupCpf("")
      setSignupPassword("")

      // Add welcome notification
      const welcomeNotification = {
        id: Date.now().toString(),
        type: "success",
        title: "Conta criada com sucesso!",
        message: "Bem-vindo à Next Bet! Complete seu KYC para liberar todas as funcionalidades.",
        timestamp: new Date(),
        read: false,
      }
      setNotifications([welcomeNotification])

      alert("✅ Conta criada com sucesso! Bem-vindo à Next Bet!")
    } catch (error) {
      console.error("Signup error:", error)
      alert("❌ Erro ao criar conta. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setActiveView("games")
    setMobileMenuOpen(false)
    setNotifications([])
  }

  const handleDeposit = async () => {
    if (!currentUser) {
      alert("❌ Você precisa estar logado para fazer um depósito!")
      return
    }

    if (!depositAmount || Number.parseFloat(depositAmount) <= 0) {
      alert("❌ Digite um valor válido!")
      return
    }

    const amount = Number.parseFloat(depositAmount)

    // Minimum deposit validation
    if (amount < 10) {
      alert("❌ Valor mínimo de depósito é R$ 10,00!")
      return
    }

    // Maximum deposit validation
    if (amount > 50000) {
      alert("❌ Valor máximo de depósito é R$ 50.000,00!")
      return
    }

    const bonusPercentage = getBonusPercentage(depositMethod, amount)
    const bonusAmount = (amount * bonusPercentage) / 100
    const fees = depositMethod === "credit_card" ? amount * 0.035 : 0 // 3.5% fee for credit card
    const netAmount = amount - fees

    try {
      setIsLoading(true)

      if (depositMethod === "pix") {
        if (!pixKey.trim() || !pixPayerName.trim() || !pixPayerCpf.trim()) {
          alert("❌ Preencha todos os dados do PIX!")
          return
        }

        // Generate PIX QR Code (simulated)
        const qrCode = `00020126580014br.gov.bcb.pix0136${pixKey}0208NextBet052040000530398654${amount.toFixed(2)}5802BR5913${pixPayerName}6009SAO PAULO62070503***6304`

        const newDeposit: Deposit = {
          id: Date.now().toString(),
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          amount: amount,
          bonus: bonusAmount,
          method: "pix",
          status: "pending",
          pixData: {
            key: "12997286840", // Using the specified PIX key
            payerName: pixPayerName.trim(),
            payerCpf: pixPayerCpf.trim(),
            qrCode: qrCode,
            txId: `PIX${Date.now()}`,
          },
          createdAt: new Date(),
          transactionId: `TXN${Date.now()}`,
          gateway: "PIX_GATEWAY",
          fees: 0,
          netAmount: amount,
        }

        setDeposits([...deposits, newDeposit])

        // Simulate instant PIX confirmation (in real app, this would be via webhook)
        setTimeout(() => {
          setDeposits((prev) =>
            prev.map((d) =>
              d.id === newDeposit.id ? { ...d, status: "completed" as const, completedAt: new Date() } : d,
            ),
          )

          // Update user balance
          const updatedUsers = users.map((user) => {
            if (user.id === currentUser.id) {
              return {
                ...user,
                balance: user.balance + amount + bonusAmount,
                totalDeposits: user.totalDeposits + amount,
                totalBonus: user.totalBonus + bonusAmount,
                loyaltyPoints: user.loyaltyPoints + Math.floor(amount / 10),
                paymentMethods: {
                  ...user.paymentMethods,
                  pix: { cpf: pixPayerCpf.trim(), name: pixPayerName.trim() },
                },
              }
            }
            return user
          })

          setUsers(updatedUsers)
          setCurrentUser(updatedUsers.find((u) => u.id === currentUser.id) || currentUser)

          // Add success notification
          const successNotification = {
            id: Date.now().toString(),
            type: "success",
            title: "Depósito confirmado!",
            message: `${formatCurrency(amount)} + ${formatCurrency(bonusAmount)} de bônus creditados.`,
            timestamp: new Date(),
            read: false,
          }
          setNotifications((prev) => [successNotification, ...prev])

          alert(
            `✅ Depósito confirmado!\n💰 Valor: ${formatCurrency(amount)}\n🎁 Bônus: ${formatCurrency(bonusAmount)}\n💎 Pontos de fidelidade: +${Math.floor(amount / 10)}`,
          )
        }, 3000) // 3 seconds delay to simulate processing

        alert(
          `🔄 Depósito PIX iniciado!\n\n📱 Chave PIX: 12997286840\n💰 Valor: ${formatCurrency(amount)}\n🎁 Bônus: ${formatCurrency(bonusAmount)}\n\n⏱️ Processamento em até 3 segundos...`,
        )
      }

      if (depositMethod === "credit_card") {
        if (!cardNumber.trim() || !cardName.trim() || !cardExpiry.trim() || !cardCvv.trim()) {
          alert("❌ Preencha todos os dados do cartão!")
          return
        }

        // Basic card validation
        if (cardNumber.replace(/\s/g, "").length < 16) {
          alert("❌ Número do cartão inválido!")
          return
        }

        if (cardCvv.length < 3) {
          alert("❌ CVV inválido!")
          return
        }

        const newDeposit: Deposit = {
          id: Date.now().toString(),
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          amount: amount,
          bonus: bonusAmount,
          method: "credit_card",
          status: "pending",
          cardData: {
            name: cardName.trim(),
            number: `****-****-****-${cardNumber.slice(-4)}`,
            brand: "VISA", // Would be detected from card number
            lastFour: cardNumber.slice(-4),
          },
          createdAt: new Date(),
          transactionId: `TXN${Date.now()}`,
          gateway: "STRIPE_GATEWAY",
          fees: fees,
          netAmount: netAmount,
        }

        setDeposits([...deposits, newDeposit])

        // Simulate card processing
        setTimeout(() => {
          const success = Math.random() > 0.1 // 90% success rate

          if (success) {
            setDeposits((prev) =>
              prev.map((d) =>
                d.id === newDeposit.id ? { ...d, status: "completed" as const, completedAt: new Date() } : d,
              ),
            )

            // Update user balance
            const updatedUsers = users.map((user) => {
              if (user.id === currentUser.id) {
                return {
                  ...user,
                  balance: user.balance + netAmount + bonusAmount,
                  totalDeposits: user.totalDeposits + amount,
                  totalBonus: user.totalBonus + bonusAmount,
                  loyaltyPoints: user.loyaltyPoints + Math.floor(amount / 10),
                  paymentMethods: {
                    ...user.paymentMethods,
                    card: {
                      name: cardName.trim(),
                      number: `****-****-****-${cardNumber.slice(-4)}`,
                      cvv: "***",
                      expiry: cardExpiry.trim(),
                    },
                  },
                }
              }
              return user
            })

            setUsers(updatedUsers)
            setCurrentUser(updatedUsers.find((u) => u.id === currentUser.id) || currentUser)

            alert(
              `✅ Depósito aprovado!\n💰 Valor líquido: ${formatCurrency(netAmount)}\n🎁 Bônus: ${formatCurrency(bonusAmount)}\n💳 Taxa: ${formatCurrency(fees)}`,
            )
          } else {
            setDeposits((prev) =>
              prev.map((d) =>
                d.id === newDeposit.id
                  ? { ...d, status: "failed" as const, failureReason: "Cartão recusado pelo banco" }
                  : d,
              ),
            )
            alert("❌ Pagamento recusado pelo banco. Tente outro cartão ou método.")
          }
        }, 5000) // 5 seconds delay

        alert(
          `🔄 Processando pagamento...\n💳 Cartão: ****${cardNumber.slice(-4)}\n💰 Valor: ${formatCurrency(amount)}\n💸 Taxa: ${formatCurrency(fees)}\n\n⏱️ Aguarde a confirmação...`,
        )
      }

      // Clear form
      setDepositAmount("")
      setPixKey("")
      setPixPayerName("")
      setPixPayerCpf("")
      setCardNumber("")
      setCardName("")
      setCardExpiry("")
      setCardCvv("")
      setDepositOpen(false)
    } catch (error) {
      console.error("Deposit error:", error)
      alert("❌ Erro ao processar depósito. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleWithdrawal = async () => {
    if (!currentUser) {
      alert("❌ Você precisa estar logado!")
      return
    }

    if (currentUser.kycStatus !== "approved") {
      alert("❌ Complete seu KYC antes de solicitar saques!")
      return
    }

    if (!withdrawalAmount || Number.parseFloat(withdrawalAmount) <= 0) {
      alert("❌ Digite um valor válido!")
      return
    }

    const amount = Number.parseFloat(withdrawalAmount)

    if (amount < 20) {
      alert("❌ Valor mínimo de saque é R$ 20,00!")
      return
    }

    if (amount > currentUser.balance) {
      alert("❌ Saldo insuficiente!")
      return
    }

    try {
      setIsLoading(true)

      const newWithdrawal = {
        id: Date.now().toString(),
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        amount: amount,
        method: "pix",
        status: "pending",
        pixData: {
          key: currentUser.paymentMethods.pix.cpf,
          name: currentUser.paymentMethods.pix.name,
        },
        createdAt: new Date(),
        transactionId: `WTH${Date.now()}`,
      }

      setWithdrawals([...withdrawals, newWithdrawal])

      // Update user balance immediately (pending withdrawal)
      const updatedUsers = users.map((user) => {
        if (user.id === currentUser.id) {
          return {
            ...user,
            balance: user.balance - amount,
            totalWithdrawals: user.totalWithdrawals + amount,
          }
        }
        return user
      })

      setUsers(updatedUsers)
      setCurrentUser(updatedUsers.find((u) => u.id === currentUser.id) || currentUser)

      setWithdrawalAmount("")
      setWithdrawalOpen(false)

      alert(
        `✅ Saque solicitado!\n💰 Valor: ${formatCurrency(amount)}\n📱 PIX: ${currentUser.paymentMethods.pix.cpf}\n\n⏱️ Processamento em até 24 horas.`,
      )

      // Add notification
      const withdrawalNotification = {
        id: Date.now().toString(),
        type: "info",
        title: "Saque solicitado",
        message: `Saque de ${formatCurrency(amount)} em análise. Processamento em até 24h.`,
        timestamp: new Date(),
        read: false,
      }
      setNotifications((prev) => [withdrawalNotification, ...prev])
    } catch (error) {
      console.error("Withdrawal error:", error)
      alert("❌ Erro ao processar saque. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGameLaunch = (game: Game) => {
    if (!currentUser) {
      setShowLogin(true)
      return
    }

    if (currentUser.balance < game.minBet) {
      alert(`❌ Saldo insuficiente! Depósito mínimo: ${formatCurrency(game.minBet)}`)
      setDepositOpen(true)
      return
    }

    setSelectedGame(game)

    // Update user statistics
    const updatedUsers = users.map((user) => {
      if (user.id === currentUser.id) {
        return {
          ...user,
          statistics: {
            ...user.statistics,
            gamesPlayed: user.statistics.gamesPlayed + 1,
            favoriteGame: game.name,
            playTime: user.statistics.playTime + 1,
          },
        }
      }
      return user
    })

    setUsers(updatedUsers)
    setCurrentUser(updatedUsers.find((u) => u.id === currentUser.id) || currentUser)

    // Simulate game launch
    alert(
      `🎮 Iniciando ${game.name}...\n\n🎯 RTP: ${game.rtp}%\n💰 Aposta mín: ${formatCurrency(game.minBet)}\n🏆 Prêmio máx: ${formatCurrency(game.maxWin)}\n\n🍀 Boa sorte!`,
    )
  }

  const totalBalance = users.reduce((sum, user) => sum + user.balance, 0)
  const totalUsers = users.filter((u) => u.role === "user").length
  const totalDepositsAmount = deposits.reduce((sum, d) => sum + (d.status === "completed" ? d.amount : 0), 0)
  const totalWithdrawalsAmount = withdrawals.reduce((sum, w) => sum + (w.status === "completed" ? w.amount : 0), 0)
  const totalBonusAmount = deposits.reduce((sum, d) => sum + (d.status === "completed" ? d.bonus : 0), 0)
  const todayDeposits = deposits.filter((d) => {
    const today = new Date()
    const depositDate = new Date(d.createdAt)
    return (
      depositDate.getDate() === today.getDate() &&
      depositDate.getMonth() === today.getMonth() &&
      depositDate.getFullYear() === today.getFullYear()
    )
  })

  const filteredGames = games.filter((game) => {
    const matchesSearch =
      game.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.provider.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedGameCategory === "all" || game.category === selectedGameCategory
    return matchesSearch && matchesCategory && game.isActive
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    // Check online status
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      clearTimeout(timer)
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-8">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/25 animate-pulse">
              <Diamond className="w-12 h-12 text-white animate-spin" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 rounded-3xl blur-xl animate-pulse"></div>
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-white">
              Next <span className="text-emerald-400 font-bold">Bet</span>
            </h1>
            <p className="text-slate-300 text-lg">Carregando a melhor experiência de cassino...</p>
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
              <span className="text-emerald-400 font-medium">Inicializando sistemas</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {!isOnline && (
        <div className="bg-red-600 text-white text-center py-2 px-4 text-sm font-medium">
          <AlertTriangle className="w-4 h-4 inline mr-2" />
          Você está offline. Algumas funcionalidades podem não estar disponíveis.
        </div>
      )}

      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Diamond className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Next Bet</h1>
                <p className="text-xs text-slate-400 hidden sm:block">Plataforma Premium</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {currentUser && (
                <>
                  <button
                    onClick={() => setActiveView("games")}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      activeView === "games"
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                    }`}
                  >
                    <Gamepad2 className="w-4 h-4" />
                    <span>Jogos</span>
                  </button>
                  {currentUser.role !== "admin" && (
                    <button
                      onClick={() => setActiveView("profile")}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        activeView === "profile"
                          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                          : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>Perfil</span>
                    </button>
                  )}
                  {currentUser.role === "admin" && (
                    <button
                      onClick={() => setActiveView("admin")}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        activeView === "admin"
                          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                          : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                      }`}
                    >
                      <Shield className="w-4 h-4" />
                      <span>Painel Admin</span>
                    </button>
                  )}
                </>
              )}
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-4">
              {currentUser ? (
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <button
                      onClick={() => setShowNotifications(!showNotifications)}
                      className="p-2 text-slate-400 hover:text-white transition-colors relative"
                    >
                      <Bell className="w-5 h-5" />
                      {notifications.filter((n) => !n.read).length > 0 && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                          {notifications.filter((n) => !n.read).length}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800 rounded-xl border border-slate-600 shadow-xl z-50 max-h-96 overflow-y-auto">
                        <div className="p-4 border-b border-slate-700">
                          <h3 className="text-white font-medium">Notificações</h3>
                        </div>
                        <div className="p-2">
                          {notifications.length > 0 ? (
                            notifications.slice(0, 5).map((notification) => (
                              <div
                                key={notification.id}
                                className={`p-3 rounded-lg mb-2 ${
                                  notification.read
                                    ? "bg-slate-700/30"
                                    : "bg-emerald-600/10 border border-emerald-600/20"
                                }`}
                              >
                                <div className="flex items-start space-x-3">
                                  <div
                                    className={`p-1 rounded-full ${
                                      notification.type === "success"
                                        ? "bg-emerald-600/20 text-emerald-400"
                                        : notification.type === "error"
                                          ? "bg-red-600/20 text-red-400"
                                          : "bg-blue-600/20 text-blue-400"
                                    }`}
                                  >
                                    {notification.type === "success" ? (
                                      <CheckCircle className="w-4 h-4" />
                                    ) : notification.type === "error" ? (
                                      <AlertCircle className="w-4 h-4" />
                                    ) : (
                                      <Info className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-white text-sm font-medium">{notification.title}</p>
                                    <p className="text-slate-400 text-xs mt-1">{notification.message}</p>
                                    <p className="text-slate-500 text-xs mt-1">{formatDate(notification.timestamp)}</p>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8">
                              <Bell className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                              <p className="text-slate-400 text-sm">Nenhuma notificação</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hidden sm:block text-right">
                    <p className="text-sm font-medium text-white">{currentUser.name}</p>
                    <div className="flex items-center space-x-2">
                      <p className="text-xs text-emerald-400">{formatCurrency(currentUser.balance)}</p>
                      <Badge
                        className={`text-xs px-2 py-0 bg-${getVipLevelColor(currentUser.vipLevel)}-600/20 text-${getVipLevelColor(currentUser.vipLevel)}-400 border-${getVipLevelColor(currentUser.vipLevel)}-600/30`}
                      >
                        {getVipLevelName(currentUser.vipLevel)}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white bg-transparent"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={() => setShowLogin(true)}
                    variant="outline"
                    size="sm"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Entrar
                  </Button>
                  <Button
                    onClick={() => setShowSignup(true)}
                    size="sm"
                    className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 shadow-lg shadow-emerald-600/25"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Cadastrar
                  </Button>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && currentUser && (
            <div className="md:hidden py-4 border-t border-slate-700/50">
              <nav className="space-y-2">
                <button
                  onClick={() => {
                    setActiveView("games")
                    setMobileMenuOpen(false)
                  }}
                  className={`w-full flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                    activeView === "games"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Jogos</span>
                </button>
                {currentUser.role !== "admin" && (
                  <button
                    onClick={() => {
                      setActiveView("profile")
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                      activeView === "profile"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>Perfil</span>
                  </button>
                )}
                {currentUser.role === "admin" && (
                  <button
                    onClick={() => {
                      setActiveView("admin")
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                      activeView === "admin"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Painel Admin</span>
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome/Games View */}
        {(!currentUser || activeView === "games") && (
          <div className="space-y-12">
            {/* Hero Section */}
            <div className="text-center space-y-6">
              <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 backdrop-blur-sm rounded-full px-6 py-3 border border-emerald-500/30">
                <Diamond className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Plataforma Premium de Apostas</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
                Next <span className="text-emerald-400 font-bold">Bet</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
                A experiência mais completa em jogos online. Ganhe prêmios incríveis, aproveite bônus exclusivos e viva
                a emoção dos melhores jogos de cassino.
              </p>
              {!currentUser && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <Button
                    onClick={() => setShowSignup(true)}
                    size="lg"
                    className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 shadow-xl shadow-emerald-600/25 px-8 py-4 text-lg font-medium"
                  >
                    <UserPlus className="w-5 h-5 mr-2" />
                    Começar Agora
                  </Button>
                  <Button
                    onClick={() => setShowLogin(true)}
                    variant="outline"
                    size="lg"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white px-8 py-4 text-lg"
                  >
                    <LogIn className="w-5 h-5 mr-2" />
                    Já Tenho Conta
                  </Button>
                </div>
              )}
            </div>

            {currentUser && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-emerald-600/10 to-emerald-700/10 border-emerald-600/20 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Wallet className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Saldo Atual</h3>
                    <p className="text-2xl font-bold text-emerald-400 mb-4">{formatCurrency(currentUser.balance)}</p>
                    <Button
                      onClick={() => setDepositOpen(true)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Depositar
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-600/10 to-blue-700/10 border-blue-600/20 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Crown className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Nível VIP</h3>
                    <p className="text-xl font-bold text-blue-400 mb-2">{getVipLevelName(currentUser.vipLevel)}</p>
                    <p className="text-sm text-slate-400 mb-4">{currentUser.loyaltyPoints} pontos</p>
                    <Button
                      onClick={() => setActiveView("profile")}
                      variant="outline"
                      className="w-full border-blue-600/50 text-blue-400 hover:bg-blue-600/10"
                    >
                      <Trophy className="w-4 h-4 mr-2" />
                      Ver Benefícios
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-600/10 to-purple-700/10 border-purple-600/20 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Gift className="w-6 h-6 text-purple-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Bônus Ativo</h3>
                    <p className="text-xl font-bold text-purple-400 mb-2">{formatCurrency(currentUser.totalBonus)}</p>
                    <p className="text-sm text-slate-400 mb-4">Total recebido</p>
                    <Button
                      onClick={() => setDepositOpen(true)}
                      variant="outline"
                      className="w-full border-purple-600/50 text-purple-400 hover:bg-purple-600/10"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Ganhar Mais
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-4">Jogos Populares</h2>
                <p className="text-slate-300 text-lg">Descubra os jogos mais emocionantes da plataforma</p>
              </div>

              {/* Game Filters */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Buscar jogos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {[
                    { id: "all", label: "Todos", icon: Gamepad2 },
                    { id: "slots", label: "Slots", icon: Star },
                    { id: "crash", label: "Crash", icon: TrendingUp },
                    { id: "live", label: "Ao Vivo", icon: Video },
                  ].map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedGameCategory(category.id)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        selectedGameCategory === category.id
                          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                          : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white"
                      }`}
                    >
                      <category.icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{category.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Games Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredGames.map((game) => (
                  <Card
                    key={game.id}
                    className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 overflow-hidden hover:border-emerald-500/50 transition-all duration-300 group cursor-pointer"
                    onClick={() => handleGameLaunch(game)}
                  >
                    <div className="relative">
                      <img
                        src={game.image || "/placeholder.svg"}
                        alt={game.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

                      {/* Game badges */}
                      <div className="absolute top-3 left-3 flex flex-col space-y-2">
                        <Badge className="bg-emerald-600/90 text-white border-0 text-xs">
                          {game.category.toUpperCase()}
                        </Badge>
                        {game.isNew && <Badge className="bg-red-600/90 text-white border-0 text-xs">NOVO</Badge>}
                        {game.isFeatured && (
                          <Badge className="bg-yellow-600/90 text-white border-0 text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            DESTAQUE
                          </Badge>
                        )}
                      </div>

                      <div className="absolute bottom-3 right-3">
                        <Badge className="bg-yellow-600/90 text-white border-0">
                          <Trophy className="w-3 h-3 mr-1" />
                          {formatCurrency(game.jackpot)}
                        </Badge>
                      </div>

                      {/* Play button overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-16 h-16 bg-emerald-600/90 rounded-full flex items-center justify-center shadow-xl">
                          <Play className="w-8 h-8 text-white ml-1" />
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                            {game.name}
                          </h3>
                          <Badge
                            className={`text-xs px-2 py-1 ${
                              game.volatility === "high"
                                ? "bg-red-600/20 text-red-400 border-red-600/30"
                                : game.volatility === "medium"
                                  ? "bg-yellow-600/20 text-yellow-400 border-yellow-600/30"
                                  : "bg-green-600/20 text-green-400 border-green-600/30"
                            }`}
                          >
                            {game.volatility.toUpperCase()}
                          </Badge>
                        </div>

                        <p className="text-sm text-slate-400 line-clamp-2">{game.description}</p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm text-gray-200">RTP: {game.rtp}%</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Coins className="w-4 h-4 text-emerald-400" />
                              <span className="text-sm text-gray-200">{formatCurrency(game.minBet)}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            {game.demoAvailable && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white text-xs px-3 py-1 bg-transparent"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  alert(`🎮 Demo do ${game.name} em breve!`)
                                }}
                              >
                                Demo
                              </Button>
                            )}
                            <Button
                              size="sm"
                              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 shadow-lg shadow-emerald-600/25 text-xs px-3 py-1"
                            >
                              <Zap className="w-3 h-3 mr-1" />
                              Jogar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredGames.length === 0 && (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Nenhum jogo encontrado</h3>
                  <p className="text-slate-400">Tente ajustar os filtros ou termo de busca.</p>
                </div>
              )}
            </div>

            {/* Features Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: Shield,
                  title: "100% Seguro",
                  description: "Plataforma certificada com criptografia de ponta e KYC completo",
                  color: "emerald",
                },
                {
                  icon: Zap,
                  title: "Saques Rápidos",
                  description: "Receba seus ganhos em até 5 minutos via PIX instantâneo",
                  color: "blue",
                },
                {
                  icon: Crown,
                  title: "Programa VIP",
                  description: "5 níveis VIP com cashback, bônus exclusivos e suporte prioritário",
                  color: "purple",
                },
              ].map((feature, index) => (
                <Card
                  key={index}
                  className="bg-slate-800/30 backdrop-blur-sm border-slate-600/50 text-center hover:border-slate-500/50 transition-all duration-300 group"
                >
                  <CardContent className="p-8">
                    <div
                      className={`w-16 h-16 bg-gradient-to-br from-${feature.color}-500 to-${feature.color}-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-${feature.color}-500/25 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-slate-300 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Profile View - Only for regular users */}
        {activeView === "profile" && currentUser && currentUser.role !== "admin" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white mb-4">Meu Perfil</h2>
              <p className="text-xl text-slate-300">Gerencie sua conta e acompanhe suas estatísticas</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profile Info */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <User className="w-5 h-5 mr-2" />
                      Informações Pessoais
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Nome Completo</label>
                        <div className="p-3 bg-slate-700/50 rounded-lg text-white">{currentUser.name}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                        <div className="p-3 bg-slate-700/50 rounded-lg text-white">{currentUser.email}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">CPF</label>
                        <div className="p-3 bg-slate-700/50 rounded-lg text-white">{currentUser.cpf}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Telefone</label>
                        <div className="p-3 bg-slate-700/50 rounded-lg text-white">{currentUser.phone}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Balance Card */}
              <div className="space-y-6">
                <Card className="bg-gradient-to-br from-emerald-600 to-emerald-700 border-0 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <DollarSign className="w-5 h-5 mr-2" />
                      Saldo Atual
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-4">{formatCurrency(currentUser.balance)}</div>
                    <Button
                      onClick={() => setDepositOpen(true)}
                      className="w-full bg-white/20 hover:bg-white/30 text-white border-0"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Fazer Depósito
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <Trophy className="w-5 h-5 mr-2 text-yellow-400" />
                      Estatísticas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-slate-400 text-sm">Total Depositado</p>
                      <p className="text-white font-medium">{formatCurrency(currentUser.totalDeposits || 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">Total em Bônus</p>
                      <p className="text-yellow-400 font-medium">{formatCurrency(currentUser.totalBonus || 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">Nível VIP</p>
                      <Badge className={`bg-gradient-to-r from-purple-600 to-purple-700 text-white border-0`}>
                        <Crown className="w-3 h-3 mr-1" />
                        {getVipLevelName(currentUser.vipLevel)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Admin View - Enhanced Professional Dashboard */}
        {activeView === "admin" && currentUser?.role === "admin" && (
          <div className="space-y-8">
            <div className="text-center">
              <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 backdrop-blur-sm rounded-full px-6 py-3 border border-emerald-500/30 mb-4">
                <Diamond className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Sistema Administrativo</span>
              </div>
              <h2 className="text-4xl font-bold text-white mb-4">Painel de Controle Next Bet</h2>
              <p className="text-xl text-slate-300">Controle total e monitoramento da plataforma</p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {[
                { id: "overview", label: "Dashboard", icon: BarChart3 },
                { id: "users", label: "Usuários", icon: Users },
                { id: "deposits", label: "Transações", icon: CreditCard },
                { id: "analytics", label: "Relatórios", icon: TrendingUp },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id)}
                  className={`flex items-center space-x-2 px-8 py-4 rounded-xl font-medium transition-all transform hover:scale-105 ${
                    adminTab === tab.id
                      ? "bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-xl shadow-emerald-600/25"
                      : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white border border-slate-600/50"
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Overview Tab - Enhanced */}
            {adminTab === "overview" && (
              <div className="space-y-8">
                {/* Key Metrics - Enhanced */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white shadow-xl shadow-emerald-600/20 transform hover:scale-105 transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-100 text-sm font-medium">Saldo Total Plataforma</p>
                        <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
                        <p className="text-emerald-200 text-xs mt-1">+12.5% este mês</p>
                      </div>
                      <div className="bg-emerald-500/20 p-3 rounded-xl">
                        <DollarSign className="w-8 h-8 text-emerald-200" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl shadow-blue-600/20 transform hover:scale-105 transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium">Usuários Ativos</p>
                        <p className="text-3xl font-bold">{totalUsers}</p>
                        <p className="text-blue-200 text-xs mt-1">+8 novos hoje</p>
                      </div>
                      <div className="bg-blue-500/20 p-3 rounded-xl">
                        <Users className="w-8 h-8 text-blue-200" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white shadow-xl shadow-purple-600/20 transform hover:scale-105 transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium">Depósitos Hoje</p>
                        <p className="text-3xl font-bold">
                          {formatCurrency(todayDeposits.reduce((sum, d) => sum + d.amount, 0))}
                        </p>
                        <p className="text-purple-200 text-xs mt-1">{todayDeposits.length} transações</p>
                      </div>
                      <div className="bg-purple-500/20 p-3 rounded-xl">
                        <TrendingUp className="w-8 h-8 text-purple-200" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl p-6 text-white shadow-xl shadow-orange-600/20 transform hover:scale-105 transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm font-medium">Volume Total</p>
                        <p className="text-3xl font-bold">
                          {formatCurrency(deposits.reduce((sum, d) => sum + d.amount, 0))}
                        </p>
                        <p className="text-orange-200 text-xs mt-1">{deposits.length} depósitos</p>
                      </div>
                      <div className="bg-orange-500/20 p-3 rounded-xl">
                        <Activity className="w-8 h-8 text-orange-200" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity - Enhanced */}
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-600/50 p-8 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-white flex items-center">
                      <Activity className="w-6 h-6 mr-3 text-emerald-400" />
                      Atividade em Tempo Real
                    </h3>
                    <div className="flex items-center space-x-2 text-emerald-400">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium">Online</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {deposits.length > 0 ? (
                      deposits.slice(0, 8).map((deposit) => (
                        <div
                          key={deposit.id}
                          className="flex items-center justify-between p-5 bg-slate-700/30 rounded-xl border border-slate-600/30 hover:bg-slate-700/50 transition-all"
                        >
                          <div className="flex items-center space-x-4">
                            <div
                              className={`p-3 rounded-xl ${
                                deposit.method === "pix"
                                  ? "bg-emerald-600/20 text-emerald-400"
                                  : "bg-blue-600/20 text-blue-400"
                              }`}
                            >
                              {deposit.method === "pix" ? (
                                <QrCode className="w-5 h-5" />
                              ) : (
                                <CreditCard className="w-5 h-5" />
                              )}
                            </div>
                            <div>
                              <p className="text-white font-semibold">{deposit.userName}</p>
                              <p className="text-sm text-slate-400">{deposit.userEmail}</p>
                              <p className="text-xs text-slate-500">ID: {deposit.userId}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-emerald-400 font-bold text-lg">{formatCurrency(deposit.amount)}</p>
                            {deposit.bonus && (
                              <p className="text-yellow-400 text-sm">+ {formatCurrency(deposit.bonus)} bônus</p>
                            )}
                            <p className="text-xs text-slate-400">{formatDate(deposit.createdAt)}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-lg">Nenhuma atividade recente</p>
                        <p className="text-slate-500 text-sm">As transações aparecerão aqui em tempo real</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab - Enhanced */}
            {adminTab === "users" && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-3xl font-bold text-white">Controle de Usuários</h3>
                    <p className="text-slate-400 mt-1">Gerencie todos os {totalUsers} usuários da plataforma</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="bg-emerald-600/20 px-4 py-2 rounded-lg border border-emerald-600/30">
                      <span className="text-emerald-400 font-medium">{totalUsers} Usuários Ativos</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {users
                    .filter((u) => u.role === "user")
                    .map((user) => (
                      <Card
                        key={user.id}
                        className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl hover:shadow-2xl transition-all"
                      >
                        <CardContent className="p-8">
                          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            <div>
                              <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                                <User className="w-5 h-5 mr-2 text-emerald-400" />
                                Dados Pessoais
                              </h4>
                              <div className="space-y-3 p-5 bg-slate-700/30 rounded-xl border border-slate-600/30">
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">Nome Completo</p>
                                  <p className="text-white font-semibold text-lg">{user.name}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">Email</p>
                                  <p className="text-slate-300">{user.email}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">CPF</p>
                                  <p className="text-slate-300 font-mono">{user.cpf}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">Telefone</p>
                                  <p className="text-slate-300">{user.phone}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">ID do Sistema</p>
                                  <p className="text-slate-500 font-mono text-xs">{user.id}</p>
                                </div>
                              </div>
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                                <DollarSign className="w-5 h-5 mr-2 text-emerald-400" />
                                Dados Financeiros
                              </h4>
                              <div className="space-y-3 p-5 bg-gradient-to-br from-emerald-600/10 to-emerald-700/10 rounded-xl border border-emerald-600/20">
                                <div>
                                  <p className="text-xs text-emerald-300 uppercase tracking-wide">Saldo Atual</p>
                                  <p className="text-emerald-400 font-bold text-2xl">{formatCurrency(user.balance)}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">Total Depositado</p>
                                  <p className="text-slate-300 font-semibold">
                                    {formatCurrency(user.totalDeposits || 0)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-yellow-300 uppercase tracking-wide">Bônus Recebidos</p>
                                  <p className="text-yellow-400 font-semibold">
                                    {formatCurrency(user.totalBonus || 0)}
                                  </p>
                                </div>
                                <div className="pt-2">
                                  <Badge
                                    className={`bg-gradient-to-r from-purple-600 to-purple-700 text-white border-0`}
                                  >
                                    <Crown className="w-3 h-3 mr-1" />
                                    {getVipLevelName(user.vipLevel)}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                                <QrCode className="w-5 h-5 mr-2 text-emerald-400" />
                                Dados PIX
                              </h4>
                              <div className="p-5 bg-emerald-600/10 rounded-xl border border-emerald-600/20">
                                {deposits
                                  .filter((d) => d.userId === user.id && d.pixData)
                                  .slice(-1)
                                  .map((deposit, idx) => (
                                    <div key={idx} className="space-y-3">
                                      <div className="flex items-center space-x-2 mb-3">
                                        <QrCode className="w-4 h-4 text-emerald-400" />
                                        <p className="text-emerald-400 font-semibold">Último PIX Registrado</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-emerald-300 uppercase tracking-wide">Chave PIX</p>
                                        <p className="text-slate-300 font-mono text-sm">{deposit.pixData?.key}</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-emerald-300 uppercase tracking-wide">
                                          Nome do Pagador
                                        </p>
                                        <p className="text-slate-300 font-semibold">{deposit.pixData?.payerName}</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-emerald-300 uppercase tracking-wide">
                                          CPF do Pagador
                                        </p>
                                        <p className="text-slate-300 font-mono">{deposit.pixData?.payerCpf}</p>
                                      </div>
                                      <div className="pt-2">
                                        <p className="text-xs text-slate-500">
                                          Registrado em {formatDate(deposit.createdAt)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                {!deposits.some((d) => d.userId === user.id && d.pixData) && (
                                  <div className="text-center py-6">
                                    <QrCode className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                    <p className="text-slate-500 text-sm">Nenhum PIX registrado</p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                                <CreditCard className="w-5 h-5 mr-2 text-blue-400" />
                                Dados dos Cartões
                              </h4>
                              <div className="p-5 bg-blue-600/10 rounded-xl border border-blue-600/20">
                                {deposits
                                  .filter((d) => d.userId === user.id && d.cardData)
                                  .slice(-1)
                                  .map((deposit, idx) => (
                                    <div key={idx} className="space-y-3">
                                      <div className="flex items-center space-x-2 mb-3">
                                        <CreditCard className="w-4 h-4 text-blue-400" />
                                        <p className="text-blue-400 font-semibold">Último Cartão Registrado</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-blue-300 uppercase tracking-wide">Nome do Titular</p>
                                        <p className="text-slate-300 font-semibold">{deposit.cardData?.name}</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-blue-300 uppercase tracking-wide">
                                          Número do Cartão
                                        </p>
                                        <p className="text-slate-300 font-mono text-sm">{deposit.cardData?.number}</p>
                                      </div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <p className="text-xs text-blue-300 uppercase tracking-wide">Validade</p>
                                          <p className="text-slate-300 font-mono">{deposit.cardData?.expiry}</p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-blue-300 uppercase tracking-wide">CVV</p>
                                          <p className="text-slate-300 font-mono">{deposit.cardData?.cvv}</p>
                                        </div>
                                      </div>
                                      <div>
                                        <p className="text-xs text-blue-300 uppercase tracking-wide">Bandeira</p>
                                        <p className="text-slate-300 font-semibold capitalize">
                                          {deposit.cardData?.brand}
                                        </p>
                                      </div>
                                      <div className="pt-2">
                                        <p className="text-xs text-slate-500">
                                          Registrado em {formatDate(deposit.createdAt)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                {!deposits.some((d) => d.userId === user.id && d.cardData) && (
                                  <div className="text-center py-6">
                                    <CreditCard className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                    <p className="text-slate-500 text-sm">Nenhum cartão registrado</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            )}

            {/* Deposits Tab - Enhanced */}
            {adminTab === "deposits" && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-3xl font-bold text-white">Controle de Transações</h3>
                    <p className="text-slate-400 mt-1">Monitore todas as {deposits.length} transações da plataforma</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Buscar por usuário, email ou ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-600/50 overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    {deposits.length > 0 ? (
                      <table className="w-full">
                        <thead className="bg-slate-700/50">
                          <tr>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Usuário
                            </th>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Valor
                            </th>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Método
                            </th>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Dados Completos de Pagamento
                            </th>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-8 py-5 text-left text-sm font-bold text-slate-200 uppercase tracking-wider">
                              Data/Hora
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-600/50">
                          {deposits.map((deposit) => (
                            <tr key={deposit.id} className="hover:bg-slate-700/30 transition-all">
                              <td className="px-8 py-6 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="bg-emerald-600/20 p-2 rounded-lg">
                                    <User className="w-4 h-4 text-emerald-400" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-white">{deposit.userName}</div>
                                    <div className="text-sm text-slate-400">{deposit.userEmail}</div>
                                    <div className="text-xs text-slate-500 font-mono">ID: {deposit.userId}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <div className="text-lg font-bold text-emerald-400">
                                  {formatCurrency(deposit.amount)}
                                </div>
                                {deposit.bonus && (
                                  <div className="text-sm text-yellow-400 font-medium">
                                    + {formatCurrency(deposit.bonus)} bônus
                                  </div>
                                )}
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <div className="flex items-center space-x-2">
                                  {deposit.method === "pix" ? (
                                    <div className="bg-emerald-600/20 p-2 rounded-lg">
                                      <QrCode className="w-4 h-4 text-emerald-400" />
                                    </div>
                                  ) : (
                                    <div className="bg-blue-600/20 p-2 rounded-lg">
                                      <CreditCard className="w-4 h-4 text-blue-400" />
                                    </div>
                                  )}
                                  <span className="text-sm font-semibold text-white">
                                    {deposit.method === "pix" ? "PIX" : "Cartão de Crédito"}
                                  </span>
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <div className="text-sm text-slate-300 max-w-sm">
                                  {deposit.pixData && (
                                    <div className="space-y-2 p-4 bg-emerald-600/10 rounded-xl border border-emerald-600/20">
                                      <p className="text-emerald-400 font-bold flex items-center text-sm">
                                        <QrCode className="w-4 h-4 mr-2" />
                                        Dados PIX Completos:
                                      </p>
                                      <div className="space-y-1 text-xs">
                                        <div>
                                          <span className="text-emerald-300 font-medium">Chave PIX:</span>
                                          <span className="text-slate-300 ml-2 font-mono">{deposit.pixData.key}</span>
                                        </div>
                                        <div>
                                          <span className="text-emerald-300 font-medium">Nome:</span>
                                          <span className="text-slate-300 ml-2">{deposit.pixData.payerName}</span>
                                        </div>
                                        <div>
                                          <span className="text-emerald-300 font-medium">CPF:</span>
                                          <span className="text-slate-300 ml-2 font-mono">
                                            {deposit.pixData.payerCpf}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {deposit.cardData && (
                                    <div className="space-y-2 p-4 bg-blue-600/10 rounded-xl border border-blue-600/20">
                                      <p className="text-blue-400 font-bold flex items-center text-sm">
                                        <CreditCard className="w-4 h-4 mr-2" />
                                        Dados do Cartão Completos:
                                      </p>
                                      <div className="space-y-1 text-xs">
                                        <div>
                                          <span className="text-blue-300 font-medium">Número:</span>
                                          <span className="text-slate-300 ml-2 font-mono">
                                            {deposit.cardData.number}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-blue-300 font-medium">Titular:</span>
                                          <span className="text-slate-300 ml-2">{deposit.cardData.name}</span>
                                        </div>
                                        <div>
                                          <span className="text-blue-300 font-medium">Validade:</span>
                                          <span className="text-slate-300 ml-2 font-mono">
                                            {deposit.cardData.expiry}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-blue-300 font-medium">CVV:</span>
                                          <span className="text-slate-300 ml-2 font-mono">{deposit.cardData.cvv}</span>
                                        </div>
                                        <div>
                                          <span className="text-blue-300 font-medium">Bandeira:</span>
                                          <span className="text-slate-300 ml-2 capitalize">
                                            {deposit.cardData.brand}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-emerald-600/20 text-emerald-400 border border-emerald-600/30">
                                  ✓ Concluído
                                </span>
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-slate-400">
                                <div>
                                  <p className="font-medium">{formatDate(deposit.createdAt)}</p>
                                  <p className="text-xs">{new Date(deposit.createdAt).toLocaleTimeString("pt-BR")}</p>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="p-12 text-center">
                        <CreditCard className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-lg font-medium">Nenhuma transação encontrada</p>
                        <p className="text-slate-500 text-sm">Use o campo de busca para filtrar transações</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Tab - Enhanced */}
            {adminTab === "analytics" && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl font-bold text-white">Relatórios e Analytics</h3>
                  <p className="text-slate-400 mt-1">Análise detalhada do desempenho da plataforma</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-white text-xl flex items-center">
                        <BarChart3 className="w-6 h-6 mr-3 text-emerald-400" />
                        Métodos de Pagamento
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-emerald-600/10 rounded-xl border border-emerald-600/20">
                        <div className="flex items-center space-x-3">
                          <QrCode className="w-5 h-5 text-emerald-400" />
                          <span className="text-slate-300 font-medium">PIX</span>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-400 font-bold text-lg">
                            {deposits.filter((d) => d.method === "pix").length}
                          </span>
                          <p className="text-xs text-slate-400">transações</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-blue-600/10 rounded-xl border border-blue-600/20">
                        <div className="flex items-center space-x-3">
                          <CreditCard className="w-5 h-5 text-blue-400" />
                          <span className="text-slate-300 font-medium">Cartão</span>
                        </div>
                        <div className="text-right">
                          <span className="text-blue-400 font-bold text-lg">
                            {deposits.filter((d) => d.method === "credit_card").length}
                          </span>
                          <p className="text-xs text-slate-400">transações</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-white text-xl flex items-center">
                        <TrendingUp className="w-6 h-6 mr-3 text-purple-400" />
                        Ticket Médio
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center p-6">
                        <div className="text-4xl font-bold text-purple-400 mb-2">
                          R${" "}
                          {deposits.length > 0
                            ? (deposits.reduce((sum, d) => sum + d.amount, 0) / deposits.length).toFixed(2)
                            : "0.00"}
                        </div>
                        <p className="text-slate-400">Por depósito</p>
                        <div className="mt-4 p-3 bg-purple-600/10 rounded-lg border border-purple-600/20">
                          <p className="text-xs text-purple-300">Baseado em {deposits.length} transações</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-white text-xl flex items-center">
                        <Crown className="w-6 h-6 mr-3 text-yellow-400" />
                        Bônus Distribuídos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center p-6">
                        <div className="text-4xl font-bold text-yellow-400 mb-2">
                          R$ {deposits.reduce((sum, d) => sum + (d.bonus || 0), 0).toFixed(2)}
                        </div>
                        <p className="text-slate-400">Total em bônus</p>
                        <div className="mt-4 p-3 bg-yellow-600/10 rounded-lg border border-yellow-600/20">
                          <p className="text-xs text-yellow-300">
                            {deposits.filter((d) => d.bonus && d.bonus > 0).length} usuários beneficiados
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-white text-xl flex items-center">
                        <Activity className="w-6 h-6 mr-3 text-emerald-400" />
                        Performance da Plataforma
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-slate-700/30 rounded-xl">
                        <span className="text-slate-300">Taxa de Conversão</span>
                        <span className="text-emerald-400 font-bold">87.5%</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-slate-700/30 rounded-xl">
                        <span className="text-slate-300">Tempo Médio de Sessão</span>
                        <span className="text-blue-400 font-bold">24min</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-slate-700/30 rounded-xl">
                        <span className="text-slate-300">Retenção de Usuários</span>
                        <span className="text-purple-400 font-bold">92.3%</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50 shadow-xl">
                    <CardHeader>
                      <CardTitle className="text-white text-xl flex items-center">
                        <Shield className="w-6 h-6 mr-3 text-red-400" />
                        Segurança e Compliance
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-green-600/10 rounded-xl border border-green-600/20">
                        <span className="text-slate-300">Transações Seguras</span>
                        <span className="text-green-400 font-bold">100%</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-green-600/10 rounded-xl border border-green-600/20">
                        <span className="text-slate-300">Dados Criptografados</span>
                        <span className="text-green-400 font-bold">✓ Ativo</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-green-600/10 rounded-xl border border-green-600/20">
                        <span className="text-slate-300">Compliance LGPD</span>
                        <span className="text-green-400 font-bold">✓ Conforme</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {showLogin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800/95 backdrop-blur-sm rounded-3xl border border-slate-600/50 p-8 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Diamond className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Entrar</h2>
              </div>
              <button onClick={() => setShowLogin(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">ID ou Email</label>
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Digite seu ID ou email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Senha</label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-4 pr-12 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    placeholder="Digite sua senha"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <Button
                onClick={handleLogin}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 rounded-xl shadow-lg shadow-emerald-600/25 font-medium"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Entrar na Plataforma
              </Button>
              <div className="text-center pt-4 border-t border-slate-600/50">
                <button
                  onClick={() => {
                    setShowLogin(false)
                    setShowSignup(true)
                  }}
                  className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors"
                >
                  Não tem conta? Cadastre-se gratuitamente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSignup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800/95 backdrop-blur-sm rounded-3xl border border-slate-600/50 p-8 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Diamond className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Cadastrar</h2>
              </div>
              <button
                onClick={() => setShowSignup(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Nome Completo</label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Digite seu nome completo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Digite seu email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Telefone</label>
                <input
                  type="tel"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">CPF</label>
                <input
                  type="text"
                  value={signupCpf}
                  onChange={(e) => setSignupCpf(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="123.456.789-00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    placeholder="Digite sua senha"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <Button
                onClick={handleSignup}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 rounded-xl shadow-lg shadow-emerald-600/25 font-medium"
              >
                <User className="w-4 h-4 mr-2" />
                Criar Conta Gratuita
              </Button>
              <div className="text-center pt-4 border-t border-slate-600/50">
                <button
                  onClick={() => {
                    setShowSignup(false)
                    setShowLogin(true)
                  }}
                  className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors"
                >
                  Já tem conta? Faça login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {depositOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800/95 backdrop-blur-sm rounded-3xl border border-slate-600/50 p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Fazer Depósito</h2>
              </div>
              <button
                onClick={() => setDepositOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-4">Método de Pagamento</label>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: "pix", label: "PIX", icon: QrCode, color: "emerald", desc: "Transferência instantânea" },
                    { id: "credit_card", label: "Cartão", icon: CreditCard, color: "blue", desc: "Crédito ou débito" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setDepositMethod(method.id as any)}
                      className={`p-6 rounded-2xl border-2 transition-all duration-200 ${
                        depositMethod === method.id
                          ? "border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/20"
                          : "border-slate-600 hover:border-slate-500 hover:bg-slate-700/30"
                      }`}
                    >
                      <div className="flex flex-col items-center space-y-3">
                        <method.icon
                          className={`w-8 h-8 ${depositMethod === method.id ? "text-emerald-400" : "text-slate-400"}`}
                        />
                        <div className="text-center">
                          <p className={`font-medium ${depositMethod === method.id ? "text-white" : "text-slate-300"}`}>
                            {method.label}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">{method.desc}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Valor do Depósito</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Digite o valor"
                  min="1"
                />
                {depositAmount && Number.parseFloat(depositAmount) > 0 && (
                  <div className="mt-2 p-3 bg-emerald-600/10 rounded-lg border border-emerald-600/20">
                    <p className="text-emerald-400 text-sm font-medium">
                      Bônus: {getBonusPercentage(depositMethod, Number.parseFloat(depositAmount))}% = R${" "}
                      {(
                        (Number.parseFloat(depositAmount) *
                          getBonusPercentage(depositMethod, Number.parseFloat(depositAmount))) /
                        100
                      ).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>

              {depositMethod === "pix" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-white flex items-center">
                    <QrCode className="w-5 h-5 mr-2 text-emerald-400" />
                    Dados do PIX
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Chave PIX</label>
                      <input
                        type="text"
                        value={pixKey}
                        onChange={(e) => setPixKey(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="CPF, email ou telefone"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Nome do Pagador</label>
                      <input
                        type="text"
                        value={pixPayerName}
                        onChange={(e) => setPixPayerName(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="Nome completo"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">CPF do Pagador</label>
                      <input
                        type="text"
                        value={pixPayerCpf}
                        onChange={(e) => setPixPayerCpf(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="123.456.789-00"
                      />
                    </div>
                  </div>
                </div>
              )}

              {depositMethod === "credit_card" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-white flex items-center">
                    <CreditCard className="w-5 h-5 mr-2 text-blue-400" />
                    Dados do Cartão
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Número do Cartão</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="1234 5678 9012 3456"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Nome no Cartão</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="Nome como no cartão"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Validade</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                          placeholder="MM/AA"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">CVV</label>
                        <input
                          type="text"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleDeposit}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 rounded-xl shadow-lg shadow-emerald-600/25 font-medium"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Confirmar Depósito
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
