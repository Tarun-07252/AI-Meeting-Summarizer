"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Users, FileText, ExternalLink } from "lucide-react"

// Mock data for demonstration
const recentMeetings = [
  {
    id: 1,
    title: "Weekly Team Standup",
    date: "2024-01-15",
    duration: "45 min",
    participants: 8,
    status: "completed",
    summary: "Discussed project progress, identified blockers, and planned next sprint.",
    actionItems: 3,
  },
  {
    id: 2,
    title: "Product Strategy Review",
    date: "2024-01-12",
    duration: "90 min",
    participants: 12,
    status: "completed",
    summary: "Reviewed Q1 roadmap and discussed market positioning.",
    actionItems: 7,
  },
  {
    id: 3,
    title: "Client Onboarding Call",
    date: "2024-01-10",
    duration: "30 min",
    participants: 4,
    status: "processing",
    summary: "",
    actionItems: 0,
  },
]

export function RecentMeetings() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Recent Meetings
        </CardTitle>
        <CardDescription>View and manage your processed meetings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentMeetings.map((meeting) => (
            <div key={meeting.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {meeting.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {meeting.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {meeting.participants} participants
                    </span>
                  </div>
                </div>
                <Badge variant={meeting.status === "completed" ? "default" : "secondary"}>{meeting.status}</Badge>
              </div>

              {meeting.summary && <p className="text-sm text-gray-600 mb-3 line-clamp-2">{meeting.summary}</p>}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {meeting.actionItems > 0 && (
                    <Badge variant="outline" className="text-xs">
                      <FileText className="h-3 w-3 mr-1" />
                      {meeting.actionItems} action items
                    </Badge>
                  )}
                </div>
                {meeting.status === "completed" && (
                  <Button variant="ghost" size="sm">
                    View Details
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
