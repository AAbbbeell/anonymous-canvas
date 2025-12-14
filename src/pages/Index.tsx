import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import PostCard from "@/components/PostCard";
import { Loader2, MessageCircle, Upload, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface Post {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

const Index = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image under 5MB.",
          variant: "destructive",
        });
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() && !image) {
      toast({
        title: "Content or image required",
        description: "Please write something or add an image to share.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let imageUrl = null;

      if (image) {
        const fileExt = image.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { error: uploadError, data } = await supabase.storage
          .from("post-images")
          .upload(fileName, image);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(fileName);
        
        imageUrl = urlData.publicUrl;
      }

      const autoApprove = localStorage.getItem("autoApprove") === "true";
      
      const { error } = await supabase.from("posts").insert({
        content: content.trim() || " ",
        image_url: imageUrl,
        status: autoApprove ? "approved" : "pending",
      });

      if (error) throw error;

      toast({
        title: "Submitted successfully!",
        description: autoApprove 
          ? "Your whisper is now live!" 
          : "Your whisper is pending review and will appear soon.",
      });

      setContent("");
      removeImage();
      fetchPosts();
    } catch (error) {
      console.error("Error submitting post:", error);
      toast({
        title: "Submission failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <main className="container mx-auto px-4 py-8 sm:py-12">
        <div className="mb-8 sm:mb-12 text-center animate-fade-in">
          <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent sm:text-5xl md:text-6xl mb-3">
            Anonymous Whispers
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
            Share your thoughts freely, without judgment
          </p>
        </div>

        <div className="mx-auto max-w-2xl space-y-8">
          {/* Share Form */}
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm animate-fade-in-up">
            <CardHeader className="p-4 sm:p-6 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-pink-500/10">
              <CardTitle className="font-display text-lg sm:text-xl bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Share Your Whisper</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea
                  placeholder="Write your anonymous message here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  maxLength={1000}
                  className="resize-none border-purple-200 bg-white focus:border-purple-400 focus:ring-purple-400"
                />
                <p className="text-right text-sm text-muted-foreground">
                  {content.length}/1000
                </p>

                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-64 w-full rounded-lg object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute right-2 top-2"
                      onClick={removeImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-purple-300 bg-purple-50/50 p-4 text-sm sm:text-base text-gray-600 transition-all hover:border-purple-500 hover:bg-purple-100/50 hover:text-purple-700"
                    >
                      <Upload className="h-4 w-4 sm:h-5 sm:w-5" />
                      Add an image (optional)
                    </label>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-md"
                  disabled={isSubmitting || (!content.trim() && !image)}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Anonymously
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Feed Section */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Recent Whispers</h2>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                  <MessageCircle className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
                  No whispers yet
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Be the first to share something anonymously.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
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
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
