"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Upload, Mic, FileAudio, X, CheckCircle, Brain, Users, Calendar } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TranscriptionResult {
  success: boolean
  meeting: {
    id: string
    title: string
    description: string
    fileName: string
    fileSize: number
    transcript: string
    createdAt: string
    status: string
  }
  transcript: string
}

interface SummaryResult {
  success: boolean
  data: {
    id: string
    meetingTitle: string
    meetingDescription: string
    transcript: string
    summary: {
      overview: string
      keyPoints: string[]
      decisions: string[]
      nextSteps: string[]
    }
    actionItems: Array<{
      task: string
      assignee?: string
      dueDate?: string
      priority: "high" | "medium" | "low"
    }>
    participants: string[]
    topics: string[]
    sentiment: "positive" | "neutral" | "negative"
    createdAt: string
    status: string
  }
}

export function MeetingUpload() {
  const [dragActive, setDragActive] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [meetingTitle, setMeetingTitle] = useState("")
  const [meetingDescription, setMeetingDescription] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null)
  const [summaryResult, setSummaryResult] = useState<SummaryResult | null>(null)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const { toast } = useToast()

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      const files = Array.from(e.dataTransfer.files)
      const audioFile = files.find((file) => file.type.startsWith("audio/"))

      if (audioFile) {
        setUploadedFile(audioFile)
        toast({
          title: "File uploaded",
          description: `${audioFile.name} is ready for processing`,
        })
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload an audio file (MP3, WAV, M4A, etc.)",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      setUploadedFile(file)
      toast({
        title: "File uploaded",
        description: `${file.name} is ready for processing`,
      })
    }
  }

  const removeFile = () => {
    setUploadedFile(null)
    setTranscriptionResult(null)
    setSummaryResult(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadedFile) {
      toast({
        title: "No file selected",
        description: "Please upload an audio file first",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    setProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 500)

      const formData = new FormData()
      formData.append("audio", uploadedFile)
      formData.append("title", meetingTitle)
      formData.append("description", meetingDescription)

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        throw new Error("Transcription failed")
      }

      const result: TranscriptionResult = await response.json()
      setTranscriptionResult(result)

      toast({
        title: "Transcription completed!",
        description: "Your meeting has been successfully transcribed",
      })
    } catch (error) {
      console.error("Transcription error:", error)
      toast({
        title: "Transcription failed",
        description: "There was an error processing your audio file",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  // Added handleSummarize function to generate AI summary
  const handleSummarize = async () => {
    if (!transcriptionResult) return

    setIsSummarizing(true)
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript: transcriptionResult.transcript,
          meetingTitle: transcriptionResult.meeting.title,
          meetingDescription: transcriptionResult.meeting.description,
        }),
      })

      if (!response.ok) {
        throw new Error("Summarization failed")
      }

      const result: SummaryResult = await response.json()
      setSummaryResult(result)

      toast({
        title: "Summary generated!",
        description: "AI has analyzed your meeting and extracted key insights",
      })
    } catch (error) {
      console.error("Summarization error:", error)
      toast({
        title: "Summarization failed",
        description: "There was an error generating the summary",
        variant: "destructive",
      })
    } finally {
      setIsSummarizing(false)
    }
  }

  const startNewMeeting = () => {
    setUploadedFile(null)
    setMeetingTitle("")
    setMeetingDescription("")
    setTranscriptionResult(null)
    setSummaryResult(null)
    setProgress(0)
  }

  // Added summary results view
  if (summaryResult) {
    const { data } = summaryResult
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Brain className="h-5 w-5" />
            Meeting Analysis Complete
          </CardTitle>
          <CardDescription>AI-powered summary and action items extracted</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">{data.meetingTitle}</h3>
              <div className="flex items-center gap-4 text-sm text-blue-700 mb-3">
                <Badge
                  variant={
                    data.sentiment === "positive"
                      ? "default"
                      : data.sentiment === "negative"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {data.sentiment} tone
                </Badge>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {data.participants.length} participants
                </span>
              </div>
              <p className="text-sm text-blue-800 leading-relaxed">{data.summary.overview}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Key Points</h4>
                  <ul className="space-y-1">
                    {data.summary.keyPoints.map((point, index) => (
                      <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {data.summary.decisions.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Decisions Made</h4>
                    <ul className="space-y-1">
                      {data.summary.decisions.map((decision, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                          {decision}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Action Items ({data.actionItems.length})</h4>
                  <div className="space-y-2">
                    {data.actionItems.map((item, index) => (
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
                                <Calendar className="h-3 w-3" />
                                {item.dueDate}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {data.topics.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Topics Discussed</h4>
                    <div className="flex flex-wrap gap-1">
                      {data.topics.map((topic, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex gap-2">
            <Button onClick={startNewMeeting} variant="outline" className="flex-1 bg-transparent">
              Process New Meeting
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              Export Summary
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (transcriptionResult) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <CheckCircle className="h-5 w-5" />
            Transcription Complete
          </CardTitle>
          <CardDescription>Your meeting has been successfully processed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">{transcriptionResult.meeting.title}</h3>
            <p className="text-sm text-green-700 mb-3">
              File: {transcriptionResult.meeting.fileName} • Size:{" "}
              {(transcriptionResult.meeting.fileSize / 1024 / 1024).toFixed(2)} MB
            </p>
            <div className="bg-white rounded p-3 max-h-40 overflow-y-auto">
              <p className="text-sm text-gray-700 leading-relaxed">
                {transcriptionResult.transcript.substring(0, 300)}
                {transcriptionResult.transcript.length > 300 && "..."}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={startNewMeeting} variant="outline" className="flex-1 bg-transparent">
              Upload Another Meeting
            </Button>
            {/* Made Generate Summary button functional */}
            <Button onClick={handleSummarize} disabled={isSummarizing} className="flex-1">
              {isSummarizing ? (
                <>
                  <Brain className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Generate Summary
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Meeting
        </CardTitle>
        <CardDescription>Upload an audio file or record a live meeting to get started</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Meeting Title</Label>
            <Input
              id="title"
              placeholder="e.g., Weekly Team Standup"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the meeting..."
              value={meetingDescription}
              onChange={(e) => setMeetingDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-4">
            <Label>Audio File</Label>

            {!uploadedFile ? (
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <FileAudio className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Drop your audio file here</p>
                <p className="text-sm text-gray-500 mb-4">Supports MP3, WAV, M4A, and other audio formats</p>
                <div className="flex items-center justify-center gap-4">
                  <Button type="button" variant="outline" asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </label>
                  </Button>
                  <Button type="button" variant="outline" disabled>
                    <Mic className="h-4 w-4 mr-2" />
                    Record Live (Coming Soon)
                  </Button>
                </div>
                <input id="file-upload" type="file" accept="audio/*" onChange={handleFileInput} className="hidden" />
              </div>
            ) : (
              <div className="border rounded-lg p-4 bg-green-50 border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileAudio className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">{uploadedFile.name}</p>
                      <p className="text-sm text-green-700">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    className="text-green-700 hover:text-green-900"
                    disabled={isProcessing}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {isProcessing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Transcribing audio...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={!uploadedFile || isProcessing}>
            {isProcessing ? "Transcribing..." : "Start Transcription"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
