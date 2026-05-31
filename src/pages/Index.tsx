import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Search, Send } from "lucide-react";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar for landing */}
      <nav className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-semibold text-primary">
            <BookOpen className="h-6 w-6" />
            <span>AI Learning Activity Repository</span>
          </div>
          <Link to="/auth?mode=request">
            <Button>Request Access / Log In</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center bg-primary text-primary-foreground py-24 px-4">
        <div className="container mx-auto max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            AI Learning Activity Repository
          </h1>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            A curated, peer-reviewed repository of learning activities and assessments that utilize Generative AI — by educators, for educators.
          </p>
          <Link to="/auth?mode=request">
            <Button size="lg" variant="secondary" className="mt-4 text-base font-semibold">
              Request Access
            </Button>
          </Link>
        </div>
      </section>

      {/* What / Who / How */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl grid md:grid-cols-3 gap-10">
          <div className="text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Search className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-lg font-semibold">What Is It?</h2>
            <p className="text-sm text-muted-foreground">
              A searchable database of vetted, classroom-ready activities that integrate generative AI tools like ChatGPT, Claude, Gemini, and more.
            </p>
          </div>
          <div className="text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-lg font-semibold">Who Is It For?</h2>
            <p className="text-sm text-muted-foreground">
              Verified higher-education professionals — faculty, instructional designers, adjuncts, administrators, and graduate TAs with teaching responsibilities.
            </p>
          </div>
          <div className="text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Send className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-lg font-semibold">How Does It Work?</h2>
            <p className="text-sm text-muted-foreground">
              Request access, get verified by our moderation team, then browse, search, and contribute your own AI-powered learning activities.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
