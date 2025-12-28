import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { BrainCircuit, ShieldCheck, Zap, Bot } from "lucide-react";

export default function AuthPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (user) {
    return <Redirect to="/" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Decorative Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 blur-[120px] rounded-full pointer-events-none" />
      
      {/* Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <nav className="relative z-10 flex items-center justify-between p-6 md:px-12">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-8 w-8 text-primary" />
          <span className="font-display font-bold text-xl tracking-wide">CORTEX.AI</span>
        </div>
        <Button variant="outline" onClick={handleLogin} className="border-primary/50 hover:bg-primary/10 hover:text-primary">
          Login Access
        </Button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-mono mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
            </span>
            SYSTEM OPERATIONAL
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            PURGE THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-secondary text-glow">
              BRAINROT
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
            Advanced AI algorithms detect and neutralize low-quality content from your social feeds. Restore your cognitive clarity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
            <Button 
              size="lg" 
              onClick={handleLogin}
              className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary))]"
            >
              <Zap className="mr-2 h-5 w-5" />
              Initialize Scan
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left">
            {[
              {
                icon: Bot,
                title: "AI Analysis",
                desc: "GPT-powered content evaluation scores every post for intellectual value."
              },
              {
                icon: ShieldCheck,
                title: "Safety Shield",
                desc: "Automatically flag and hide content that degrades attention span."
              },
              {
                icon: BrainCircuit,
                title: "Cognitive Recovery",
                desc: "Track your feed quality over time and reclaim your focus."
              }
            ].map((feature, i) => (
              <div 
                key={i} 
                className="p-6 rounded-2xl bg-card/40 border border-border backdrop-blur-sm hover:border-primary/50 transition-all duration-300 group"
              >
                <div className="h-12 w-12 rounded-lg bg-background border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold font-display mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
