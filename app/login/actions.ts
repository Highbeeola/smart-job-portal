"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
  const supabase = await createClient();
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };
  // 🟢 STEP 1: Get the role from the form they are submitting
  const role = formData.get("role") as string;

  const {
    data: { user },
    error,
  } = await supabase.auth.signInWithPassword(data);

  if (error || !user) {
    return redirect(`/login?role=${role}&message=Could not authenticate user`);
  }

  // 🟢 STEP 2: Check if a profile exists for this user
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // 🟢 STEP 3: "SELF-HEALING" LOGIC
  // If no profile exists, create one for this legacy user based on the form they used.
  if (!profile) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: user.id,
      email: user.email,
      role: role,
    });
    if (profileError) {
      return redirect(`/login?role=${role}&message=Could not create profile.`);
    }
  }

  revalidatePath("/", "layout");

  // 🟢 STEP 4: Redirect based on the role from the form they submitted
  if (role === "employer") {
    redirect("/employer/dashboard");
  } else {
    redirect("/dashboard");
  }
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };
  const role = formData.get("role") as string;

  if (!role) {
    return redirect("/login?message=Role not selected.");
  }

  const {
    data: { user },
    error: signUpError,
  } = await supabase.auth.signUp(data);

  if (signUpError || !user) {
    return redirect(
      `/login?role=${role}&message=Could not create user: ${signUpError?.message}`,
    );
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: user.id,
    email: user.email,
    role: role,
  });

  if (profileError) {
    return redirect(
      `/login?role=${role}&message=Could not create profile: ${profileError?.message}`,
    );
  }

  revalidatePath("/", "layout");

  if (role === "employer") {
    redirect("/employer/dashboard");
  } else {
    redirect("/dashboard");
  }
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
