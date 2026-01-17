"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface ApplicationDetailModalProps {
  isOpen: boolean
  onClose: () => void
  application: any
  onUpdate: (applicationId: string, status: string, notes: string) => void
}

export function ApplicationDetailModal({ isOpen, onClose, application, onUpdate }: ApplicationDetailModalProps) {
  const [status, setStatus] = useState(application?.status || "pending")
  const [notes, setNotes] = useState(application?.notes || "")
  const [isLoading, setIsLoading] = useState(false)

  if (!application) return null

  const handleSave = async () => {
    setIsLoading(true)
    await onUpdate(application.id, status, notes)
    setIsLoading(false)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{application.internships?.title}</DialogTitle>
          <DialogDescription>{application.internships?.company}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="status">Application Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="interviewing">Interviewing</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add your notes about this application..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>Applied On</Label>
            <p className="text-sm text-muted-foreground">{new Date(application.applied_at).toLocaleDateString()}</p>
          </div>

          <div className="space-y-2">
            <Label>Deadline</Label>
            <p className="text-sm text-muted-foreground">
              {new Date(application.internships?.deadline).toLocaleDateString()}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
