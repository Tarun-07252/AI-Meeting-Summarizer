"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Calendar, CheckCircle, Settings, ExternalLink } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CalendarIntegrationProps {
  actionItems?: Array<{
    task: string
    assignee?: string
    dueDate?: string
    priority: "high" | "medium" | "low"
  }>
  meetingTitle?: string
  meetingDate?: string
}

export function CalendarIntegration({ actionItems = [], meetingTitle, meetingDate }: CalendarIntegrationProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [autoSync, setAutoSync] = useState(true)
  const { toast } = useToast()

  const handleConnect = () => {
    // Redirect to Google Calendar auth
    window.location.href = "/api/calendar/auth"
  }

  const handleSync = async () => {
    if (!actionItems.length) {
      toast({
        title: "No action items",
        description: "There are no action items to sync to calendar",
        variant: "destructive",
      })
      return
    }

    setIsSyncing(true)
    try {
      const response = await fetch("/api/calendar/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actionItems,
          meetingTitle,
          meetingDate,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Calendar sync successful!",
          description: `${result.eventsCreated} action items added to your calendar`,
        })
      } else {
        throw new Error("Sync failed")
      }
    } catch (error) {
      toast({
        title: "Sync failed",
        description: "There was an error syncing with Google Calendar",
        variant: "destructive",
      })
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Google Calendar Integration
        </CardTitle>
        <CardDescription>Sync action items and meetings to your Google Calendar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isConnected ? (
          <div className="text-center py-4">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm text-gray-600 mb-4">
              Connect your Google Calendar to automatically sync action items and meeting summaries
            </p>
            <Button onClick={handleConnect} className="w-full">
              <ExternalLink className="h-4 w-4 mr-2" />
              Connect Google Calendar
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">Calendar Connected</span>
              </div>
              <Badge variant="outline" className="text-green-700 border-green-300">
                Active
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-sync" className="text-sm font-medium">
                  Auto-sync new action items
                </Label>
                <Switch id="auto-sync" checked={autoSync} onCheckedChange={setAutoSync} />
              </div>

              {actionItems.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Ready to sync:</p>
                  <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                    <div className="space-y-1">
                      {actionItems.slice(0, 3).map((item, index) => (
                        <div key={index} className="flex items-center justify-between text-xs">
                          <span className="truncate flex-1 mr-2">{item.task}</span>
                          <Badge
                            variant={
                              item.priority === "high"
                                ? "destructive"
                                : item.priority === "medium"
                                  ? "default"
                                  : "secondary"
                            }
                            className="text-xs"
                          >
                            {item.priority}
                          </Badge>
                        </div>
                      ))}
                      {actionItems.length > 3 && (
                        <p className="text-xs text-gray-500 text-center pt-1">+{actionItems.length - 3} more items</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={handleSync} disabled={isSyncing || actionItems.length === 0} className="flex-1">
                  {isSyncing ? (
                    <>
                      <Calendar className="h-4 w-4 mr-2 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4 mr-2" />
                      Sync to Calendar
                    </>
                  )}
                </Button>
                <Button variant="outline" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
