import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ApplicationCardProps {
  company: string
  title: string
  status: string
  appliedAt: string
  deadline: string
}

export function ApplicationCard({ company, title, status, appliedAt, deadline }: ApplicationCardProps) {
  const statusColor =
    {
      pending: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      interviewing: "bg-blue-100 text-blue-800",
    }[status] || "bg-gray-100 text-gray-800"

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription>{company}</CardDescription>
          </div>
          <Badge className={statusColor}>{status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Applied:</span>
          <span>{new Date(appliedAt).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Deadline:</span>
          <span>{new Date(deadline).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Card>
  )
}
