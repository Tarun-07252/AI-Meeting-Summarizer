"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MessageSquare, CheckCircle, Settings, ExternalLink, Hash, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SlackChannel {
  id: string
  name: string
  is_private: boolean
}

interface SlackIntegrationProps {
  meetingData?: {
    id: string
    title: string
    date: string
    duration: string
    participants: string[]
    summary: {
      overview: string
      keyPoints: string[]
      decisions: string[]
    }
    actionItems: Array<{
      task: string
      assignee?: string
      dueDate?: string
      priority: "high" | "medium" | "low"
    }>
    topics: string[]
    sentiment: "positive" | "neutral" | "negative"
  }
}

export function SlackIntegration({ meetingData }: SlackIntegrationProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [autoPost, setAutoPost] = useState(true)
  const [selectedChannel, setSelectedChannel] = useState("")
  const [channels, setChannels] = useState<SlackChannel[]>([])
  const [loadingChannels, setLoadingChannels] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (isConnected) {
      fetchChannels()
    }
  }, [isConnected])

  const handleConnect = () => {
    // Redirect to Slack OAuth
    window.location.href = "/api/slack/auth"
  }

  const fetchChannels = async () => {
    setLoadingChannels(true)
    try {
      const response = await fetch("/api/slack/channels")
      const result = await response.json()

      if (result.success) {
        setChannels(result.channels)
        if (result.channels.length > 0) {
          setSelectedChannel(result.channels[0].id)
        }
      }
    } catch (error) {
      console.error("Failed to fetch channels:", error)
    } finally {
      setLoadingChannels(false)
    }
  }

  const handleSendSummary = async () => {
    if (!meetingData || !selectedChannel) {
      toast({
        title: "Missing information",
        description: "Please select a channel and ensure meeting data is available",
        variant: "destructive",
      })
      return
    }

    setIsSending(true)
    try {
      const response = await fetch("/api/slack/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: selectedChannel,
          meetingData,
          type: "summary",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Summary sent to Slack!",
          description: `Meeting summary posted to #${channels.find((c) => c.id === selectedChannel)?.name}`,
        })
      } else {
        throw new Error("Send failed")
      }
    } catch (error) {
      toast({
        title: "Send failed",
        description: "There was an error sending to Slack",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleSendActionItems = async () => {
    if (!meetingData || !selectedChannel) {
      toast({
        title: "Missing information",
        description: "Please select a channel and ensure meeting data is available",
        variant: "destructive",
      })
      return
    }

    setIsSending(true)
    try {
      const response = await fetch("/api/slack/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: selectedChannel,
          meetingData,
          type: "action-items",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Action items sent to Slack!",
          description: `Action items posted to #${channels.find((c) => c.id === selectedChannel)?.name}`,
        })
      } else {
        throw new Error("Send failed")
      }
    } catch (error) {
      toast({
        title: "Send failed",
        description: "There was an error sending to Slack",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Slack Integration
        </CardTitle>
        <CardDescription>Send meeting summaries and action items to Slack channels</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isConnected ? (
          <div className="text-center py-4">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm text-gray-600 mb-4">
              Connect your Slack workspace to automatically share meeting summaries and action items
            </p>
            <Button onClick={handleConnect} className="w-full">
              <ExternalLink className="h-4 w-4 mr-2" />
              Connect Slack Workspace
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">Slack Connected</span>
              </div>
              <Badge variant="outline" className="text-green-700 border-green-300">
                Active
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-post" className="text-sm font-medium">
                  Auto-post meeting summaries
                </Label>
                <Switch id="auto-post" checked={autoPost} onCheckedChange={setAutoPost} />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Default Channel</Label>
                <Select value={selectedChannel} onValueChange={setSelectedChannel} disabled={loadingChannels}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingChannels ? "Loading channels..." : "Select a channel"} />
                  </SelectTrigger>
                  <SelectContent>
                    {channels.map((channel) => (
                      <SelectItem key={channel.id} value={channel.id}>
                        <div className="flex items-center gap-2">
                          {channel.is_private ? (
                            <Lock className="h-3 w-3 text-gray-500" />
                          ) : (
                            <Hash className="h-3 w-3 text-gray-500" />
                          )}
                          {channel.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {meetingData && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Ready to share:</p>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{meetingData.title}</span>
                        <Badge
                          variant={
                            meetingData.sentiment === "positive"
                              ? "default"
                              : meetingData.sentiment === "negative"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-xs"
                        >
                          {meetingData.sentiment}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-600">
                        {meetingData.date} • {meetingData.participants.length} participants •{" "}
                        {meetingData.actionItems.length} action items
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleSendSummary}
                  disabled={isSending || !selectedChannel || !meetingData}
                  variant="default"
                  size="sm"
                >
                  {isSending ? (
                    <>
                      <MessageSquare className="h-4 w-4 mr-2 animate-pulse" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Send Summary
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleSendActionItems}
                  disabled={isSending || !selectedChannel || !meetingData}
                  variant="outline"
                  size="sm"
                >
                  Send Action Items
                </Button>
              </div>

              <div className="flex justify-end">
                <Button variant="ghost" size="sm">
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
