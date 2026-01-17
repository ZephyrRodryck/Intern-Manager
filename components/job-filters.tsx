"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from "react"

interface JobFiltersProps {
  onSearch: (searchTerm: string) => void
  onLocationFilter: (location: string) => void
}

export function JobFilters({ onSearch, onLocationFilter }: JobFiltersProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")

  const locations = ["Remote", "San Francisco, CA", "New York, NY", "Los Angeles, CA", "Austin, TX"]

  const handleSearch = (term: string) => {
    setSearchTerm(term)
    onSearch(term)
  }

  const handleLocationFilter = (location: string) => {
    const newLocation = selectedLocation === location ? "" : location
    setSelectedLocation(newLocation)
    onLocationFilter(newLocation)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Search & Filter</CardTitle>
        <CardDescription>Find internships that match your interests</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Input
            placeholder="Search by title, company..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full"
          />
        </div>

        <div>
          <p className="text-sm font-medium mb-2">Location</p>
          <div className="space-y-2">
            {locations.map((location) => (
              <Button
                key={location}
                variant={selectedLocation === location ? "default" : "outline"}
                className="w-full justify-start"
                onClick={() => handleLocationFilter(location)}
              >
                {location}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
