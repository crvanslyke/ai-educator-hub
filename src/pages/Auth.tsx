import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, MailCheck } from "lucide-react";
import { toast } from "sonner";
import Footer from "@/components/Footer";

const SUPPORT_EMAIL = "craig@AIGoesToCollege.com";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"sign-in" | "request">("sign-in");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("mode") === "request") {
      setMode("request");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
      },
    });
    setLoading(false);

    if (error) {
      toast.error(
        `We couldn't send your sign-in link. Please try again or contact ${SUPPORT_EMAIL}.`
      );
      return;
    }

    setSentTo(normalizedEmail);
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <nav className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center px-4">
          <a href={import.meta.env.BASE_URL} className="flex items-center gap-2 font-semibold text-primary">
            <BookOpen className="h-6 w-6" />
            <span>AI Learning Activity Repository</span>
          </a>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md">
          {sentTo ? (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <MailCheck className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Check your email</CardTitle>
                <CardDescription>
                  We sent a sign-in link to <span className="font-medium text-foreground">{sentTo}</span>.
                  Click the link in that email to continue. No password needed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-center text-muted-foreground">
                  The link expires after a short time. If it doesn't work, request a new one below.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setSentTo(null);
                  }}
                >
                  Use a different email
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Trouble signing in? Contact{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary hover:underline">
                    {SUPPORT_EMAIL}
                  </a>
                </p>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Welcome to the AI Learning Activity Repository</CardTitle>
                <CardDescription>
                  {mode === "sign-in"
                    ? "Enter your email and we'll send you a sign-in link. No password needed."
                    : "Request access with your institutional email. We'll email you a link to get started."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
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
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading
                      ? "Sending link..."
                      : mode === "sign-in"
                        ? "Email me a sign-in link"
                        : "Request access"}
                  </Button>
                  <div className="text-center text-sm text-muted-foreground">
                    {mode === "sign-in" ? (
                      <>
                        New here?{" "}
                        <button
                          type="button"
                          className="text-primary hover:underline"
                          onClick={() => setMode("request")}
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
                    New access requests are reviewed by our moderation team before you can browse or
                    submit activities. Questions? Contact{" "}
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary hover:underline">
                      {SUPPORT_EMAIL}
                    </a>
                  </p>
                </form>
              </CardContent>
            </>
          )}
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Auth;
