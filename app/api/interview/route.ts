import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/utils/supabase/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// 🛠️ FIX: This function now correctly extracts the string from the match array
function extractAndParseJson(text: string) {
  const jsonRegex = /```json\s*([\s\S]*?)\s*```|({[\s\S]*})/;
  const match = text.match(jsonRegex);

  if (!match) return null;

  // The actual JSON string is in either the first or second capture group
  const jsonString = match[1] || match[2];

  if (!jsonString) return null;

  try {
    return JSON.parse(jsonString);
  } catch (e) {
    return null; // Invalid JSON
  }
}

export async function POST(request: Request) {
  try {
    const { sessionId, message, jobTitle, skills } = await request.json();
    const supabase = await createClient();

    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .select("chat_history")
      .eq("id", sessionId)
      .single();

    if (sessionError || !session) throw new Error("Session not found");

    const history = session.chat_history || [];
    history.push({ role: "user", content: message });

    const aiMessageCount = history.filter(
      (msg: any) => msg.role === "model",
    ).length;

    // 🛠️ FIX 2: Making the AI's persona friendlier and questions easier
    const systemInstruction = `
      You are a friendly AI Interview Coach. Your goal is to help the candidate practice for their interview for the role of ${jobTitle}.
      The candidate has these skills on their CV: ${skills.join(", ")}.

      RULES:
      1. Your tone should be encouraging and supportive, not intimidating.
      2. Ask EXACTLY 3 technical questions based on the candidate's skills and job title.
      3. The questions should be at an **entry-level or junior developer difficulty**.
      4. Ask ONE question at a time. Wait for the candidate's response.
      5. After the user answers the 3rd question, give them a final score and constructive feedback.
      
      IF you have already asked 3 questions:
      Respond ONLY with a valid JSON object. No markdown, no other text.
      Format EXACTLY like this:
      {
        "is_finished": true,
        "score": 85,
        "feedback": "Your overall feedback. Start with something positive, then explain what they could improve. Use newline characters (\\n) for paragraphs."
      }

      IF you have NOT asked 3 questions yet:
      Respond conversationally with your next question.
    `;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemInstruction,
    });

    const formattedHistory = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({ history: formattedHistory.slice(0, -1) });
    const result = await chat.sendMessage(message);
    const aiText = result.response.text();

    const finalData = extractAndParseJson(aiText);

    if (finalData && finalData.is_finished) {
      history.push({ role: "model", content: "Interview Completed." });
      await supabase
        .from("interview_sessions")
        .update({
          chat_history: history,
          status: "completed",
          score: finalData.score,
          feedback: finalData.feedback,
        })
        .eq("id", sessionId);

      return NextResponse.json(finalData);
    } else {
      history.push({ role: "model", content: aiText });
      await supabase
        .from("interview_sessions")
        .update({
          chat_history: history,
        })
        .eq("id", sessionId);

      return NextResponse.json({ is_finished: false, reply: aiText });
    }
  } catch (error: any) {
    console.error("Interview API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
