import crypto from "crypto"

export interface RNGResult {
  value: number
  seed: string
  hash: string
  timestamp: Date
}

export interface GameOutcome {
  gameType: string
  result: any
  multiplier?: number
  isWin: boolean
  rngResults: RNGResult[]
}

class RNGService {
  private serverSeed: string
  private clientSeed: string
  private nonce: number

  constructor() {
    this.serverSeed = this.generateServerSeed()
    this.clientSeed = "default_client_seed"
    this.nonce = 0
  }

  private generateServerSeed(): string {
    return crypto.randomBytes(32).toString("hex")
  }

  generateRandom(clientSeed?: string): RNGResult {
    if (clientSeed) {
      this.clientSeed = clientSeed
    }

    const input = `${this.serverSeed}:${this.clientSeed}:${this.nonce}`
    const hash = crypto.createHash("sha256").update(input).digest("hex")

    // Convert first 8 characters of hash to number between 0 and 1
    const value = Number.parseInt(hash.substring(0, 8), 16) / 0xffffffff

    this.nonce++

    return {
      value,
      seed: input,
      hash,
      timestamp: new Date(),
    }
  }

  // Crash Game RNG
  generateCrashMultiplier(clientSeed?: string): GameOutcome {
    const rng = this.generateRandom(clientSeed)

    // Crash game algorithm - house edge ~1%
    const houseEdge = 0.01
    const multiplier = Math.max(1.0, (1 - houseEdge) / (1 - rng.value))

    return {
      gameType: "crash",
      result: {
        multiplier: Math.floor(multiplier * 100) / 100,
        crashPoint: multiplier,
      },
      multiplier,
      isWin: multiplier > 1.0,
      rngResults: [rng],
    }
  }

  // Mines Game RNG
  generateMinesField(minesCount = 3, fieldSize = 25, clientSeed?: string): GameOutcome {
    const mines: number[] = []
    const rngResults: RNGResult[] = []

    // Generate mine positions
    while (mines.length < minesCount) {
      const rng = this.generateRandom(clientSeed)
      rngResults.push(rng)

      const position = Math.floor(rng.value * fieldSize)
      if (!mines.includes(position)) {
        mines.push(position)
      }
    }

    const multipliers = this.calculateMinesMultipliers(minesCount, fieldSize)

    return {
      gameType: "mines",
      result: {
        mines: mines.sort((a, b) => a - b),
        multipliers,
        fieldSize,
        minesCount,
      },
      isWin: true, // Determined by player actions
      rngResults,
    }
  }

  private calculateMinesMultipliers(minesCount: number, fieldSize: number): number[] {
    const multipliers: number[] = []
    const safeSpots = fieldSize - minesCount

    for (let i = 1; i <= safeSpots; i++) {
      const probability = (safeSpots - i + 1) / (fieldSize - i + 1)
      const multiplier = 0.97 / probability // 3% house edge
      multipliers.push(Math.round(multiplier * 100) / 100)
    }

    return multipliers
  }

  // Plinko Game RNG
  generatePlinkoPath(rows = 16, clientSeed?: string): GameOutcome {
    const path: number[] = []
    const rngResults: RNGResult[] = []
    let position = 0

    // Generate path through Plinko board
    for (let row = 0; row < rows; row++) {
      const rng = this.generateRandom(clientSeed)
      rngResults.push(rng)

      // 50% chance to go left or right
      if (rng.value < 0.5) {
        position = Math.max(0, position - 1)
        path.push(0) // Left
      } else {
        position = Math.min(row + 1, position + 1)
        path.push(1) // Right
      }
    }

    const finalPosition = position
    const multiplier = this.getPlinkoMultiplier(finalPosition, rows)

    return {
      gameType: "plinko",
      result: {
        path,
        finalPosition,
        multiplier,
      },
      multiplier,
      isWin: multiplier > 1.0,
      rngResults,
    }
  }

  private getPlinkoMultiplier(position: number, rows: number): number {
    // Plinko multipliers based on final position (bell curve distribution)
    const multipliers = [1000, 130, 26, 9, 4, 2, 1.1, 1, 0.5, 1, 1.1, 2, 4, 9, 26, 130, 1000]

    const index = Math.min(Math.max(0, position), multipliers.length - 1)
    return multipliers[index]
  }

  // Dice Game RNG
  generateDiceRoll(sides = 6, clientSeed?: string): GameOutcome {
    const rng = this.generateRandom(clientSeed)
    const result = Math.floor(rng.value * sides) + 1

    return {
      gameType: "dice",
      result: {
        roll: result,
        sides,
      },
      isWin: true, // Determined by player prediction
      rngResults: [rng],
    }
  }

  // Verify game result (for provably fair)
  verifyResult(serverSeed: string, clientSeed: string, nonce: number, expectedHash: string): boolean {
    const input = `${serverSeed}:${clientSeed}:${nonce}`
    const hash = crypto.createHash("sha256").update(input).digest("hex")
    return hash === expectedHash
  }

  // Get current seeds for transparency
  getCurrentSeeds(): { serverSeed: string; clientSeed: string; nonce: number } {
    return {
      serverSeed: crypto.createHash("sha256").update(this.serverSeed).digest("hex"), // Hashed for security
      clientSeed: this.clientSeed,
      nonce: this.nonce,
    }
  }

  // Set new client seed
  setClientSeed(newClientSeed: string): void {
    this.clientSeed = newClientSeed
    this.nonce = 0 // Reset nonce when client seed changes
  }

  // Generate new server seed (reveal previous one)
  rotateServerSeed(): { oldSeed: string; newSeedHash: string } {
    const oldSeed = this.serverSeed
    this.serverSeed = this.generateServerSeed()
    this.nonce = 0

    return {
      oldSeed,
      newSeedHash: crypto.createHash("sha256").update(this.serverSeed).digest("hex"),
    }
  }
}

export const rngService = new RNGService()
