import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { ApplicationCard } from "@/components/application-card"
import { UpcomingDeadlines } from "@/components/upcoming-deadlines"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: applications } = await supabase
    .from("applications")
    .select(
      `
      id,
      status,
      applied_at,
      internships (
        id,
        title,
        company,
        deadline
      )
    `,
    )
    .eq("user_id", user.id)
    .order("applied_at", { ascending: false })

  const { data: allInternships } = await supabase.from("internships").select("*")

  const upcomingDeadlines = (allInternships || [])
    .filter((internship) => new Date(internship.deadline) > new Date())
    .map((internship) => ({
      id: internship.id,
      company: internship.company,
      title: internship.title,
      deadline: internship.deadline,
      daysUntil: Math.ceil((new Date(internship.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 5)

  const normalizedApplications = ((applications as any[]) || []).map((app) => {
    const internship = Array.isArray(app.internships) ? app.internships[0] : app.internships

    return {
      ...app,
      internship,
    }
  })

  const appliedCompanies = new Set(normalizedApplications.map((app) => app.internship?.company))
  const stats = {
    totalApplications: normalizedApplications.length,
    accepted: normalizedApplications.filter((a) => a.status === "accepted").length,
    pending: normalizedApplications.filter((a) => a.status === "pending").length,
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={profile?.full_name || user.email} />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.totalApplications}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Accepted</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">{stats.accepted}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Applications List */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Applications</CardTitle>
                  <CardDescription>Your internship application history</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {normalizedApplications.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No applications yet. Browse jobs to get started!</p>
                  ) : (
                    normalizedApplications.map((app) => (
                      <ApplicationCard
                        key={app.id}
                        company={app.internship?.company || "Unknown"}
                        title={app.internship?.title || "Unknown"}
                        status={app.status}
                        appliedAt={app.applied_at}
                        deadline={app.internship?.deadline || new Date().toISOString()}
                      />
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Deadlines */}
            <div>
              <UpcomingDeadlines deadlines={upcomingDeadlines} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
