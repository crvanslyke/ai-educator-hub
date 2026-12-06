import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const ROLES = [
  "Faculty",
  "Adjunct/Lecturer",
  "Instructional Designer",
  "Administrator",
  "Graduate Student / Teaching Assistant",
  "Other",
];

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    institution: "",
    academic_role: "",
    profile_url: "",
    grad_student_justification: "",
  });

  const isGradStudent = form.academic_role === "Graduate Student / Teaching Assistant";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.full_name || !form.institution || !form.academic_role || !form.profile_url) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (isGradStudent && !form.grad_student_justification.trim()) {
      toast.error("Please describe your teaching responsibilities.");
      return;
    }

    setLoading(true);

    // Upsert profile (handles returning users gracefully)
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        full_name: form.full_name.trim(),
        email: user.email!,
        institution: form.institution.trim(),
        academic_role: form.academic_role,
        profile_url: form.profile_url.trim() || null,
        grad_student_justification: isGradStudent ? form.grad_student_justification.trim() : null,
      },
      { onConflict: "user_id" }
    );

    if (profileError) {
      toast.error("Failed to save profile. Please try again.");
      setLoading(false);
      return;
    }

    // Only insert pending role if no role exists yet
    const { data: existingRole } = await supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existingRole) {
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: user.id,
        role: "pending_approval" as any,
      });

      if (roleError) {
        toast.error("Failed to set role. Please contact craig@AIGoesToCollege.com");
        setLoading(false);
        return;
      }
    }

    toast.success("Profile created! Your account is now under review.");
    // Force a page reload to re-check auth state
    window.location.href = `${import.meta.env.BASE_URL}pending`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar user={user} role={null} />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>
              Tell us about yourself so our team can verify your educator status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Institutional Email</Label>
                <Input value={user?.email ?? ""} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="institution">Institution Name *</Label>
                <Input
                  id="institution"
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Primary Academic Role *</Label>
                <Select
                  value={form.academic_role}
                  onValueChange={(val) => setForm({ ...form, academic_role: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isGradStudent && (
                <div className="space-y-2">
                  <Label htmlFor="justification">
                    Describe your teaching responsibilities *
                  </Label>
                  <Textarea
                    id="justification"
                    placeholder="Briefly describe your teaching responsibilities or how you plan to use this repository."
                    value={form.grad_student_justification}
                    onChange={(e) => setForm({ ...form, grad_student_justification: e.target.value })}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="profile_url">Institutional Profile Page URL *</Label>
                <Input
                  id="profile_url"
                  type="url"
                  placeholder="https://your-university.edu/faculty/your-name"
                  value={form.profile_url}
                  onChange={(e) => setForm({ ...form, profile_url: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Use your university faculty, staff, directory, or department page so moderators can verify your educator status.
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Submit for Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default Onboarding;
