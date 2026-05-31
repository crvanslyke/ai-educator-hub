import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BarChart3, Clock, Filter, Search, Shield, Sparkles, Users } from "lucide-react";

const SUBJECT_AREAS = [
  "All", "Accounting", "Art / Design", "Business-General", "Computer Science",
  "Criminal Justice", "Economics", "Education", "Engineering", "Finance",
  "Health Sciences", "Humanities", "Information Systems", "Languages",
  "Management", "Marketing", "Mathematics", "Nursing", "Operations / Supply Chain",
  "Political Science", "Psychology", "Sciences", "Social Sciences", "Sociology",
  "Writing / Communication", "Other",
];

const INTEGRATION_FILTERS = ["All Activities", "AI-Enabled", "AI-Resistant"];
const INTERACTION_FILTERS = ["Any", "Individual", "Small Group", "Whole Class"];

const tagIncludes = (activity: any, value: string) => {
  return activity.tags?.some((tag: string) => tag.toLowerCase() === value.toLowerCase());
};

const firstMatchingTag = (activity: any, values: string[]) => {
  return values.find((value) => tagIncludes(activity, value));
};

const getIntegration = (activity: any) => {
  return tagIncludes(activity, "AI-Resistant") ? "AI-Resistant" : "AI-Enabled";
};

const getCardTone = (activity: any) => {
  return getIntegration(activity) === "AI-Resistant"
    ? "border-t-orange-400"
    : "border-t-emerald-400";
};

const Browse = () => {
  const { user, role } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [integrationFilter, setIntegrationFilter] = useState("All Activities");
  const [interactionFilter, setInteractionFilter] = useState("Any");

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

  const resetFilters = () => {
    setSearch("");
    setSubjectFilter("All");
    setIntegrationFilter("All Activities");
    setInteractionFilter("Any");
  };

  const filtered = activities.filter((activity) => {
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      activity.title?.toLowerCase().includes(q) ||
      activity.brief_description?.toLowerCase().includes(q) ||
      activity.authors_affiliation?.toLowerCase().includes(q) ||
      activity.subject_area?.toLowerCase().includes(q) ||
      activity.ai_tools?.some((tool: string) => tool.toLowerCase().includes(q)) ||
      activity.tags?.some((tag: string) => tag.toLowerCase().includes(q));

    const matchesSubject = subjectFilter === "All" || activity.subject_area === subjectFilter;
    const matchesIntegration = integrationFilter === "All Activities" || getIntegration(activity) === integrationFilter;
    const matchesInteraction = interactionFilter === "Any" || tagIncludes(activity, interactionFilter);

    return matchesSearch && matchesSubject && matchesIntegration && matchesInteraction;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={user} role={role} />

      <main className="container mx-auto px-4 py-8 flex-1">
        <section className="rounded-lg border bg-background p-6 md:p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-normal">Browse Repository</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Filter by discipline, interaction type, or AI mode to find an activity that fits your course.
          </p>
          <div className="relative mt-6 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by topic, keyword, author, or tool..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 pl-10"
            />
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold">
                <Filter className="h-4 w-4" />
                <span>Filters</span>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                Reset
              </Button>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">AI Integration</p>
              <div className="space-y-2">
                {INTEGRATION_FILTERS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setIntegrationFilter(option)}
                    className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      integrationFilter === option
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {option === "AI-Resistant" ? <Shield className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Subject</p>
              <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECT_AREAS.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject === "All" ? "All Subjects" : subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Interaction</p>
              <div className="space-y-2">
                {INTERACTION_FILTERS.map((option) => (
                  <label key={option} className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="radio"
                      name="interaction"
                      value={option}
                      checked={interactionFilter === option}
                      onChange={() => setInteractionFilter(option)}
                      className="h-4 w-4 accent-primary"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          <section>
            <h2 className="mb-5 text-xl font-bold">
              {loading ? "Loading Activities" : `${filtered.length} Results Found`}
            </h2>

            {loading ? (
              <p className="text-muted-foreground">Loading activities...</p>
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground">No activities found. Try adjusting your filters.</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((activity) => {
                  const integration = getIntegration(activity);
                  const interaction = firstMatchingTag(activity, ["Individual", "Small Group", "Whole Class"]);
                  const timing = firstMatchingTag(activity, ["15 mins per student", "45 mins", "60 mins", "1 Week", "Semester Project"]);
                  const challenge = firstMatchingTag(activity, ["Easy", "Moderate", "Hard"]) ?? activity.difficulty;

                  return (
                    <Link
                      key={activity.id}
                      to={`/activity/${activity.id}`}
                      className={`group flex min-h-[320px] flex-col overflow-hidden rounded-lg border-t-4 bg-background shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${getCardTone(activity)}`}
                    >
                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <Badge
                            variant="outline"
                            className={integration === "AI-Resistant"
                              ? "border-orange-200 bg-orange-50 text-orange-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"}
                          >
                            {integration === "AI-Resistant" ? <Shield className="mr-1 h-3 w-3" /> : <Sparkles className="mr-1 h-3 w-3" />}
                            {integration}
                          </Badge>
                          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                            {activity.subject_area}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold leading-snug text-foreground">
                          {activity.title}
                        </h3>
                        <p className="mt-3 line-clamp-4 text-sm leading-6 text-muted-foreground">
                          {activity.brief_description}
                        </p>

                        <div className="mt-auto border-t pt-4">
                          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                            {interaction && (
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                {interaction}
                              </span>
                            )}
                            {timing && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {timing}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <BarChart3 className="h-3.5 w-3.5" />
                              {challenge}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t bg-muted/40 px-5 py-3 text-sm">
                        <span className="truncate text-muted-foreground">By {activity.authors_affiliation}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary">
                          View Guide
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Browse;
