import { BookOpen, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";

const Pending = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar user={user} role="pending_approval" />
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-lg text-center">
          <CardContent className="pt-8 pb-8 space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
              <Clock className="h-8 w-8 text-accent" />
            </div>
            <h1 className="text-2xl font-bold">Welcome to the AI Learning Activity Repository</h1>
            <p className="text-muted-foreground leading-relaxed">
              Your account is currently under review by our moderation team to verify
              your educator status. Once approved, sign in with the email address
              you used for your request — we'll email you a sign-in link, no password needed.
            </p>
            <p className="text-sm text-muted-foreground">
              If you have questions or need expedited access, please contact{" "}
              <a href="mailto:craig@AIGoesToCollege.com" className="text-primary hover:underline font-medium">
                craig@AIGoesToCollege.com
              </a>.
            </p>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default Pending;
