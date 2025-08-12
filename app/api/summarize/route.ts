import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"

const SummarySchema = z.object({
  summary: z.object({
    overview: z.string().describe("A concise 2-3 sentence overview of the meeting"),
    keyPoints: z.array(z.string()).describe("3-5 main discussion points or topics covered"),
    decisions: z.array(z.string()).describe("Key decisions made during the meeting"),
    nextSteps: z.array(z.string()).describe("General next steps or follow-up items mentioned"),
  }),
  actionItems: z
    .array(
      z.object({
        task: z.string().describe("The specific action item or task"),
        assignee: z.string().optional().describe("Person responsible (if mentioned)"),
        dueDate: z.string().optional().describe("Due date or timeline (if mentioned)"),
        priority: z.enum(["high", "medium", "low"]).describe("Priority level based on context"),
      }),
    )
    .describe("Specific action items extracted from the meeting"),
  participants: z.array(z.string()).describe("Names of people mentioned or participating"),
  topics: z.array(z.string()).describe("Main topics or themes discussed"),
  sentiment: z.enum(["positive", "neutral", "negative"]).describe("Overall tone of the meeting"),
})

export async function POST(request: NextRequest) {
  try {
    const { transcript, meetingTitle, meetingDescription } = await request.json()

    if (!transcript) {
      return NextResponse.json({ error: "No transcript provided" }, { status: 400 })
    }

    const result = await generateObject({
      model: openai("gpt-4o"),
      schema: SummarySchema,
      prompt: `
        Analyze the following meeting transcript and extract key information:
        
        Meeting Title: ${meetingTitle}
        Meeting Description: ${meetingDescription || "Not provided"}
        
        Transcript:
        ${transcript}
        
        Please provide:
        1. A comprehensive summary with overview, key points, decisions, and next steps
        2. Specific action items with assignees and due dates where mentioned
        3. List of participants mentioned in the conversation
        4. Main topics discussed
        5. Overall sentiment of the meeting
        
        Be thorough but concise. Extract all actionable items even if they seem minor.
      `,
    })

    const summaryData = {
      id: Date.now().toString(),
      meetingTitle,
      meetingDescription,
      transcript,
      summary: result.object.summary,
      actionItems: result.object.actionItems,
      participants: result.object.participants,
      topics: result.object.topics,
      sentiment: result.object.sentiment,
      createdAt: new Date().toISOString(),
      status: "completed",
    }

    return NextResponse.json({
      success: true,
      data: summaryData,
    })
  } catch (error) {
    console.error("Summarization error:", error)
    return NextResponse.json({ error: "Failed to generate summary" }, { status: 500 })
  }
}
