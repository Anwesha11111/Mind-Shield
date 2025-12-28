import { useAuth } from "@/hooks/use-auth";
import { usePosts, useDeletePost } from "@/hooks/use-posts";
import { Layout } from "@/components/layout";
import { BrainrotGauge } from "@/components/brainrot-gauge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Redirect } from "wouter";
import { AlertTriangle, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function Report() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: posts, isLoading: postsLoading } = usePosts();
  const deletePost = useDeletePost();

  if (authLoading) return null;
  if (!user) return <Redirect to="/auth" />;

  // Filter for pending posts (not yet removed)
  const activePosts = posts?.filter(p => p.status !== 'removed') || [];
  
  // Calculate stats
  const totalBrainrot = activePosts.filter(p => (p.brainrotScore || 0) > 50).length;
  const avgScore = activePosts.length 
    ? Math.round(activePosts.reduce((acc, p) => acc + (p.brainrotScore || 0), 0) / activePosts.length)
    : 0;

  return (
    <Layout>
      <div className="flex flex-col gap-8 pb-12">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-destructive" />
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
              Brainrot Report
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Detailed analysis of detected low-quality content. Review AI reasoning and purge harmful items from your feed.
          </p>
        </div>

        {/* Stats Strip */}
        <div className="flex gap-4 p-4 rounded-xl bg-card/40 border border-border overflow-x-auto">
          <div className="flex items-center gap-3 px-4 min-w-[200px]">
            <div className="p-2 rounded-lg bg-destructive/10">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display">{totalBrainrot}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Critical Items</div>
            </div>
          </div>
          <div className="w-px bg-border h-12" />
          <div className="flex items-center gap-3 px-4 min-w-[200px]">
            <BrainrotGauge score={avgScore} size="sm" />
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Average Toxicity</div>
              <div className="text-sm font-medium">
                {avgScore > 50 ? "High Risk" : "Moderate Risk"}
              </div>
            </div>
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-6">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <span className="w-1 h-6 bg-secondary rounded-full" />
            Detected Content
          </h2>

          {postsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 bg-card/30 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activePosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-card/20 rounded-2xl border border-dashed border-border/50">
              <CheckCircle2 className="w-16 h-16 text-success mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">System Clean</h3>
              <p className="text-muted-foreground">No brainrot content detected in current scans.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activePosts.map((post) => (
                <Card 
                  key={post.id} 
                  className={cn(
                    "overflow-hidden transition-all duration-300 border-l-4",
                    (post.brainrotScore || 0) > 70 ? "border-l-destructive" : "border-l-yellow-500",
                    "bg-card/40 hover:bg-card/60"
                  )}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      {/* Left: Score Gauge */}
                      <div className="p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-border min-w-[140px] bg-background/30">
                        <BrainrotGauge score={post.brainrotScore || 0} />
                      </div>

                      {/* Middle: Content */}
                      <div className="flex-1 p-6 space-y-4">
                        <div className="prose prose-invert max-w-none">
                          <p className="text-lg font-medium leading-relaxed">"{post.content}"</p>
                        </div>
                        
                        <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-sm">
                          <span className="text-xs font-mono text-primary uppercase tracking-widest block mb-2">AI Analysis</span>
                          <p className="text-muted-foreground italic">
                            {post.analysisReasoning || "Analysis pending..."}
                          </p>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="p-6 flex items-center justify-center md:border-l border-border bg-background/10">
                        <Button
                          variant="destructive"
                          size="lg"
                          className="w-full md:w-auto shadow-lg shadow-destructive/20 hover:shadow-destructive/40 transition-all"
                          onClick={() => deletePost.mutate(post.id)}
                          disabled={deletePost.isPending}
                        >
                          <Trash2 className="w-5 h-5 mr-2" />
                          {deletePost.isPending ? "Purging..." : "PURGE"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
