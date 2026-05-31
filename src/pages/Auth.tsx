import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { toast } from "sonner";
import Footer from "@/components/Footer";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"sign-in" | "create-account">("sign-in");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [institutionalUrl, setInstitutionalUrl] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("mode") === "request") {
      setMode("create-account");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    if (mode === "create-account") {
      if (!fullName.trim() || !institutionalUrl.trim() || !passwordConfirmation) {
        toast.error("Please fill in all required fields.");
        return;
      }
      if (password !== passwordConfirmation) {
        toast.error("Password and confirmation must match.");
        return;
      }
    }

    setLoading(true);
    const normalizedEmail = email.trim().toLowerCase();
    let institution = "";

    if (mode === "create-account") {
      try {
        institution = new URL(institutionalUrl.trim()).hostname.replace(/^www\./, "");
      } catch {
        toast.error("Please enter a valid institutional website URL.");
        setLoading(false);
        return;
      }
    }

    const { data, error } = mode === "sign-in"
      ? await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })
      : await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            institutional_url: institutionalUrl.trim(),
          },
        },
      });

    if (error) {
      toast.error(error.message || "Something went wrong. Please try again or contact craig@AIGoesToCollege.com");
    } else if (mode === "create-account") {
      const userId = data.user?.id;
      if (!userId) {
        toast.error("Account created, but setup could not finish. Please sign in and contact support if this continues.");
        setLoading(false);
        return;
      }
      if (!data.session) {
        toast.error("Account created, but Supabase email confirmation is still enabled. Turn it off so access requests can be submitted without email.");
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          user_id: userId,
          full_name: fullName.trim(),
          email: normalizedEmail,
          institution,
          academic_role: "Educator",
          profile_url: institutionalUrl.trim(),
          grad_student_justification: null,
        },
        { onConflict: "user_id" },
      );

      if (profileError) {
        toast.error("Account created, but we could not save your access request. Please contact support.");
        setLoading(false);
        return;
      }

      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (!existingRole) {
        const { error: roleError } = await supabase.from("user_roles").insert({
          user_id: userId,
          role: "pending_approval",
        });

        if (roleError) {
          toast.error("Account created, but we could not submit it for review. Please contact support.");
          setLoading(false);
          return;
        }
      }

      toast.success("Access request submitted. Your account is now under review.");
      window.location.href = "/pending";
    } else {
      toast.success("Signed in.");
      window.location.href = "/";
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <nav className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center px-4">
          <a href="/" className="flex items-center gap-2 font-semibold text-primary">
            <BookOpen className="h-6 w-6" />
            <span>AI Learning Activity Repository</span>
          </a>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to the AI Learning Activity Repository</CardTitle>
            <CardDescription>
              {mode === "sign-in"
                ? "Sign in with your email and password."
                : "Request access with only the information needed for educator verification."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "create-account" && (
                <div className="space-y-2">
                  <Label htmlFor="full_name">Name</Label>
                  <Input
                    id="full_name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              {mode === "create-account" && (
                <div className="space-y-2">
                  <Label htmlFor="institutional_url">Institutional Website</Label>
                  <Input
                    id="institutional_url"
                    type="url"
                    placeholder="https://your-university.edu/faculty/your-name"
                    value={institutionalUrl}
                    onChange={(e) => setInstitutionalUrl(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
              {mode === "create-account" && (
                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">Confirm Password</Label>
                  <Input
                    id="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : mode === "sign-in"
                    ? "Sign In"
                    : "Request Access"}
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                {mode === "sign-in" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => setMode("create-account")}
                    >
                      Request access
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => setMode("sign-in")}
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
              <p className="text-xs text-center text-muted-foreground">
                New access requests are reviewed before users can browse or submit activities.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Auth;
