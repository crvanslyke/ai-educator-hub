import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, MailCheck } from "lucide-react";
import { toast } from "sonner";
import Footer from "@/components/Footer";

const Auth = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      toast.error("Something went wrong. Please try again or contact craig@AIGoesToCollege.com");
    } else {
      setSent(true);
      toast.success("Check your email for your sign-in link.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <nav className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center px-4">
          <a href="/" className="flex items-center gap-2 font-semibold text-primary">
            <BookOpen className="h-6 w-6" />
            <span>AI Goes to College</span>
          </a>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to the Learning Lab</CardTitle>
            <CardDescription>
              {sent
                ? "We've sent a sign-in link to your email."
                : "Enter your email to receive a sign-in link."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!sent ? (
              <form onSubmit={handleSendLink} className="space-y-4">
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
                  {loading ? "Sending..." : "Email Me a Sign-In Link"}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  New here? We'll create your account automatically, then route you to the educator profile form.
                </p>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <div className="flex justify-center">
                  <MailCheck className="h-12 w-12 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">
                  We sent a sign-in link to <strong className="text-foreground">{email}</strong>. Click the link in your email to sign in.
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setSent(false);
                    setEmail("");
                  }}
                >
                  Use a different email / request a new link
                </Button>
                <p className="text-xs text-muted-foreground">
                  Didn't get it? Check your spam folder. Need help?{" "}
                  <a href="mailto:craig@AIGoesToCollege.com" className="text-primary hover:underline">
                    Contact support
                  </a>
                  .
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Auth;
