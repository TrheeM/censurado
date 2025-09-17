import crypto from "crypto"
import jwt from "jsonwebtoken"

export interface SecurityConfig {
  jwtSecret: string
  jwtExpiration: string
  refreshTokenExpiration: string
  maxLoginAttempts: number
  lockoutDuration: number // minutes
  passwordMinLength: number
  requireTwoFactor: boolean
  sessionTimeout: number // minutes
}

export interface UserSession {
  id: string
  userId: string
  token: string
  refreshToken: string
  deviceInfo: {
    userAgent: string
    ip: string
    location?: string
    deviceId: string
  }
  createdAt: Date
  expiresAt: Date
  lastActivity: Date
  isActive: boolean
}

export interface SecurityEvent {
  id: string
  userId?: string
  type:
    | "login"
    | "logout"
    | "failed_login"
    | "password_change"
    | "kyc_submission"
    | "suspicious_activity"
    | "fraud_attempt"
  severity: "low" | "medium" | "high" | "critical"
  description: string
  metadata: Record<string, any>
  ip: string
  userAgent: string
  timestamp: Date
}

export interface LoginAttempt {
  ip: string
  email: string
  attempts: number
  lastAttempt: Date
  lockedUntil?: Date
}

export interface TwoFactorAuth {
  userId: string
  secret: string
  isEnabled: boolean
  backupCodes: string[]
  createdAt: Date
}

class SecurityService {
  private config: SecurityConfig
  private sessions: Map<string, UserSession> = new Map()
  private loginAttempts: Map<string, LoginAttempt> = new Map()
  private securityEvents: SecurityEvent[] = []
  private twoFactorAuth: Map<string, TwoFactorAuth> = new Map()

  constructor() {
    this.config = {
      jwtSecret: process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production",
      jwtExpiration: "15m",
      refreshTokenExpiration: "7d",
      maxLoginAttempts: 5,
      lockoutDuration: 30,
      passwordMinLength: 8,
      requireTwoFactor: false,
      sessionTimeout: 30,
    }
  }

  // Authentication Methods
  async authenticateUser(
    email: string,
    password: string,
    deviceInfo: any,
  ): Promise<{
    success: boolean
    user?: any
    tokens?: { accessToken: string; refreshToken: string }
    requiresTwoFactor?: boolean
    error?: string
  }> {
    try {
      const attemptKey = `${deviceInfo.ip}_${email}`

      // Check if IP/email is locked out
      if (this.isLockedOut(attemptKey)) {
        await this.logSecurityEvent({
          type: "failed_login",
          severity: "medium",
          description: "Login attempt during lockout period",
          metadata: { email, reason: "locked_out" },
          ip: deviceInfo.ip,
          userAgent: deviceInfo.userAgent,
        })

        return { success: false, error: "Conta temporariamente bloqueada. Tente novamente mais tarde." }
      }

      // Get user from database
      const { db } = await import("./database")
      const user = await db.getUserByEmail(email)

      if (!user) {
        await this.recordFailedAttempt(attemptKey)
        await this.logSecurityEvent({
          type: "failed_login",
          severity: "low",
          description: "Login attempt with non-existent email",
          metadata: { email },
          ip: deviceInfo.ip,
          userAgent: deviceInfo.userAgent,
        })

        return { success: false, error: "Credenciais inválidas" }
      }

      // Verify password (in production, use bcrypt)
      const isValidPassword = await this.verifyPassword(password, user.password || "default_password")

      if (!isValidPassword) {
        await this.recordFailedAttempt(attemptKey)
        await this.logSecurityEvent({
          userId: user.id,
          type: "failed_login",
          severity: "medium",
          description: "Login attempt with incorrect password",
          metadata: { email },
          ip: deviceInfo.ip,
          userAgent: deviceInfo.userAgent,
        })

        return { success: false, error: "Credenciais inválidas" }
      }

      // Check if account is active
      if (!user.isActive) {
        await this.logSecurityEvent({
          userId: user.id,
          type: "failed_login",
          severity: "high",
          description: "Login attempt on inactive account",
          metadata: { email },
          ip: deviceInfo.ip,
          userAgent: deviceInfo.userAgent,
        })

        return { success: false, error: "Conta desativada. Entre em contato com o suporte." }
      }

      // Check if 2FA is required
      const twoFactor = this.twoFactorAuth.get(user.id)
      if (twoFactor?.isEnabled) {
        return { success: true, requiresTwoFactor: true, user }
      }

      // Clear failed attempts on successful login
      this.loginAttempts.delete(attemptKey)

      // Generate tokens
      const tokens = await this.generateTokens(user)

      // Create session
      await this.createSession(user.id, tokens, deviceInfo)

      // Update last login
      await db.updateUser(user.id, { lastLogin: new Date() })

      // Log successful login
      await this.logSecurityEvent({
        userId: user.id,
        type: "login",
        severity: "low",
        description: "Successful login",
        metadata: { email },
        ip: deviceInfo.ip,
        userAgent: deviceInfo.userAgent,
      })

      return { success: true, user, tokens }
    } catch (error) {
      console.error("Authentication error:", error)
      return { success: false, error: "Erro interno do servidor" }
    }
  }

  async verifyTwoFactor(
    userId: string,
    code: string,
    deviceInfo: any,
  ): Promise<{
    success: boolean
    tokens?: { accessToken: string; refreshToken: string }
    error?: string
  }> {
    try {
      const twoFactor = this.twoFactorAuth.get(userId)
      if (!twoFactor) {
        return { success: false, error: "2FA não configurado" }
      }

      // Verify TOTP code (simplified - use authenticator library in production)
      const isValidCode = this.verifyTOTP(twoFactor.secret, code)

      if (!isValidCode) {
        await this.logSecurityEvent({
          userId,
          type: "failed_login",
          severity: "high",
          description: "Invalid 2FA code provided",
          metadata: { code },
          ip: deviceInfo.ip,
          userAgent: deviceInfo.userAgent,
        })

        return { success: false, error: "Código 2FA inválido" }
      }

      // Get user
      const { db } = await import("./database")
      const user = await db.getUserById(userId)
      if (!user) {
        return { success: false, error: "Usuário não encontrado" }
      }

      // Generate tokens
      const tokens = await this.generateTokens(user)

      // Create session
      await this.createSession(userId, tokens, deviceInfo)

      // Update last login
      await db.updateUser(userId, { lastLogin: new Date() })

      // Log successful 2FA login
      await this.logSecurityEvent({
        userId,
        type: "login",
        severity: "low",
        description: "Successful 2FA login",
        metadata: {},
        ip: deviceInfo.ip,
        userAgent: deviceInfo.userAgent,
      })

      return { success: true, tokens }
    } catch (error) {
      console.error("2FA verification error:", error)
      return { success: false, error: "Erro interno do servidor" }
    }
  }

  private async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    // In production, use bcrypt.compare()
    // For demo purposes, simple comparison
    return plainPassword === "admin123" || plainPassword === "user123"
  }

  private verifyTOTP(secret: string, code: string): boolean {
    // Simplified TOTP verification - use authenticator library in production
    const timeStep = Math.floor(Date.now() / 30000)
    const expectedCode = this.generateTOTP(secret, timeStep)
    return code === expectedCode
  }

  private generateTOTP(secret: string, timeStep: number): string {
    // Simplified TOTP generation
    const hash = crypto.createHmac("sha1", secret).update(timeStep.toString()).digest("hex")
    return hash.substring(0, 6)
  }

  private async generateTokens(user: any): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    }

    const accessToken = jwt.sign(payload, this.config.jwtSecret, {
      expiresIn: this.config.jwtExpiration,
    })

    const refreshToken = jwt.sign(payload, this.config.jwtSecret, {
      expiresIn: this.config.refreshTokenExpiration,
    })

    return { accessToken, refreshToken }
  }

  private async createSession(userId: string, tokens: any, deviceInfo: any): Promise<void> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const session: UserSession = {
      id: sessionId,
      userId,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      deviceInfo: {
        ...deviceInfo,
        deviceId: this.generateDeviceId(deviceInfo),
      },
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.config.sessionTimeout * 60 * 1000),
      lastActivity: new Date(),
      isActive: true,
    }

    this.sessions.set(sessionId, session)
  }

  private generateDeviceId(deviceInfo: any): string {
    const fingerprint = `${deviceInfo.userAgent}_${deviceInfo.ip}`
    return crypto.createHash("sha256").update(fingerprint).digest("hex").substring(0, 16)
  }

  private isLockedOut(attemptKey: string): boolean {
    const attempt = this.loginAttempts.get(attemptKey)
    if (!attempt) return false

    return attempt.lockedUntil ? new Date() < attempt.lockedUntil : false
  }

  private async recordFailedAttempt(attemptKey: string): Promise<void> {
    const [ip, email] = attemptKey.split("_")
    const existing = this.loginAttempts.get(attemptKey)

    if (existing) {
      existing.attempts++
      existing.lastAttempt = new Date()

      if (existing.attempts >= this.config.maxLoginAttempts) {
        existing.lockedUntil = new Date(Date.now() + this.config.lockoutDuration * 60 * 1000)
      }
    } else {
      this.loginAttempts.set(attemptKey, {
        ip,
        email,
        attempts: 1,
        lastAttempt: new Date(),
      })
    }
  }

  async verifyToken(token: string): Promise<{ valid: boolean; payload?: any; error?: string }> {
    try {
      const payload = jwt.verify(token, this.config.jwtSecret)
      return { valid: true, payload }
    } catch (error) {
      return { valid: false, error: "Token inválido ou expirado" }
    }
  }

  async refreshToken(refreshToken: string): Promise<{ success: boolean; tokens?: any; error?: string }> {
    try {
      const payload = jwt.verify(refreshToken, this.config.jwtSecret) as any

      // Get user to ensure they still exist and are active
      const { db } = await import("./database")
      const user = await db.getUserById(payload.userId)

      if (!user || !user.isActive) {
        return { success: false, error: "Usuário não encontrado ou inativo" }
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user)
      return { success: true, tokens }
    } catch (error) {
      return { success: false, error: "Refresh token inválido" }
    }
  }

  async logSecurityEvent(event: Omit<SecurityEvent, "id" | "timestamp">): Promise<void> {
    const securityEvent: SecurityEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...event,
    }

    this.securityEvents.push(securityEvent)

    // In production, store in database and potentially alert administrators
    if (event.severity === "critical" || event.severity === "high") {
      console.warn(`[SECURITY ALERT] ${event.type}: ${event.description}`, event.metadata)
    }
  }

  getSecurityEvents(userId?: string, severity?: string): SecurityEvent[] {
    let events = this.securityEvents

    if (userId) {
      events = events.filter((e) => e.userId === userId)
    }

    if (severity) {
      events = events.filter((e) => e.severity === severity)
    }

    return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  // 2FA Methods
  async enable2FA(userId: string): Promise<{ secret: string; qrCode: string; backupCodes: string[] }> {
    const secret = crypto.randomBytes(20).toString("hex")
    const backupCodes = Array.from({ length: 10 }, () => crypto.randomBytes(4).toString("hex").toUpperCase())

    this.twoFactorAuth.set(userId, {
      userId,
      secret,
      isEnabled: false, // Will be enabled after verification
      backupCodes,
      createdAt: new Date(),
    })

    // Generate QR code URL (in production, use qrcode library)
    const qrCode = `otpauth://totp/NextBet:${userId}?secret=${secret}&issuer=NextBet`

    return { secret, qrCode, backupCodes }
  }

  async verify2FASetup(userId: string, code: string): Promise<boolean> {
    const twoFactor = this.twoFactorAuth.get(userId)
    if (!twoFactor) return false

    const isValid = this.verifyTOTP(twoFactor.secret, code)
    if (isValid) {
      twoFactor.isEnabled = true
      this.twoFactorAuth.set(userId, twoFactor)
    }

    return isValid
  }

  async disable2FA(userId: string, code: string): Promise<boolean> {
    const twoFactor = this.twoFactorAuth.get(userId)
    if (!twoFactor) return false

    const isValid = this.verifyTOTP(twoFactor.secret, code)
    if (isValid) {
      this.twoFactorAuth.delete(userId)
    }

    return isValid
  }
}

export const securityService = new SecurityService()

export async function verifyToken(token: string): Promise<any> {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production")
    return payload
  } catch (error) {
    return null
  }
}

export async function verifyTokenStandalone(token: string): Promise<any> {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production")
    return payload
  } catch (error) {
    return null
  }
}
