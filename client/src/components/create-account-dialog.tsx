import { useState } from "react";
import { useCreateAccount } from "@/hooks/use-accounts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Twitter, Instagram, Video, Loader2 } from "lucide-react";
import { PLATFORMS } from "@shared/schema";

export function CreateAccountDialog() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<string>("");
  const [username, setUsername] = useState("");
  
  const { mutate, isPending } = useCreateAccount();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform || !username) return;

    mutate(
      { platform, platformUsername: username },
      {
        onSuccess: () => {
          setOpen(false);
          setUsername("");
          setPlatform("");
        }
      }
    );
  };

  const getIcon = (p: string) => {
    switch (p) {
      case "twitter": return <Twitter className="w-4 h-4 mr-2" />;
      case "instagram": return <Instagram className="w-4 h-4 mr-2" />;
      case "tiktok": return <Video className="w-4 h-4 mr-2" />;
      default: return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" />
          Link Account
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md border-primary/20 bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-display font-bold">Link Social Account</DialogTitle>
          <DialogDescription>
            Connect a social media account to start scanning for brainrot content.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="platform">Platform</Label>
            <Select onValueChange={setPlatform} value={platform}>
              <SelectTrigger className="w-full bg-background border-input focus:ring-primary/50">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {PLATFORMS.map((p) => (
                  <SelectItem key={p} value={p}>
                    <div className="flex items-center capitalize">
                      {getIcon(p)}
                      {p}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-muted-foreground">@</span>
              <Input
                id="username"
                placeholder="elonmusk"
                className="pl-8 bg-background border-input focus:border-primary focus:ring-primary/50"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!platform || !username || isPending}
              className="bg-primary hover:bg-primary/90 min-w-[100px]"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Connect"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
