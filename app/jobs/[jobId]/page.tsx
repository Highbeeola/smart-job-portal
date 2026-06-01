import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const resolvedParams = await params;
  const jobId = resolvedParams.jobId;

  const supabase = await createClient();

  // The query is now simpler, as the email is directly on the job object
  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  if (error || !job) {
    redirect("/dashboard");
  }

  // Get the email directly from the job row
  const employerEmail = job.employer_email;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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

      <main className="py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg border p-8 space-y-8">
            {/* Job Title Section */}
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">
                {job.title}
              </h2>
              <p className="mt-2 text-lg text-gray-600">
                {job.company} &bull; {job.location}
              </p>
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                  {job.job_type}
                </span>
                {job.salary_range && (
                  <span className="flex items-center gap-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01"
                      />
                    </svg>
                    {job.salary_range}
                  </span>
                )}
              </div>
            </div>

            {/* Apply Now Button */}
            {employerEmail && (
              <div className="border-t pt-8">
                <a
                  href={`mailto:${employerEmail}?subject=Application for the ${job.title} position`}
                  className="w-full block text-center bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Apply Now
                </a>
                <p className="text-xs text-center text-gray-500 mt-2">
                  This will open your default email client to apply.
                </p>
              </div>
            )}

            {/* Job Description */}
            <div className="border-t pt-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Full Job Description
              </h3>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {job.description}
              </div>
            </div>

            {/* Required Skills */}
            <div className="border-t pt-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-3">
                {Array.isArray(job.required_skills) &&
                  job.required_skills.map((skill: string, index: number) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-gray-100 text-gray-800 border border-gray-200 text-sm font-medium rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
