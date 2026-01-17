"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { DashboardHeader } from "@/components/dashboard-header"
import { CalendarView } from "@/components/calendar-view"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface CalendarEvent {
  id: string
  date: Date
  title: string
  company: string
  status: string
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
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

      // Load applications with deadlines
      const { data: applicationsData } = await supabase
        .from("applications")
        .select(
          `
          id,
          status,
          internships (
            id,
            title,
            company,
            deadline
          )
        `,
        )
        .eq("user_id", user.id)

      if (applicationsData) {
        const calendarEvents: CalendarEvent[] = (applicationsData as any[]).map((app) => {
          const internship = Array.isArray(app.internships) ? app.internships[0] : app.internships

          return {
            id: app.id,
            date: internship?.deadline ? new Date(internship.deadline) : new Date(),
            title: internship?.title || "Unknown",
            company: internship?.company || "Unknown",
            status: app.status,
          }
        })

        setEvents(calendarEvents)
      }

      setIsLoading(false)
    }

    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="p-4 md:p-6">
          <p>Loading...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={user?.email} />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Deadline Calendar</h1>
            <p className="text-muted-foreground">Visualize all your internship application deadlines</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2">
              <CalendarView events={events} />
            </div>

            {/* Legend and Upcoming */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Status Legend</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-100 border border-yellow-800 rounded" />
                    <span className="text-sm">Pending</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-100 border border-blue-800 rounded" />
                    <span className="text-sm">Interviewing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 border border-green-800 rounded" />
                    <span className="text-sm">Accepted</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-100 border border-red-800 rounded" />
                    <span className="text-sm">Rejected</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Upcoming</CardTitle>
                  <CardDescription>Next 5 deadlines</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {events
                      .sort((a, b) => a.date.getTime() - b.date.getTime())
                      .slice(0, 5)
                      .map((event) => (
                        <div key={event.id} className="p-2 bg-muted rounded text-sm">
                          <p className="font-medium text-xs text-muted-foreground">{event.date.toLocaleDateString()}</p>
                          <p className="font-medium">{event.company}</p>
                          <p className="text-xs text-muted-foreground">{event.title}</p>
                        </div>
                      ))}
                    {events.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No upcoming deadlines</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
