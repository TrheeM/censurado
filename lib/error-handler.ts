export class CasinoError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode = 500,
  ) {
    super(message)
    this.name = "CasinoError"
  }
}

export const errorHandler = {
  payment: (error: any) => {
    console.error("[PAYMENT ERROR]", error)
    return new CasinoError("Erro no processamento do pagamento", "PAYMENT_ERROR", 400)
  },

  game: (error: any) => {
    console.error("[GAME ERROR]", error)
    return new CasinoError("Erro ao carregar jogo", "GAME_ERROR", 500)
  },

  auth: (error: any) => {
    console.error("[AUTH ERROR]", error)
    return new CasinoError("Erro de autenticação", "AUTH_ERROR", 401)
  },
}
