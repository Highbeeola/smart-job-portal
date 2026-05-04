import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

// The params object is now a Promise that needs to be awaited
export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  // 🟢 THE FIX: Await the params promise to get the actual values
  const resolvedParams = await params;
  const jobId = resolvedParams.jobId;

  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", jobId) // Use the resolved jobId
    .single();

  if (error || !job) {
    // This redirect was happening because the query failed with an "undefined" id
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Job Details</h1>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            &larr; Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg border p-8">
            <div className="border-b pb-6 mb-6">
              <h2 className="text-3xl font-bold text-gray-900">{job.title}</h2>
              <p className="mt-2 text-lg text-gray-600">
                {job.company} &bull; {job.location}
              </p>
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                  {job.job_type}
                </span>
                {job.salary_range && <span>💰 {job.salary_range}</span>}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Full Job Description
              </h3>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {job.description}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(job.required_skills) &&
                  job.required_skills.map((skill: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 border border-gray-200 text-sm font-medium rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>
        // Inside the main div on the job details page
        <div className="mt-8">
          <a
            href={`mailto:${job.employer_email}?subject=Application for ${job.title}`}
            className="w-full block text-center bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700"
          >
            Apply Now
          </a>
        </div>
      </main>
    </div>
  );
}
