"use client"

import { useState, useEffect } from "react"
import { CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Star, Play, TrendingUp, Zap } from "lucide-react"
import { useTranslation } from "@/lib/i18n"
import { ResponsiveGrid } from "./responsive-grid"
import { MobileOptimizedCard } from "./mobile-optimized-card"

interface Game {
  id: string
  name: string
  provider: string
  category: string
  image: string
  rtp: number
  volatility: "low" | "medium" | "high"
  maxWin: number
  isNew: boolean
  isHot: boolean
  isFavorite: boolean
}

export function EnhancedGameLobby() {
  const { t } = useTranslation()
  const [games, setGames] = useState<Game[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simular carregamento de jogos
    const mockGames: Game[] = [
      {
        id: "1",
        name: "Gates of Olympus",
        provider: "Pragmatic Play",
        category: "slots",
        image: "/gates-of-olympus-slot-game.jpg",
        rtp: 96.5,
        volatility: "high",
        maxWin: 5000,
        isNew: false,
        isHot: true,
        isFavorite: false,
      },
      {
        id: "2",
        name: "Sweet Bonanza",
        provider: "Pragmatic Play",
        category: "slots",
        image: "/sweet-bonanza-slot.png",
        rtp: 96.48,
        volatility: "high",
        maxWin: 21100,
        isNew: false,
        isHot: true,
        isFavorite: true,
      },
      {
        id: "3",
        name: "Aviator",
        provider: "Spribe",
        category: "crash",
        image: "/generic-crash-game.png",
        rtp: 97,
        volatility: "medium",
        maxWin: 10000,
        isNew: false,
        isHot: true,
        isFavorite: false,
      },
      {
        id: "4",
        name: "Lightning Roulette",
        provider: "Evolution Gaming",
        category: "live",
        image: "/lightning-roulette-live-casino.jpg",
        rtp: 97.3,
        volatility: "medium",
        maxWin: 500,
        isNew: true,
        isHot: false,
        isFavorite: false,
      },
      {
        id: "5",
        name: "Mines",
        provider: "Casino Platform",
        category: "originals",
        image: "/mines-casino-game.jpg",
        rtp: 98,
        volatility: "high",
        maxWin: 2500,
        isNew: true,
        isHot: false,
        isFavorite: false,
      },
      {
        id: "6",
        name: "Plinko",
        provider: "Casino Platform",
        category: "originals",
        image: "/plinko-casino-game.jpg",
        rtp: 99,
        volatility: "medium",
        maxWin: 1000,
        isNew: true,
        isHot: true,
        isFavorite: false,
      },
    ]

    setTimeout(() => {
      setGames(mockGames)
      setLoading(false)
    }, 1000)
  }, [])

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || game.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = [
    { id: "all", name: t("common.all"), icon: "🎮" },
    { id: "slots", name: t("games.slots"), icon: "🎰" },
    { id: "live", name: t("games.liveGames"), icon: "🎥" },
    { id: "crash", name: t("games.crash"), icon: "🚀" },
    { id: "originals", name: "Originais", icon: "⭐" },
  ]

  const handlePlayGame = (gameId: string) => {
    // Implementar lógica de iniciar jogo
    console.log("Iniciando jogo:", gameId)
  }

  const toggleFavorite = (gameId: string) => {
    setGames((prev) => prev.map((game) => (game.id === gameId ? { ...game, isFavorite: !game.isFavorite } : game)))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{t("common.loading")}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header com busca */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold">{t("common.games")}</h1>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={t("common.search")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Categorias */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:grid-cols-none lg:flex">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id} className="flex items-center gap-2">
              <span className="text-lg">{category.icon}</span>
              <span className="hidden sm:inline">{category.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <ResponsiveGrid cols={{ default: 1, sm: 2, md: 3, lg: 4, xl: 5 }} gap={4}>
            {filteredGames.map((game) => (
              <MobileOptimizedCard key={game.id} className="group overflow-hidden">
                <div className="relative">
                  <img
                    src={game.image || "/placeholder.svg"}
                    alt={game.name}
                    className="w-full h-48 object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    {game.isNew && (
                      <Badge variant="secondary" className="bg-green-500 text-white">
                        NOVO
                      </Badge>
                    )}
                    {game.isHot && (
                      <Badge variant="secondary" className="bg-red-500 text-white">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        HOT
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2 p-2"
                    onClick={() => toggleFavorite(game.id)}
                  >
                    <Star className={`h-4 w-4 ${game.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                  </Button>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button onClick={() => handlePlayGame(game.id)} className="gap-2">
                      <Play className="h-4 w-4" />
                      {t("games.playNow")}
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm mb-1 truncate">{game.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{game.provider}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      RTP {game.rtp}%
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {game.volatility}
                    </Badge>
                  </div>
                </CardContent>
              </MobileOptimizedCard>
            ))}
          </ResponsiveGrid>

          {filteredGames.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t("games.noGamesFound")}</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
