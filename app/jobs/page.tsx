"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { DashboardHeader } from "@/components/dashboard-header"
import { JobCard } from "@/components/job-card"
import { JobFilters } from "@/components/job-filters"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"

interface Internship {
  id: string
  title: string
  company: string
  description: string
  location: string
  deadline: string
  salary: string
}

export default function JobsPage() {
  const [internships, setInternships] = useState<Internship[]>([])
  const [filteredInternships, setFilteredInternships] = useState<Internship[]>([])
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      // Check if user is logged in
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Load internships
      const { data: internshipsData } = await supabase.from("internships").select("*")

      if (internshipsData) {
        setInternships(internshipsData)
        setFilteredInternships(internshipsData)
      }

      // Load applied internships
      const { data: applicationsData } = await supabase
        .from("applications")
        .select("internship_id")
        .eq("user_id", user.id)

      if (applicationsData) {
        setAppliedIds(new Set(applicationsData.map((app) => app.internship_id)))
      }

      setIsLoading(false)
    }

    loadData()
  }, [])

  useEffect(() => {
    let filtered = internships

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (locationFilter) {
      filtered = filtered.filter((job) => job.location === locationFilter)
    }

    setFilteredInternships(filtered)
  }, [searchTerm, locationFilter, internships])

  const handleApply = async (jobId: string) => {
    if (!user) return

    const { error } = await supabase.from("applications").insert({
      user_id: user.id,
      internship_id: jobId,
      status: "pending",
    })

    if (!error) {
      setAppliedIds((prev) => new Set([...prev, jobId]))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <p>Loading...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={user?.email} />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Internship Opportunities</h1>
            <p className="text-muted-foreground">Browse and apply to internships that match your interests</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters */}
            <div>
              <JobFilters onSearch={setSearchTerm} onLocationFilter={setLocationFilter} />
            </div>

            {/* Job Listings */}
            <div className="lg:col-span-3">
              {filteredInternships.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-center text-muted-foreground">No internships found matching your filters.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredInternships.map((job) => (
                    <JobCard
                      key={job.id}
                      id={job.id}
                      title={job.title}
                      company={job.company}
                      description={job.description}
                      location={job.location}
                      deadline={job.deadline}
                      salary={job.salary}
                      isApplied={appliedIds.has(job.id)}
                      onApply={() => handleApply(job.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
