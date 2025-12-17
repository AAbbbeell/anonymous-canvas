import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import AdminPostCard from "@/components/AdminPostCard";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Inbox, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  status: string;
  created_at: string;
}

const Admin = () => {
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [approvingAll, setApprovingAll] = useState(false);
  const [autoApprove, setAutoApprove] = useState(() => {
    return localStorage.getItem("autoApprove") === "true";
  });
  const { toast } = useToast();

  const fetchPosts = async () => {
    // Fetch pending posts - need service role for admin access
    const { data: pending, error: pendingError } = await supabase
      .from("posts")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (!pendingError && pending) {
      setPendingPosts(pending);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();

    const channel = supabase
      .channel("admin-posts")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "posts",
        },
        async (payload) => {
          // Auto-approve new posts if enabled
          if (autoApprove && payload.new.status === "pending") {
            await supabase
              .from("posts")
              .update({ status: "approved", reviewed_at: new Date().toISOString() })
              .eq("id", payload.new.id);
            
            toast({
              title: "Auto-Approved",
              description: "New post was automatically approved.",
            });
          }
          fetchPosts();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "posts",
        },
        () => {
          fetchPosts();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "posts",
        },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [autoApprove]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    const { error } = await supabase
      .from("posts")
      .update({ status: "approved", reviewed_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to approve post.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Approved",
        description: "Post is now visible to everyone.",
      });
      fetchPosts();
    }
    setActionLoading(null);
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    const { error } = await supabase
      .from("posts")
      .update({ status: "rejected", reviewed_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to reject post.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Rejected",
        description: "Post has been rejected.",
      });
      fetchPosts();
    }
    setActionLoading(null);
  };

  const handleApproveAll = async () => {
    if (pendingPosts.length === 0) return;

    setApprovingAll(true);
    const { error } = await supabase
      .from("posts")
      .update({ status: "approved", reviewed_at: new Date().toISOString() })
      .eq("status", "pending");

    if (error) {
      toast({
        title: "Error",
        description: "Failed to approve all posts.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "All Approved",
        description: `${pendingPosts.length} post(s) approved successfully.`,
      });
      fetchPosts();
    }
    setApprovingAll(false);
  };

  const handleAutoApproveToggle = async (checked: boolean) => {
    setAutoApprove(checked);
    localStorage.setItem("autoApprove", checked.toString());
    
    // If enabling auto-approve, approve all existing pending posts
    if (checked && pendingPosts.length > 0) {
      const { error } = await supabase
        .from("posts")
        .update({ status: "approved", reviewed_at: new Date().toISOString() })
        .eq("status", "pending");

      if (!error) {
        toast({
          title: "Auto-Approve Enabled",
          description: `All ${pendingPosts.length} pending post(s) have been automatically approved.`,
        });
        fetchPosts();
      }
    } else {
      toast({
        title: checked ? "Auto-Approve Enabled" : "Auto-Approve Disabled",
        description: checked 
          ? "All new submissions will be automatically approved." 
          : "New submissions will require manual approval.",
      });
    }
  };

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
        <Inbox className="h-7 w-7 text-muted-foreground" />
      </div>
      <p className="mt-4 text-muted-foreground">{message}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-4 flex justify-end">
        <ThemeToggle />
      </div>
      <main className="container mx-auto px-4 py-4">
        <div className="mb-6 sm:mb-8 text-center animate-fade-in">
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl md:text-4xl">
            Admin Review
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Review and moderate anonymous submissions.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <Switch 
                id="auto-approve" 
                checked={autoApprove}
                onCheckedChange={handleAutoApproveToggle}
              />
              <Label htmlFor="auto-approve" className="cursor-pointer text-sm sm:text-base">
                Auto-Approve New Posts
              </Label>
            </div>
            {pendingPosts.length > 0 && (
              <Button 
                onClick={handleApproveAll}
                disabled={approvingAll}
                size="lg"
                className="w-full sm:w-auto"
              >
                {approvingAll ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Approving All...
                  </>
                ) : (
                  <>
                    <CheckCheck className="h-4 w-4" />
                    Approve All ({pendingPosts.length})
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-4">
            {pendingPosts.length === 0 ? (
              <EmptyState message="No pending posts to review." />
            ) : (
              pendingPosts.map((post) => (
                <AdminPostCard
                  key={post.id}
                  id={post.id}
                  content={post.content}
                  imageUrl={post.image_url}
                  createdAt={post.created_at}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  isLoading={actionLoading === post.id}
                />
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
