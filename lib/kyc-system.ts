export interface KYCDocument {
  id: string
  userId: string
  type: "cpf" | "rg" | "cnh" | "passport" | "selfie" | "address_proof" | "income_proof"
  fileName: string
  fileUrl: string
  fileSize: number
  mimeType: string
  status: "pending" | "approved" | "rejected" | "expired"
  uploadedAt: Date
  reviewedAt?: Date
  reviewedBy?: string
  rejectionReason?: string
  expiresAt?: Date
  metadata: Record<string, any>
}

export interface KYCVerification {
  userId: string
  level: 1 | 2 | 3 // KYC levels
  status: "not_started" | "in_progress" | "pending_review" | "approved" | "rejected"
  completedSteps: string[]
  requiredDocuments: string[]
  submittedDocuments: KYCDocument[]
  limits: {
    dailyDeposit: number
    monthlyDeposit: number
    dailyWithdrawal: number
    monthlyWithdrawal: number
  }
  riskScore: number
  lastUpdated: Date
  approvedAt?: Date
  rejectedAt?: Date
  rejectionReasons?: string[]
}

export interface PersonalInfo {
  userId: string
  fullName: string
  dateOfBirth: Date
  nationality: string
  countryOfResidence: string
  address: {
    street: string
    number: string
    complement?: string
    neighborhood: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  phone: string
  email: string
  occupation: string
  sourceOfFunds: string
  politicallyExposed: boolean
  verifiedAt?: Date
}

export interface RiskAssessment {
  userId: string
  overallRisk: "low" | "medium" | "high" | "critical"
  factors: {
    geographic: number
    transactional: number
    behavioral: number
    documentary: number
  }
  flags: string[]
  lastAssessment: Date
  nextReview: Date
}

class KYCService {
  private verifications: Map<string, KYCVerification> = new Map()
  private personalInfo: Map<string, PersonalInfo> = new Map()
  private riskAssessments: Map<string, RiskAssessment> = new Map()

  constructor() {
    this.initializeKYCLevels()
  }

  private initializeKYCLevels() {
    // KYC Level definitions based on regulatory requirements
  }

  async startKYCProcess(userId: string, level: 1 | 2 | 3 = 1): Promise<KYCVerification> {
    const requiredDocuments = this.getRequiredDocuments(level)

    const verification: KYCVerification = {
      userId,
      level,
      status: "in_progress",
      completedSteps: [],
      requiredDocuments,
      submittedDocuments: [],
      limits: this.getKYCLimits(level),
      riskScore: 0,
      lastUpdated: new Date(),
    }

    this.verifications.set(userId, verification)
    return verification
  }

  private getRequiredDocuments(level: number): string[] {
    switch (level) {
      case 1:
        return ["cpf", "selfie"]
      case 2:
        return ["cpf", "rg", "selfie", "address_proof"]
      case 3:
        return ["cpf", "rg", "selfie", "address_proof", "income_proof"]
      default:
        return ["cpf", "selfie"]
    }
  }

  private getKYCLimits(level: number) {
    switch (level) {
      case 1:
        return {
          dailyDeposit: 1000,
          monthlyDeposit: 10000,
          dailyWithdrawal: 500,
          monthlyWithdrawal: 5000,
        }
      case 2:
        return {
          dailyDeposit: 10000,
          monthlyDeposit: 100000,
          dailyWithdrawal: 5000,
          monthlyWithdrawal: 50000,
        }
      case 3:
        return {
          dailyDeposit: 100000,
          monthlyDeposit: 1000000,
          dailyWithdrawal: 50000,
          monthlyWithdrawal: 500000,
        }
      default:
        return {
          dailyDeposit: 1000,
          monthlyDeposit: 10000,
          dailyWithdrawal: 500,
          monthlyWithdrawal: 5000,
        }
    }
  }

  async submitPersonalInfo(userId: string, info: Omit<PersonalInfo, "userId" | "verifiedAt">): Promise<boolean> {
    try {
      // Validate personal information
      const validation = this.validatePersonalInfo(info)
      if (!validation.isValid) {
        throw new Error(validation.errors.join(", "))
      }

      const personalInfo: PersonalInfo = {
        userId,
        ...info,
        verifiedAt: new Date(),
      }

      this.personalInfo.set(userId, personalInfo)

      // Update KYC verification
      const verification = this.verifications.get(userId)
      if (verification) {
        verification.completedSteps.push("personal_info")
        verification.lastUpdated = new Date()
        this.verifications.set(userId, verification)
      }

      return true
    } catch (error) {
      console.error("Personal info submission error:", error)
      return false
    }
  }

  private validatePersonalInfo(info: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!info.fullName || info.fullName.length < 2) {
      errors.push("Nome completo é obrigatório")
    }

    if (!info.dateOfBirth || new Date(info.dateOfBirth) > new Date()) {
      errors.push("Data de nascimento inválida")
    }

    // Calculate age
    const age = new Date().getFullYear() - new Date(info.dateOfBirth).getFullYear()
    if (age < 18) {
      errors.push("Usuário deve ser maior de 18 anos")
    }

    if (!info.address?.zipCode || !/^\d{5}-?\d{3}$/.test(info.address.zipCode)) {
      errors.push("CEP inválido")
    }

    return { isValid: errors.length === 0, errors }
  }

  async uploadDocument(
    userId: string,
    documentType: string,
    file: {
      name: string
      size: number
      type: string
      data: Buffer | string
    },
  ): Promise<{ success: boolean; documentId?: string; error?: string }> {
    try {
      // Validate file
      const validation = this.validateDocument(documentType, file)
      if (!validation.isValid) {
        return { success: false, error: validation.error }
      }

      // In production, upload to cloud storage (AWS S3, etc.)
      const fileUrl = await this.uploadToStorage(file)

      const document: KYCDocument = {
        id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        type: documentType as any,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        mimeType: file.type,
        status: "pending",
        uploadedAt: new Date(),
        metadata: {},
      }

      // Update verification
      const verification = this.verifications.get(userId)
      if (verification) {
        verification.submittedDocuments.push(document)
        verification.lastUpdated = new Date()

        // Check if all required documents are submitted
        const submittedTypes = verification.submittedDocuments.map((d) => d.type)
        const allSubmitted = verification.requiredDocuments.every((req) => submittedTypes.includes(req as any))

        if (allSubmitted) {
          verification.status = "pending_review"
          verification.completedSteps.push("documents_submitted")
        }

        this.verifications.set(userId, verification)
      }

      return { success: true, documentId: document.id }
    } catch (error) {
      console.error("Document upload error:", error)
      return { success: false, error: "Erro ao fazer upload do documento" }
    }
  }

  private validateDocument(type: string, file: any): { isValid: boolean; error?: string } {
    // File size validation (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { isValid: false, error: "Arquivo muito grande (máximo 10MB)" }
    }

    // File type validation
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"]
    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: "Tipo de arquivo não suportado" }
    }

    // Document type specific validation
    switch (type) {
      case "selfie":
        if (!file.type.startsWith("image/")) {
          return { isValid: false, error: "Selfie deve ser uma imagem" }
        }
        break
      case "cpf":
      case "rg":
      case "cnh":
        // Additional validation for ID documents
        break
    }

    return { isValid: true }
  }

  private async uploadToStorage(file: any): Promise<string> {
    // Mock file upload - in production, use cloud storage
    const fileName = `${Date.now()}_${file.name}`
    return `https://storage.nextbet.com/kyc/${fileName}`
  }

  async reviewDocument(
    documentId: string,
    reviewerId: string,
    decision: "approve" | "reject",
    reason?: string,
  ): Promise<boolean> {
    try {
      // Find document across all verifications
      let document: KYCDocument | null = null
      let verification: KYCVerification | null = null

      for (const [userId, userVerification] of this.verifications.entries()) {
        const doc = userVerification.submittedDocuments.find((d) => d.id === documentId)
        if (doc) {
          document = doc
          verification = userVerification
          break
        }
      }

      if (!document || !verification) {
        return false
      }

      // Update document status
      document.status = decision === "approve" ? "approved" : "rejected"
      document.reviewedAt = new Date()
      document.reviewedBy = reviewerId
      if (reason) {
        document.rejectionReason = reason
      }

      // Check if all documents are reviewed
      const allDocuments = verification.submittedDocuments
      const allReviewed = allDocuments.every((d) => d.status !== "pending")
      const allApproved = allDocuments.every((d) => d.status === "approved")

      if (allReviewed) {
        if (allApproved) {
          verification.status = "approved"
          verification.approvedAt = new Date()
          verification.completedSteps.push("approved")
        } else {
          verification.status = "rejected"
          verification.rejectedAt = new Date()
          verification.rejectionReasons = allDocuments
            .filter((d) => d.status === "rejected")
            .map((d) => d.rejectionReason || "Documento rejeitado")
        }
      }

      verification.lastUpdated = new Date()
      this.verifications.set(verification.userId, verification)

      return true
    } catch (error) {
      console.error("Document review error:", error)
      return false
    }
  }

  async assessRisk(userId: string): Promise<RiskAssessment> {
    try {
      const verification = this.verifications.get(userId)
      const personalInfo = this.personalInfo.get(userId)

      // Get user transaction history
      const { db } = await import("./database")
      const transactions = await db.getTransactionsByUserId(userId)

      // Calculate risk factors
      const geographic = this.calculateGeographicRisk(personalInfo)
      const transactional = this.calculateTransactionalRisk(transactions)
      const behavioral = this.calculateBehavioralRisk(userId)
      const documentary = this.calculateDocumentaryRisk(verification)

      const overallScore = (geographic + transactional + behavioral + documentary) / 4
      const overallRisk = this.getRiskLevel(overallScore)

      const flags = this.identifyRiskFlags(userId, personalInfo, transactions)

      const assessment: RiskAssessment = {
        userId,
        overallRisk,
        factors: {
          geographic,
          transactional,
          behavioral,
          documentary,
        },
        flags,
        lastAssessment: new Date(),
        nextReview: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      }

      this.riskAssessments.set(userId, assessment)
      return assessment
    } catch (error) {
      console.error("Risk assessment error:", error)
      throw error
    }
  }

  private calculateGeographicRisk(personalInfo?: PersonalInfo): number {
    if (!personalInfo) return 50

    // High-risk countries/regions
    const highRiskCountries = ["AF", "IR", "KP", "SY"] // Example
    const mediumRiskCountries = ["PK", "BD", "MM"] // Example

    const country = personalInfo.countryOfResidence

    if (highRiskCountries.includes(country)) return 80
    if (mediumRiskCountries.includes(country)) return 60
    if (country === "BR") return 20 // Brazil - low risk for Brazilian platform

    return 40 // Default for other countries
  }

  private calculateTransactionalRisk(transactions: any[]): number {
    if (transactions.length === 0) return 30

    // Analyze transaction patterns
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0)
    const avgTransaction = totalAmount / transactions.length
    const maxTransaction = Math.max(...transactions.map((t) => t.amount))

    let risk = 20

    // Large transactions increase risk
    if (maxTransaction > 50000) risk += 30
    else if (maxTransaction > 10000) risk += 15

    // High frequency increases risk
    if (transactions.length > 100) risk += 20
    else if (transactions.length > 50) risk += 10

    // Unusual patterns
    const recentTransactions = transactions.filter(
      (t) => new Date(t.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    )

    if (recentTransactions.length > 20) risk += 25

    return Math.min(risk, 100)
  }

  private calculateBehavioralRisk(userId: string): number {
    // Analyze user behavior patterns
    const { securityService } = require("./security-system")
    const securityEvents = securityService.getSecurityEvents(userId)

    let risk = 20

    // Multiple failed login attempts
    const failedLogins = securityEvents.filter((e) => e.type === "failed_login")
    if (failedLogins.length > 10) risk += 30
    else if (failedLogins.length > 5) risk += 15

    // Suspicious activities
    const suspiciousEvents = securityEvents.filter((e) => e.severity === "high" || e.severity === "critical")
    risk += suspiciousEvents.length * 10

    return Math.min(risk, 100)
  }

  private calculateDocumentaryRisk(verification?: KYCVerification): number {
    if (!verification) return 70

    let risk = 30

    // Incomplete KYC
    if (verification.status !== "approved") risk += 40

    // Document quality issues
    const rejectedDocs = verification.submittedDocuments.filter((d) => d.status === "rejected")
    risk += rejectedDocs.length * 15

    return Math.min(risk, 100)
  }

  private getRiskLevel(score: number): "low" | "medium" | "high" | "critical" {
    if (score >= 80) return "critical"
    if (score >= 60) return "high"
    if (score >= 40) return "medium"
    return "low"
  }

  private identifyRiskFlags(userId: string, personalInfo?: PersonalInfo, transactions?: any[]): string[] {
    const flags: string[] = []

    if (personalInfo?.politicallyExposed) {
      flags.push("PEP - Pessoa Politicamente Exposta")
    }

    if (transactions && transactions.length > 0) {
      const totalDeposits = transactions.filter((t) => t.type === "deposit").reduce((sum, t) => sum + t.amount, 0)

      if (totalDeposits > 100000) {
        flags.push("Alto volume de depósitos")
      }

      // Rapid succession of transactions
      const recentTransactions = transactions.filter(
        (t) => new Date(t.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000),
      )

      if (recentTransactions.length > 10) {
        flags.push("Múltiplas transações em 24h")
      }
    }

    return flags
  }

  getKYCStatus(userId: string): KYCVerification | null {
    return this.verifications.get(userId) || null
  }

  getAllPendingReviews(): KYCVerification[] {
    return Array.from(this.verifications.values()).filter((v) => v.status === "pending_review")
  }

  getUserRiskAssessment(userId: string): RiskAssessment | null {
    return this.riskAssessments.get(userId) || null
  }
}

export const kycService = new KYCService()
