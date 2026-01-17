"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, DollarSign } from "lucide-react"
import { useState } from "react"

interface JobCardProps {
  id: string
  title: string
  company: string
  description: string
  location: string
  deadline: string
  salary: string
  isApplied?: boolean
  onApply?: () => void
}

export function JobCard({
  id,
  title,
  company,
  description,
  location,
  deadline,
  salary,
  isApplied = false,
  onApply,
}: JobCardProps) {
  const [isApplying, setIsApplying] = useState(false)

  const daysUntil = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

  const handleApply = async () => {
    setIsApplying(true)
    onApply?.()
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription className="text-base">{company}</CardDescription>
          </div>
          {daysUntil <= 7 && <Badge variant="destructive">Closing Soon</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span>{salary}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>Deadline: {new Date(deadline).toLocaleDateString()}</span>
          </div>
        </div>

        <Button
          className="w-full"
          onClick={handleApply}
          disabled={isApplying || isApplied}
          variant={isApplied ? "outline" : "default"}
        >
          {isApplied ? "Already Applied" : isApplying ? "Applying..." : "Apply Now"}
        </Button>
      </CardContent>
    </Card>
  )
}
