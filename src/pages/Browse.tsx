import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

const SUBJECT_AREAS = [
  "All", "Computer Science", "Business", "Engineering", "Humanities", "Sciences",
  "Social Sciences", "Education", "Health Sciences", "Arts", "Law", "Other",
];

const AI_TOOLS = [
  "All", "ChatGPT", "Claude", "Gemini", "Copilot", "Midjourney", "DALL-E", "Other",
];

const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];
const CATEGORIES = ["All", "Instructional Activity", "Assessment"];

const Browse = () => {
  const { user, role } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [toolFilter, setToolFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    const { data } = await supabase
      .from("activities")
      .select("*")
      .eq("status", "published" as any)
      .order("created_at", { ascending: false });
    setActivities(data ?? []);
    setLoading(false);
  };

  const filtered = activities.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      a.title?.toLowerCase().includes(q) ||
      a.brief_description?.toLowerCase().includes(q) ||
      a.authors_affiliation?.toLowerCase().includes(q) ||
      a.ai_tools?.some((t: string) => t.toLowerCase().includes(q)) ||
      a.tags?.some((t: string) => t.toLowerCase().includes(q));

    const matchesSubject = subjectFilter === "All" || a.subject_area === subjectFilter;
    const matchesTool = toolFilter === "All" || a.ai_tools?.includes(toolFilter);
    const matchesDifficulty = difficultyFilter === "All" || a.difficulty === difficultyFilter;
    const matchesCategory = categoryFilter === "All" || a.category?.includes(categoryFilter);

    return matchesSearch && matchesSubject && matchesTool && matchesDifficulty && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} role={role} />

      <div className="container mx-auto px-4 py-8 flex-1">
        <h1 className="text-3xl font-bold mb-6">Browse Activities</h1>

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Subject Area" />
            </SelectTrigger>
            <SelectContent>
              {SUBJECT_AREAS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={toolFilter} onValueChange={setToolFilter}>
            <SelectTrigger className="w-full lg:w-44">
              <SelectValue placeholder="AI Tool" />
            </SelectTrigger>
            <SelectContent>
              {AI_TOOLS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-full lg:w-40">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTIES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        {loading ? (
          <p className="text-muted-foreground">Loading activities...</p>
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground">No activities found. Try adjusting your filters.</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((a) => (
              <Link
                key={a.id}
                to={`/activity/${a.id}`}
                className="block border rounded-lg p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-primary">{a.title}</h3>
                    <p className="text-sm text-muted-foreground">{a.authors_affiliation}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">{a.subject_area}</Badge>
                    <Badge variant="secondary">{a.difficulty}</Badge>
                    {a.ai_tools?.map((t: string) => (
                      <Badge key={t} className="bg-accent text-accent-foreground text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{a.brief_description}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Browse;
