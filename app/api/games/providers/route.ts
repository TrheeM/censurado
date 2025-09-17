import { type NextRequest, NextResponse } from "next/server"
import { gameProviderService } from "@/lib/game-providers"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const providerId = searchParams.get("providerId")
    const includeGames = searchParams.get("includeGames") === "true"

    if (providerId) {
      const provider = gameProviderService.getProviderById(providerId)
      if (!provider) {
        return NextResponse.json({ error: "Provedor não encontrado" }, { status: 404 })
      }

      let games = []
      if (includeGames) {
        games = await gameProviderService.getProviderGames(providerId)
      }

      return NextResponse.json({ provider, games })
    }

    const providers = gameProviderService.getActiveProviders()

    if (includeGames) {
      const providersWithGames = await Promise.all(
        providers.map(async (provider) => ({
          ...provider,
          games: await gameProviderService.getProviderGames(provider.id),
        })),
      )
      return NextResponse.json({ providers: providersWithGames })
    }

    return NextResponse.json({ providers })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
