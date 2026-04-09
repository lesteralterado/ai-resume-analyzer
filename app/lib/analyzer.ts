import Anthropic from "@anthropic-ai/sdk"

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface ResumeAnalysis {
  atsScore: number
  skillsAssessment: {
    detected: string[]
    missing: string[]
  }
  strengths: string[]
  improvements: string[]
  summary: string
}

const ANALYSIS_PROMPT = `You are an expert resume analyst. Analyze the following resume text and provide a comprehensive assessment in JSON format.

Resume Text:
---
{resumeText}
---

Please analyze this resume and return a JSON object with the following structure:
{
  "atsScore": number (0-100, estimated ATS compatibility score),
  "skillsAssessment": {
    "detected": string[] (skills found in the resume),
    "missing": string[] (important skills that are missing based on common job requirements)
  },
  "strengths": string[] (3-5 key strengths of the resume),
  "improvements": string[] (3-5 specific improvement suggestions),
  "summary": string (a brief 2-3 sentence summary of the overall resume quality)
}

Return ONLY valid JSON, no other text.`

export async function analyzeResume(resumeText: string): Promise<ResumeAnalysis> {
  const prompt = ANALYSIS_PROMPT.replace("{resumeText}", resumeText)

  const response = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 2000,
    temperature: 0.3,
    system: "You are an expert resume analyst and career counselor. Provide honest, constructive feedback.",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  })

  // Extract JSON from the response
  const content = response.content[0]
  if (!content || content.type !== "text") {
    throw new Error("Invalid response from AI")
  }

  const jsonText = content.text.trim()
  
  // Parse the JSON response
  try {
    // Try to extract JSON if it's wrapped in markdown code blocks
    const jsonMatch = jsonText.match(/```json\n([\s\S]*?)\n```/) || 
                      jsonText.match(/```\n([\s\S]*?)\n```/) ||
                      jsonText.match(/\{[\s\S]*\}/)
    
    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0]
      return JSON.parse(jsonStr) as ResumeAnalysis
    }
    
    return JSON.parse(jsonText) as ResumeAnalysis
  } catch (parseError) {
    console.error("Failed to parse AI response:", jsonText)
    throw new Error("Failed to parse AI analysis response")
  }
}
