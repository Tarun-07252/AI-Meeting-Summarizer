import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { channel, meetingData, type } = await request.json()

    // In a real implementation, you would:
    // 1. Get stored access token for the user
    // 2. Use Slack API to send messages
    // 3. Handle token refresh if needed

    let message = ""

    if (type === "summary") {
      message = formatMeetingSummary(meetingData)
    } else if (type === "action-items") {
      message = formatActionItems(meetingData)
    }

    // Mock implementation for demo
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return NextResponse.json({
      success: true,
      message: "Message sent to Slack successfully",
      channel: channel,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Slack send error:", error)
    return NextResponse.json({ error: "Failed to send message to Slack" }, { status: 500 })
  }
}

function formatMeetingSummary(meetingData: any) {
  return `
🎯 *Meeting Summary: ${meetingData.title}*
📅 ${meetingData.date} • ⏱️ ${meetingData.duration} • 👥 ${meetingData.participants?.length || 0} participants

📝 *Overview:*
${meetingData.summary?.overview || "No overview available"}

🔑 *Key Points:*
${meetingData.summary?.keyPoints?.map((point: string, index: number) => `${index + 1}. ${point}`).join("\n") || "No key points"}

✅ *Decisions Made:*
${meetingData.summary?.decisions?.map((decision: string, index: number) => `${index + 1}. ${decision}`).join("\n") || "No decisions recorded"}

📋 *Action Items (${meetingData.actionItems?.length || 0}):*
${
  meetingData.actionItems
    ?.map(
      (item: any, index: number) =>
        `${index + 1}. ${item.task}${item.assignee ? ` - @${item.assignee}` : ""}${item.dueDate ? ` (Due: ${item.dueDate})` : ""} [${item.priority?.toUpperCase()}]`,
    )
    .join("\n") || "No action items"
}

🎭 *Meeting Sentiment:* ${meetingData.sentiment || "neutral"}
🏷️ *Topics:* ${meetingData.topics?.join(", ") || "No topics tagged"}
  `.trim()
}

function formatActionItems(meetingData: any) {
  return `
📋 *Action Items from: ${meetingData.title}*
📅 Meeting Date: ${meetingData.date}

${
  meetingData.actionItems
    ?.map(
      (item: any, index: number) => `
${index + 1}. *${item.task}*
   ${item.assignee ? `👤 Assignee: @${item.assignee}` : "👤 Assignee: Unassigned"}
   ${item.dueDate ? `📅 Due Date: ${item.dueDate}` : "📅 Due Date: Not set"}
   🚨 Priority: ${item.priority?.toUpperCase() || "MEDIUM"}
`,
    )
    .join("\n") || "No action items to report"
}

_Posted automatically by Meeting Summarizer AI_ 🤖
  `.trim()
}
