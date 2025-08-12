"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  CalendarIcon,
  Clock,
  Users,
  FileText,
  Search,
  BarChart3,
  CheckCircle,
  Download,
  Eye,
  MessageSquare,
} from "lucide-react"
import { CalendarIntegration } from "./calendar-integration"
import { SlackIntegration } from "./slack-integration"
import { useToast } from "@/hooks/use-toast"

// Enhanced mock data with more realistic meeting information
const mockMeetings = [
  {
    id: "1",
    title: "Weekly Team Standup",
    date: "2024-01-15",
    duration: "45 min",
    participants: [
      "Alice Johnson",
      "Bob Smith",
      "Carol Davis",
      "David Wilson",
      "Eve Brown",
      "Frank Miller",
      "Grace Lee",
      "Henry Taylor",
    ],
    status: "completed",
    summary: {
      overview:
        "Team discussed sprint progress, identified blockers in the authentication module, and planned next week's priorities. Overall positive momentum with most tasks on track.",
      keyPoints: [
        "Authentication module experiencing delays due to third-party API issues",
        "Frontend components for user dashboard completed ahead of schedule",
        "Database migration scheduled for this weekend",
        "New team member onboarding process needs refinement",
      ],
      decisions: [
        "Switch to alternative authentication provider for faster implementation",
        "Extend sprint deadline by 2 days to accommodate migration",
        "Assign mentor to new team member for better onboarding experience",
      ],
    },
    actionItems: [
      {
        task: "Research alternative authentication providers",
        assignee: "Bob Smith",
        dueDate: "2024-01-17",
        priority: "high" as const,
      },
      {
        task: "Prepare database migration scripts",
        assignee: "Carol Davis",
        dueDate: "2024-01-19",
        priority: "high" as const,
      },
      {
        task: "Create onboarding checklist template",
        assignee: "Alice Johnson",
        dueDate: "2024-01-22",
        priority: "medium" as const,
      },
    ],
    topics: ["Sprint Planning", "Authentication", "Database", "Team Management"],
    sentiment: "positive" as const,
    createdAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    title: "Product Strategy Review",
    date: "2024-01-12",
    duration: "90 min",
    participants: [
      "Sarah Connor",
      "John Doe",
      "Jane Smith",
      "Mike Johnson",
      "Lisa Wang",
      "Tom Brown",
      "Amy Chen",
      "Chris Wilson",
      "Diana Prince",
      "Bruce Wayne",
      "Clark Kent",
      "Peter Parker",
    ],
    status: "completed",
    summary: {
      overview:
        "Comprehensive review of Q1 roadmap with focus on market positioning and competitive analysis. Team aligned on key priorities and resource allocation for upcoming quarter.",
      keyPoints: [
        "Market research shows strong demand for mobile-first features",
        "Competitor analysis reveals opportunity in enterprise segment",
        "Current user retention metrics exceed industry benchmarks",
        "Technical debt in legacy systems needs addressing",
      ],
      decisions: [
        "Prioritize mobile app development for Q1",
        "Allocate 30% of engineering resources to technical debt reduction",
        "Launch enterprise pilot program in February",
      ],
    },
    actionItems: [
      {
        task: "Draft mobile app technical specifications",
        assignee: "John Doe",
        dueDate: "2024-01-20",
        priority: "high" as const,
      },
      {
        task: "Create enterprise pilot program proposal",
        assignee: "Sarah Connor",
        dueDate: "2024-01-25",
        priority: "high" as const,
      },
      {
        task: "Audit legacy systems for technical debt",
        assignee: "Mike Johnson",
        dueDate: "2024-01-30",
        priority: "medium" as const,
      },
      { task: "Prepare Q1 budget allocation", assignee: "Lisa Wang", dueDate: "2024-01-18", priority: "high" as const },
      {
        task: "Schedule customer interviews for mobile features",
        assignee: "Jane Smith",
        dueDate: "2024-01-22",
        priority: "medium" as const,
      },
      {
        task: "Research enterprise security requirements",
        assignee: "Tom Brown",
        dueDate: "2024-01-28",
        priority: "medium" as const,
      },
      {
        task: "Update product roadmap documentation",
        assignee: "Amy Chen",
        dueDate: "2024-01-24",
        priority: "low" as const,
      },
    ],
    topics: ["Product Strategy", "Mobile Development", "Enterprise", "Technical Debt", "Market Research"],
    sentiment: "positive" as const,
    createdAt: "2024-01-12T14:00:00Z",
  },
  {
    id: "3",
    title: "Client Onboarding Call - TechCorp",
    date: "2024-01-10",
    duration: "30 min",
    participants: ["Rachel Green", "Ross Geller", "Monica Bing", "Chandler Bing"],
    status: "completed",
    summary: {
      overview:
        "Initial onboarding call with TechCorp to understand their requirements and establish project timeline. Client expressed enthusiasm about the partnership.",
      keyPoints: [
        "TechCorp needs integration with their existing CRM system",
        "Timeline is aggressive - they want to launch by March",
        "Budget approved for premium support package",
        "They have a dedicated technical contact for integration",
      ],
      decisions: [
        "Proceed with premium support package",
        "Schedule weekly check-ins with client",
        "Assign dedicated project manager",
      ],
    },
    actionItems: [
      {
        task: "Send welcome package and project timeline",
        assignee: "Rachel Green",
        dueDate: "2024-01-12",
        priority: "high" as const,
      },
      {
        task: "Schedule CRM integration discovery call",
        assignee: "Ross Geller",
        dueDate: "2024-01-15",
        priority: "high" as const,
      },
      {
        task: "Prepare technical integration documentation",
        assignee: "Monica Bing",
        dueDate: "2024-01-18",
        priority: "medium" as const,
      },
    ],
    topics: ["Client Onboarding", "CRM Integration", "Project Management"],
    sentiment: "positive" as const,
    createdAt: "2024-01-10T16:00:00Z",
  },
  {
    id: "4",
    title: "Budget Planning Session",
    date: "2024-01-08",
    duration: "120 min",
    participants: ["Tony Stark", "Steve Rogers", "Natasha Romanoff", "Bruce Banner", "Thor Odinson", "Clint Barton"],
    status: "completed",
    summary: {
      overview:
        "Detailed budget planning for Q1 with focus on resource allocation and cost optimization. Some concerns raised about increasing infrastructure costs.",
      keyPoints: [
        "Infrastructure costs increased 25% due to user growth",
        "Marketing budget needs reallocation for digital campaigns",
        "Hiring plan approved for 3 new engineers",
        "Office lease renewal coming up in March",
      ],
      decisions: [
        "Approve infrastructure cost increase",
        "Reallocate 15% of marketing budget to digital",
        "Begin hiring process for engineering roles",
      ],
    },
    actionItems: [
      {
        task: "Negotiate better rates with cloud provider",
        assignee: "Bruce Banner",
        dueDate: "2024-01-20",
        priority: "high" as const,
      },
      {
        task: "Post job listings for engineering positions",
        assignee: "Natasha Romanoff",
        dueDate: "2024-01-15",
        priority: "medium" as const,
      },
      {
        task: "Research office lease alternatives",
        assignee: "Steve Rogers",
        dueDate: "2024-02-01",
        priority: "low" as const,
      },
    ],
    topics: ["Budget Planning", "Infrastructure", "Hiring", "Marketing"],
    sentiment: "neutral" as const,
    createdAt: "2024-01-08T09:00:00Z",
  },
  {
    id: "5",
    title: "Emergency Bug Triage",
    date: "2024-01-05",
    duration: "60 min",
    participants: ["Peter Parker", "Miles Morales", "Gwen Stacy", "Miguel O'Hara"],
    status: "completed",
    summary: {
      overview:
        "Emergency meeting to address critical production bug affecting user authentication. Team worked quickly to identify root cause and implement hotfix.",
      keyPoints: [
        "Authentication service experiencing 15% failure rate",
        "Issue traced to recent database migration",
        "Hotfix deployed within 2 hours of detection",
        "Post-mortem scheduled to prevent similar issues",
      ],
      decisions: [
        "Implement additional monitoring for authentication flows",
        "Review database migration procedures",
        "Schedule post-mortem meeting",
      ],
    },
    actionItems: [
      {
        task: "Implement enhanced authentication monitoring",
        assignee: "Peter Parker",
        dueDate: "2024-01-08",
        priority: "high" as const,
      },
      {
        task: "Conduct post-mortem analysis",
        assignee: "Miles Morales",
        dueDate: "2024-01-10",
        priority: "high" as const,
      },
      {
        task: "Update migration testing procedures",
        assignee: "Gwen Stacy",
        dueDate: "2024-01-12",
        priority: "medium" as const,
      },
    ],
    topics: ["Bug Triage", "Authentication", "Database", "Monitoring"],
    sentiment: "negative" as const,
    createdAt: "2024-01-05T11:00:00Z",
  },
]

export function MeetingsDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sentimentFilter, setSentimentFilter] = useState("all")
  const [selectedMeeting, setSelectedMeeting] = useState<(typeof mockMeetings)[0] | null>(null)
  const [isSyncingToCalendar, setIsSyncingToCalendar] = useState(false)
  const [isSendingToSlack, setIsSendingToSlack] = useState(false)
  const { toast } = useToast()

  const filteredMeetings = useMemo(() => {
    return mockMeetings.filter((meeting) => {
      const matchesSearch =
        meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        meeting.topics.some((topic) => topic.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesStatus = statusFilter === "all" || meeting.status === statusFilter
      const matchesSentiment = sentimentFilter === "all" || meeting.sentiment === sentimentFilter

      return matchesSearch && matchesStatus && matchesSentiment
    })
  }, [searchTerm, statusFilter, sentimentFilter])

  const stats = useMemo(() => {
    const totalMeetings = mockMeetings.length
    const totalActionItems = mockMeetings.reduce((sum, meeting) => sum + meeting.actionItems.length, 0)
    const completedMeetings = mockMeetings.filter((m) => m.status === "completed").length
    const avgDuration =
      mockMeetings.reduce((sum, meeting) => {
        const duration = Number.parseInt(meeting.duration.split(" ")[0])
        return sum + duration
      }, 0) / totalMeetings

    return {
      totalMeetings,
      totalActionItems,
      completedMeetings,
      avgDuration: Math.round(avgDuration),
    }
  }, [])

  const handleSyncAllToCalendar = async () => {
    const allActionItems = mockMeetings.flatMap((meeting) =>
      meeting.actionItems.map((item) => ({
        ...item,
        meetingTitle: meeting.title,
        meetingDate: meeting.date,
      })),
    )

    if (allActionItems.length === 0) {
      toast({
        title: "No action items",
        description: "There are no action items to sync to calendar",
        variant: "destructive",
      })
      return
    }

    setIsSyncingToCalendar(true)
    try {
      const response = await fetch("/api/calendar/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actionItems: allActionItems,
          meetingTitle: "All Meetings",
          meetingDate: new Date().toISOString().split("T")[0],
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
      setIsSyncingToCalendar(false)
    }
  }

  const handleSendAllToSlack = async () => {
    const allMeetings = mockMeetings.filter((m) => m.status === "completed")

    if (allMeetings.length === 0) {
      toast({
        title: "No completed meetings",
        description: "There are no completed meetings to send to Slack",
        variant: "destructive",
      })
      return
    }

    setIsSendingToSlack(true)
    try {
      // Send summary of all meetings
      const response = await fetch("/api/slack/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: "general", // Default channel
          meetingData: {
            title: "Weekly Meeting Digest",
            date: new Date().toISOString().split("T")[0],
            duration: `${allMeetings.length} meetings`,
            participants: Array.from(new Set(allMeetings.flatMap((m) => m.participants))),
            summary: {
              overview: `Summary of ${allMeetings.length} completed meetings this week`,
              keyPoints: allMeetings.flatMap((m) => m.summary.keyPoints).slice(0, 5),
              decisions: allMeetings.flatMap((m) => m.summary.decisions).slice(0, 5),
            },
            actionItems: allMeetings.flatMap((m) => m.actionItems),
            topics: Array.from(new Set(allMeetings.flatMap((m) => m.topics))),
            sentiment: "positive" as const,
          },
          type: "summary",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Digest sent to Slack!",
          description: `Meeting digest with ${allMeetings.length} meetings posted to Slack`,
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
      setIsSendingToSlack(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Meetings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalMeetings}</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Action Items</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalActionItems}</p>
              </div>
              <FileText className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedMeetings}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Duration</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgDuration}m</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Meetings Dashboard
              </CardTitle>
              <CardDescription>Manage and analyze your processed meetings</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleSyncAllToCalendar} disabled={isSyncingToCalendar}>
                {isSyncingToCalendar ? (
                  <>
                    <CalendarIcon className="h-4 w-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Sync to Calendar
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleSendAllToSlack} disabled={isSendingToSlack}>
                {isSendingToSlack ? (
                  <>
                    <MessageSquare className="h-4 w-4 mr-2 animate-pulse" />
                    Sending...
                  </>
                ) : (
                  <>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send to Slack
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="meetings" className="space-y-4">
            <TabsList>
              <TabsTrigger value="meetings">All Meetings</TabsTrigger>
              <TabsTrigger value="action-items">Action Items</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
              <TabsTrigger value="slack">Slack</TabsTrigger>
            </TabsList>

            <TabsContent value="meetings" className="space-y-4">
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search meetings or topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Sentiment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sentiment</SelectItem>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Meetings List */}
              <div className="space-y-4">
                {filteredMeetings.map((meeting) => (
                  <div key={meeting.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{meeting.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            {meeting.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {meeting.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {meeting.participants.length} participants
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-2">{meeting.summary.overview}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge
                          variant={
                            meeting.sentiment === "positive"
                              ? "default"
                              : meeting.sentiment === "negative"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {meeting.sentiment}
                        </Badge>
                        <Badge variant="outline">{meeting.status}</Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <FileText className="h-3 w-3 mr-1" />
                          {meeting.actionItems.length} action items
                        </Badge>
                        <div className="flex flex-wrap gap-1">
                          {meeting.topics.slice(0, 3).map((topic, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                          {meeting.topics.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{meeting.topics.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => setSelectedMeeting(meeting)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle>{meeting.title}</DialogTitle>
                            <DialogDescription>
                              {meeting.date} • {meeting.duration} • {meeting.participants.length} participants
                            </DialogDescription>
                          </DialogHeader>
                          <ScrollArea className="max-h-[60vh]">
                            <div className="space-y-6 pr-4">
                              <div>
                                <h4 className="font-semibold mb-2">Overview</h4>
                                <p className="text-sm text-gray-700">{meeting.summary.overview}</p>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Key Points</h4>
                                <ul className="space-y-1">
                                  {meeting.summary.keyPoints.map((point, index) => (
                                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                                      {point}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {meeting.summary.decisions.length > 0 && (
                                <div>
                                  <h4 className="font-semibold mb-2">Decisions Made</h4>
                                  <ul className="space-y-1">
                                    {meeting.summary.decisions.map((decision, index) => (
                                      <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                        {decision}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              <div>
                                <h4 className="font-semibold mb-2">Action Items ({meeting.actionItems.length})</h4>
                                <div className="space-y-2">
                                  {meeting.actionItems.map((item, index) => (
                                    <div key={index} className="border rounded p-3 bg-gray-50">
                                      <div className="flex items-start justify-between gap-2 mb-1">
                                        <p className="text-sm font-medium text-gray-900">{item.task}</p>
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
                                      {(item.assignee || item.dueDate) && (
                                        <div className="flex items-center gap-3 text-xs text-gray-600">
                                          {item.assignee && <span>Assignee: {item.assignee}</span>}
                                          {item.dueDate && (
                                            <span className="flex items-center gap-1">
                                              <CalendarIcon className="h-3 w-3" />
                                              {item.dueDate}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Participants</h4>
                                <div className="flex flex-wrap gap-1">
                                  {meeting.participants.map((participant, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {participant}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="action-items" className="space-y-4">
              <div className="space-y-4">
                {mockMeetings
                  .flatMap((meeting) =>
                    meeting.actionItems.map((item) => ({
                      ...item,
                      meetingTitle: meeting.title,
                      meetingDate: meeting.date,
                    })),
                  )
                  .map((item, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.task}</p>
                          <p className="text-sm text-gray-500">
                            From: {item.meetingTitle} ({item.meetingDate})
                          </p>
                        </div>
                        <Badge
                          variant={
                            item.priority === "high"
                              ? "destructive"
                              : item.priority === "medium"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {item.priority}
                        </Badge>
                      </div>
                      {(item.assignee || item.dueDate) && (
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          {item.assignee && <span>Assignee: {item.assignee}</span>}
                          {item.dueDate && (
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3" />
                              Due: {item.dueDate}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Meeting Sentiment Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {["positive", "neutral", "negative"].map((sentiment) => {
                        const count = mockMeetings.filter((m) => m.sentiment === sentiment).length
                        const percentage = (count / mockMeetings.length) * 100
                        return (
                          <div key={sentiment} className="flex items-center justify-between">
                            <span className="capitalize text-sm font-medium">{sentiment}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    sentiment === "positive"
                                      ? "bg-green-500"
                                      : sentiment === "neutral"
                                        ? "bg-yellow-500"
                                        : "bg-red-500"
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-600">{count}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Top Discussion Topics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.from(new Set(mockMeetings.flatMap((m) => m.topics)))
                        .map((topic) => ({
                          topic,
                          count: mockMeetings.filter((m) => m.topics.includes(topic)).length,
                        }))
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 6)
                        .map(({ topic, count }) => (
                          <div key={topic} className="flex items-center justify-between">
                            <span className="text-sm font-medium">{topic}</span>
                            <Badge variant="secondary">{count}</Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="calendar" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <CalendarIntegration
                  actionItems={mockMeetings.flatMap((m) => m.actionItems)}
                  meetingTitle="All Meetings"
                  meetingDate={new Date().toISOString().split("T")[0]}
                />

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Calendar Sync Status</CardTitle>
                    <CardDescription>Overview of calendar integration activity</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Action Items</span>
                        <Badge variant="secondary">{stats.totalActionItems}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">High Priority Items</span>
                        <Badge variant="destructive">
                          {mockMeetings.flatMap((m) => m.actionItems).filter((item) => item.priority === "high").length}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Items with Due Dates</span>
                        <Badge variant="default">
                          {mockMeetings.flatMap((m) => m.actionItems).filter((item) => item.dueDate).length}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Assigned Items</span>
                        <Badge variant="outline">
                          {mockMeetings.flatMap((m) => m.actionItems).filter((item) => item.assignee).length}
                        </Badge>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-xs text-gray-500 mb-2">Recent Sync Activity</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span>Last sync: Never</span>
                          <Badge variant="secondary" className="text-xs">
                            Pending
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="slack" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <SlackIntegration meetingData={selectedMeeting || mockMeetings[0]} />

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Slack Activity</CardTitle>
                    <CardDescription>Overview of Slack integration activity</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Completed Meetings</span>
                        <Badge variant="secondary">{stats.completedMeetings}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Pending Notifications</span>
                        <Badge variant="default">{stats.completedMeetings}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">High Priority Actions</span>
                        <Badge variant="destructive">
                          {mockMeetings.flatMap((m) => m.actionItems).filter((item) => item.priority === "high").length}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Unique Participants</span>
                        <Badge variant="outline">
                          {Array.from(new Set(mockMeetings.flatMap((m) => m.participants))).length}
                        </Badge>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-xs text-gray-500 mb-2">Recent Activity</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span>Last notification: Never</span>
                          <Badge variant="secondary" className="text-xs">
                            Pending
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span>Auto-post enabled</span>
                          <Badge variant="default" className="text-xs">
                            Active
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
