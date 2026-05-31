import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { toast } from "sonner";

const SUBJECT_AREAS = [
  "Accounting", "Art / Design", "Business-General", "Computer Science",
  "Criminal Justice", "Economics", "Education", "Engineering", "Finance",
  "Health Sciences", "Humanities", "Information Systems", "Languages",
  "Management", "Marketing", "Mathematics", "Nursing", "Operations / Supply Chain",
  "Political Science", "Psychology", "Sciences", "Social Sciences", "Sociology",
  "Writing / Communication", "Other",
];

const GRADE_LEVELS = [
  "Undergraduate - Introductory", "Undergraduate - Intermediate",
  "Undergraduate - Advanced", "Graduate", "Professional/Continuing Education",
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const AI_TOOLS_OPTIONS = [
  "ChatGPT", "Claude", "Gemini", "Copilot", "Midjourney",
  "DALL-E", "Stable Diffusion", "Perplexity", "Other",
];

const CATEGORIES_OPTIONS = ["Instructional Activity", "Assessment"];

const Submit = () => {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    title: "",
    authors_affiliation: "",
    subject_area: "",
    course_name_level: "",
    grade_level: "",
    difficulty: "",
    category: [] as string[],
    brief_description: "",
    learning_objectives: "",
    ai_tools: [] as string[],
    detailed_instructions: "",
    materials_needed: "",
    assessment_methods: "",
  });

  const toggleArrayField = (field: "category" | "ai_tools", value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((v) => v !== value)
        : [...prev[field], value],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (form.category.length === 0) {
      toast.error("Please select at least one category.");
      return;
    }
    if (form.ai_tools.length === 0) {
      toast.error("Please select at least one AI tool.");
      return;
    }

    setLoading(true);

    // Upload files
    const fileUrls: string[] = [];
    for (const file of files) {
      const path = `${user.id}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("activity-files").upload(path, file);
      if (!error) {
        const { data: urlData } = supabase.storage.from("activity-files").getPublicUrl(path);
        fileUrls.push(urlData.publicUrl);
      }
    }

    const { error } = await supabase.from("activities").insert({
      ...form,
      submitter_id: user.id,
      file_urls: fileUrls,
      status: "pending" as any,
    });

    if (error) {
      toast.error("Failed to submit activity. Please try again.");
    } else {
      toast.success("Activity submitted! It will appear after moderator review.");
      navigate("/browse");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} role={role} />

      <div className="container mx-auto px-4 py-8 flex-1 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Submit a New Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label>Activity Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>Author(s) & Affiliation *</Label>
                <Input value={form.authors_affiliation} onChange={(e) => setForm({ ...form, authors_affiliation: e.target.value })} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subject Area *</Label>
                  <Select value={form.subject_area} onValueChange={(v) => setForm({ ...form, subject_area: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {SUBJECT_AREAS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Course Name/Level (optional)</Label>
                  <Input value={form.course_name_level} onChange={(e) => setForm({ ...form, course_name_level: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Grade Level *</Label>
                  <Select value={form.grade_level} onValueChange={(v) => setForm({ ...form, grade_level: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {GRADE_LEVELS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Difficulty *</Label>
                  <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {DIFFICULTIES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Category *</Label>
                <div className="flex gap-4">
                  {CATEGORIES_OPTIONS.map((c) => (
                    <label key={c} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={form.category.includes(c)}
                        onCheckedChange={() => toggleArrayField("category", c)}
                      />
                      {c}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Brief Description (1-2 sentences) *</Label>
                <Textarea value={form.brief_description} onChange={(e) => setForm({ ...form, brief_description: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>Learning Objectives *</Label>
                <Textarea value={form.learning_objectives} onChange={(e) => setForm({ ...form, learning_objectives: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>AI Tool(s) Used *</Label>
                <div className="flex flex-wrap gap-2">
                  {AI_TOOLS_OPTIONS.map((t) => (
                    <Badge
                      key={t}
                      variant={form.ai_tools.includes(t) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleArrayField("ai_tools", t)}
                    >
                      {t}
                      {form.ai_tools.includes(t) && <X className="h-3 w-3 ml-1" />}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Detailed Instructions *</Label>
                <Textarea className="min-h-[120px]" value={form.detailed_instructions} onChange={(e) => setForm({ ...form, detailed_instructions: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>Materials Needed *</Label>
                <Textarea value={form.materials_needed} onChange={(e) => setForm({ ...form, materials_needed: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>Assessment Methods *</Label>
                <Textarea value={form.assessment_methods} onChange={(e) => setForm({ ...form, assessment_methods: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>File Uploads (PDF, DOCX, Images — optional)</Label>
                <Input
                  type="file"
                  multiple
                  accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.gif"
                  onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Submit Activity for Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Submit;
