import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <h2 className="text-lg font-semibold">{title}</h2>
    <div className="text-sm text-muted-foreground whitespace-pre-wrap">{children}</div>
  </div>
);

const ActivityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user, role } = useAuth();
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      supabase
        .from("activities")
        .select("*")
        .eq("id", id)
        .maybeSingle()
        .then(({ data }) => {
          setActivity(data);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!activity) return <div className="min-h-screen flex items-center justify-center">Activity not found.</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} role={role} />

      <div className="container mx-auto px-4 py-8 flex-1 max-w-3xl">
        <Link to="/browse" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Browse
        </Link>

        <h1 className="text-3xl font-bold mb-2">{activity.title}</h1>
        <p className="text-muted-foreground mb-4">{activity.authors_affiliation}</p>

        <div className="flex flex-wrap gap-2 mb-8">
          <Badge variant="outline">{activity.subject_area}</Badge>
          <Badge variant="secondary">{activity.difficulty}</Badge>
          <Badge variant="outline">{activity.grade_level}</Badge>
          {activity.category?.map((c: string) => (
            <Badge key={c}>{c}</Badge>
          ))}
          {activity.ai_tools?.map((t: string) => (
            <Badge key={t} className="bg-accent text-accent-foreground">{t}</Badge>
          ))}
          {activity.tags?.map((t: string) => (
            <Badge key={t} variant="outline" className="text-xs">#{t}</Badge>
          ))}
        </div>

        <div className="space-y-8">
          <Section title="Brief Description">{activity.brief_description}</Section>
          {activity.course_name_level && <Section title="Course / Level">{activity.course_name_level}</Section>}
          <Section title="Learning Objectives">{activity.learning_objectives}</Section>
          <Section title="Detailed Instructions">{activity.detailed_instructions}</Section>
          <Section title="Materials Needed">{activity.materials_needed}</Section>
          <Section title="Assessment Methods">{activity.assessment_methods}</Section>

          {activity.file_urls?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">Attached Files</h2>
              <div className="space-y-1">
                {activity.file_urls.map((url: string, i: number) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <Download className="h-4 w-4" />
                    File {i + 1}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ActivityDetail;
