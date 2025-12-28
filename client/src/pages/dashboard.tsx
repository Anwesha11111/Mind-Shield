import { useAuth } from "@/hooks/use-auth";
import { useAccounts, useDeleteAccount } from "@/hooks/use-accounts";
import { useScanPosts } from "@/hooks/use-posts";
import { Layout } from "@/components/layout";
import { CreateAccountDialog } from "@/components/create-account-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Redirect } from "wouter";
import { Twitter, Instagram, Video, Trash2, RefreshCw, BarChart3, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: accounts, isLoading: accountsLoading } = useAccounts();
  const deleteAccount = useDeleteAccount();
  const scanPosts = useScanPosts();

  if (authLoading) return null;
  if (!user) return <Redirect to="/auth" />;

  const getIcon = (platform: string) => {
    switch (platform) {
      case "twitter": return <Twitter className="w-5 h-5 text-sky-500" />;
      case "instagram": return <Instagram className="w-5 h-5 text-pink-500" />;
      case "tiktok": return <Video className="w-5 h-5 text-white" />;
      default: return null;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-8 pb-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">
              Command Center
            </h1>
            <p className="text-muted-foreground">
              Monitor connected feeds and initiate system scans.
            </p>
          </div>
          <CreateAccountDialog />
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Connected Feeds</CardTitle>
              <ScanLine className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{accounts?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active data streams</p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Scans</CardTitle>
              <RefreshCw className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">24</div>
              <p className="text-xs text-muted-foreground mt-1">Last scan: 2 hours ago</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Brainrot Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display text-destructive">78%</div>
              <p className="text-xs text-muted-foreground mt-1">Critical levels detected</p>
            </CardContent>
          </Card>
        </div>

        {/* Linked Accounts Grid */}
        <div>
          <h2 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-primary rounded-full" />
            Active Connections
          </h2>
          
          {accountsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-xl bg-card/30 animate-pulse border border-border" />
              ))}
            </div>
          ) : accounts?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border/50 rounded-2xl bg-card/20">
              <div className="p-4 rounded-full bg-muted/50 mb-4">
                <ScanLine className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold mb-2">No Feeds Connected</h3>
              <p className="text-muted-foreground text-center max-w-sm mb-6">
                Link a social media account to begin scanning your feed for brainrot content.
              </p>
              <CreateAccountDialog />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accounts?.map((account) => (
                <Card key={account.id} className="group relative overflow-hidden bg-card/50 border-border hover:border-primary/50 transition-all duration-300">
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <CardHeader className="relative">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-background border border-border">
                          {getIcon(account.platform)}
                        </div>
                        <div>
                          <CardTitle className="text-base font-bold">@{account.platformUsername}</CardTitle>
                          <CardDescription className="capitalize text-xs font-mono mt-0.5">
                            {account.platform}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-1 -mr-1"
                        onClick={() => deleteAccount.mutate(account.id)}
                        disabled={deleteAccount.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="relative space-y-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                      <span>Last Connected</span>
                      <span className="font-mono">
                        {account.connectedAt ? formatDistanceToNow(new Date(account.connectedAt), { addSuffix: true }) : 'Just now'}
                      </span>
                    </div>
                    
                    <Button 
                      className="w-full bg-secondary/10 text-secondary hover:bg-secondary/20 border border-secondary/20 group-hover:border-secondary/50"
                      onClick={() => scanPosts.mutate(account.id)}
                      disabled={scanPosts.isPending}
                    >
                      {scanPosts.isPending ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <ScanLine className="w-4 h-4 mr-2" />
                      )}
                      {scanPosts.isPending ? "Scanning..." : "Initiate Deep Scan"}
                    </Button>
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
