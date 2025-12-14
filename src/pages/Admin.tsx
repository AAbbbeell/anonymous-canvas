import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import AdminPostCard from "@/components/AdminPostCard";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Inbox } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  status: string;
  created_at: string;
}

const Admin = () => {
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [approvedPosts, setApprovedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchPosts = async () => {
    // Fetch pending posts - need service role for admin access
    const { data: pending, error: pendingError } = await supabase
      .from("posts")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    const { data: approved } = await supabase
      .from("posts")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(20);

    if (!pendingError && pending) {
      setPendingPosts(pending);
    }
    if (approved) {
      setApprovedPosts(approved);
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
          event: "*",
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
  }, []);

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
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center animate-fade-in">
          <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            Admin Review
          </h1>
          <p className="mt-2 text-muted-foreground">
            Review and moderate anonymous submissions.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mx-auto max-w-2xl">
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="mb-6 w-full">
                <TabsTrigger value="pending" className="flex-1">
                  Pending ({pendingPosts.length})
                </TabsTrigger>
                <TabsTrigger value="approved" className="flex-1">
                  Approved ({approvedPosts.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4">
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
              </TabsContent>

              <TabsContent value="approved" className="space-y-4">
                {approvedPosts.length === 0 ? (
                  <EmptyState message="No approved posts yet." />
                ) : (
                  approvedPosts.map((post, index) => (
                    <div key={post.id} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <div className="rounded-lg border border-border/50 bg-card p-4 shadow-sm">
                        {post.image_url && (
                          <img
                            src={post.image_url}
                            alt="Post"
                            className="mb-3 max-h-48 w-full rounded-lg object-cover"
                          />
                        )}
                        <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
