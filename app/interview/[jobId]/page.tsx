import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import InterviewChat from "@/components/InterviewChat";

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const resolvedParams = await params;
  const jobId = resolvedParams.jobId;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1. Explicitly check if profile exists
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  // 2. If no profile, force create it and catch any errors
  if (!profile) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: user.id,
      email: user.email || "unknown@email.com",
      full_name: user.email?.split("@")[0] || "Candidate", // Default name
      role: "candidate",
    });

    // If Supabase RLS policies block this insert, we must stop and show the error.
    if (profileError) {
      throw new Error(
        `CRITICAL: Profile Creation Failed. Could not start interview. Reason: ${profileError.message}`,
      );
    }
  }

  // 3. Fetch Job Details
  const { data: job } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  if (!job) {
    // If the job ID is invalid, send user back to the dashboard.
    redirect("/dashboard");
  }

  // 4. Fetch User's most recent CV Data
  const { data: cvData } = await supabase
    .from("cv_data")
    .select("extracted_data")
    .eq("candidate_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Safely extract the skills array
  const skills: string[] = Array.isArray(cvData?.extracted_data?.skills)
    ? cvData.extracted_data.skills
    : [];

  // 5. Find or Create the Interview Session
  let { data: session } = await supabase
    .from("interview_sessions")
    .select("*")
    .eq("candidate_id", user.id)
    .eq("job_id", jobId)
    .eq("status", "in_progress")
    .maybeSingle();

  if (!session) {
    const { data: newSession, error: sessionError } = await supabase
      .from("interview_sessions")
      .insert({
        candidate_id: user.id,
        job_id: jobId,
        chat_history: [],
        status: "in_progress",
      })
      .select()
      .single();

    // If this fails, it's likely a foreign key issue with jobs or profiles.
    if (sessionError) {
      throw new Error(
        `Session Creation Error: ${sessionError.message} - Details: ${sessionError.details}`,
      );
    }
    session = newSession;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b border-gray-200 py-4 px-6">
        <h1 className="text-xl font-bold text-gray-900">
          Interviewing for: <span className="text-blue-700">{job.title}</span>
        </h1>
        <p className="text-sm text-gray-500">{job.company}</p>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col">
        <InterviewChat
          sessionId={session.id}
          jobTitle={job.title}
          initialHistory={session.chat_history || []}
          candidateSkills={skills}
        />
      </main>
    </div>
  );
}
