import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Check, X, Eye } from "lucide-react";

const Admin = () => {
  const { user, role } = useAuth();
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [pendingActivities, setPendingActivities] = useState<any[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [editTags, setEditTags] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);

  const fetchPendingUsers = async () => {
    // Get all pending_approval role entries
    const { data: roles } = await supabase
      .from("user_roles")
      .select("*")
      .eq("role", "pending_approval" as any);

    if (!roles?.length) {
      setPendingUsers([]);
      setLoadingUsers(false);
      return;
    }

    // Fetch profiles for these users
    const userIds = roles.map((r) => r.user_id);
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .in("user_id", userIds);

    const merged = roles.map((r) => ({
      ...r,
      profile: profiles?.find((p) => p.user_id === r.user_id),
    }));

    setPendingUsers(merged);
    setLoadingUsers(false);
  };

  const fetchPendingActivities = async () => {
    const { data } = await supabase
      .from("activities")
      .select("*")
      .eq("status", "pending" as any)
      .order("created_at", { ascending: false });
    setPendingActivities(data ?? []);
    setLoadingActivities(false);
  };

  useEffect(() => {
    fetchPendingUsers();
    fetchPendingActivities();
  }, []);

  const approveUser = async (userId: string) => {
    // Update role from pending_approval to verified_educator
    const { error: deleteError } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "pending_approval" as any);

    const { error: insertError } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role: "verified_educator" as any });

    if (deleteError || insertError) {
      toast.error("Failed to approve user.");
    } else {
      toast.success("User approved!");
      fetchPendingUsers();
    }
  };

  const denyUser = async (userId: string) => {
    const { error: deleteError } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "pending_approval" as any);

    const { error: insertError } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role: "rejected" as any });

    if (deleteError || insertError) {
      toast.error("Failed to deny user.");
    } else {
      toast.success("User denied.");
      fetchPendingUsers();
    }
  };

  const publishActivity = async (activityId: string) => {
    const tags = editTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const { error } = await supabase
      .from("activities")
      .update({ status: "published" as any, tags })
      .eq("id", activityId);

    if (error) {
      toast.error("Failed to publish activity.");
    } else {
      toast.success("Activity published!");
      setSelectedActivity(null);
      fetchPendingActivities();
    }
  };

  const rejectActivity = async (activityId: string) => {
    const { error } = await supabase
      .from("activities")
      .update({ status: "rejected" as any })
      .eq("id", activityId);

    if (error) {
      toast.error("Failed to reject activity.");
    } else {
      toast.success("Activity rejected.");
      setSelectedActivity(null);
      fetchPendingActivities();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} role={role} />

      <div className="container mx-auto px-4 py-8 flex-1">
        <h1 className="text-3xl font-bold mb-6">Moderator Dashboard</h1>

        <Tabs defaultValue="users">
          <TabsList>
            <TabsTrigger value="users">
              User Queue ({pendingUsers.length})
            </TabsTrigger>
            <TabsTrigger value="activities">
              Activity Queue ({pendingActivities.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-6">
            {loadingUsers ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : pendingUsers.length === 0 ? (
              <p className="text-muted-foreground">No pending users.</p>
            ) : (
              <div className="space-y-3">
                {pendingUsers.map((u) => (
                  <Card key={u.id}>
                    <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
                      <div className="space-y-1">
                        <p className="font-semibold">{u.profile?.full_name ?? "—"}</p>
                        <p className="text-sm text-muted-foreground">{u.profile?.email}</p>
                        <p className="text-sm">{u.profile?.institution}</p>
                        <Badge variant="outline">{u.profile?.academic_role}</Badge>
                        {u.profile?.academic_role === "Graduate Student / Teaching Assistant" && u.profile?.grad_student_justification && (
                          <p className="text-sm text-muted-foreground mt-2 bg-muted p-2 rounded">
                            <strong>Justification:</strong> {u.profile.grad_student_justification}
                          </p>
                        )}
                        {u.profile?.profile_url && (
                          <a href={u.profile.profile_url} target="_blank" rel="noopener" className="text-xs text-primary hover:underline">
                            Institutional Profile Page
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button size="sm" onClick={() => approveUser(u.user_id)}>
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => denyUser(u.user_id)}>
                          <X className="h-4 w-4 mr-1" /> Deny
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activities" className="mt-6">
            {loadingActivities ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : pendingActivities.length === 0 ? (
              <p className="text-muted-foreground">No pending activities.</p>
            ) : (
              <div className="space-y-3">
                {pendingActivities.map((a) => (
                  <Card key={a.id}>
                    <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
                      <div>
                        <p className="font-semibold">{a.title}</p>
                        <p className="text-sm text-muted-foreground">{a.authors_affiliation}</p>
                        <div className="flex gap-1 mt-1">
                          <Badge variant="outline">{a.subject_area}</Badge>
                          <Badge variant="secondary">{a.difficulty}</Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedActivity(a);
                          setEditTags(a.tags?.join(", ") ?? "");
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" /> Review
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Activity Review Dialog */}
      <Dialog open={!!selectedActivity} onOpenChange={() => setSelectedActivity(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedActivity?.title}</DialogTitle>
          </DialogHeader>
          {selectedActivity && (
            <div className="space-y-4 text-sm">
              <p><strong>Author:</strong> {selectedActivity.authors_affiliation}</p>
              <p><strong>Subject:</strong> {selectedActivity.subject_area}</p>
              <p><strong>Grade Level:</strong> {selectedActivity.grade_level}</p>
              <p><strong>Difficulty:</strong> {selectedActivity.difficulty}</p>
              <p><strong>Category:</strong> {selectedActivity.category?.join(", ")}</p>
              <p><strong>AI Tools:</strong> {selectedActivity.ai_tools?.join(", ")}</p>
              <p><strong>Description:</strong> {selectedActivity.brief_description}</p>
              <p><strong>Learning Objectives:</strong></p>
              <p className="whitespace-pre-wrap text-muted-foreground">{selectedActivity.learning_objectives}</p>
              <p><strong>Instructions:</strong></p>
              <p className="whitespace-pre-wrap text-muted-foreground">{selectedActivity.detailed_instructions}</p>
              <p><strong>Materials:</strong></p>
              <p className="whitespace-pre-wrap text-muted-foreground">{selectedActivity.materials_needed}</p>
              <p><strong>Assessment:</strong></p>
              <p className="whitespace-pre-wrap text-muted-foreground">{selectedActivity.assessment_methods}</p>

              <div className="space-y-2">
                <Label>Tags (comma-separated)</Label>
                <Input value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="ai, pedagogy, writing" />
              </div>

              <div className="flex gap-2 pt-2">
                <Button onClick={() => publishActivity(selectedActivity.id)}>
                  <Check className="h-4 w-4 mr-1" /> Publish
                </Button>
                <Button variant="destructive" onClick={() => rejectActivity(selectedActivity.id)}>
                  <X className="h-4 w-4 mr-1" /> Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Admin;
