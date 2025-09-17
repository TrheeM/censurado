"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Star, Users, TrendingUp } from "lucide-react"
import Image from "next/image"

interface GameCardProps {
  game: {
    id: string
    name: string
    provider: string
    image: string
    category: string
    rtp: number
    popularity: number
    isNew?: boolean
    isHot?: boolean
  }
  onPlay: (gameId: string) => void
}

export function GameCardEnhanced({ game, onPlay }: GameCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Card
      className="group relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 hover:border-purple-500 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-0">
        {/* Image Container */}
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={game.image || "/placeholder.svg"}
            alt={game.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex gap-1">
            {game.isNew && <Badge className="bg-green-500 text-white text-xs">NOVO</Badge>}
            {game.isHot && <Badge className="bg-red-500 text-white text-xs">HOT</Badge>}
          </div>

          {/* Play Overlay */}
          <div
            className={`absolute inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          >
            <Button
              onClick={() => onPlay(game.id)}
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-full"
            >
              <Play className="w-6 h-6 mr-2" />
              JOGAR
            </Button>
          </div>

          {/* RTP Badge */}
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-black/70 text-white text-xs">
              RTP {game.rtp}%
            </Badge>
          </div>
        </div>

        {/* Game Info */}
        <div className="p-4">
          <h3 className="font-bold text-white text-lg mb-1 truncate">{game.name}</h3>
          <p className="text-gray-400 text-sm mb-3">{game.provider}</p>

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-500" />
              <span>{game.rtp}%</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{game.popularity}</span>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span>Popular</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
