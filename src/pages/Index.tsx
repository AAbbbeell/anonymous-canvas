import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import PostCard from "@/components/PostCard";
import { Loader2, MessageCircle } from "lucide-react";

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

const Index = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPosts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("posts-feed")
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center animate-fade-in">
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
            Anonymous Whispers
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Share your thoughts freely. All posts are reviewed before publishing.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
              <MessageCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-foreground">
              No whispers yet
            </h2>
            <p className="mt-2 text-muted-foreground">
              Be the first to share something anonymously.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-6">
            {posts.map((post, index) => (
              <PostCard
                key={post.id}
                content={post.content}
                imageUrl={post.image_url}
                createdAt={post.created_at}
                index={index}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
