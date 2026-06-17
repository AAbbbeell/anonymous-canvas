import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import PostCard from "@/components/PostCard";
import Header from "@/components/Header";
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
  const navigate = useNavigate();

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

      // Upload image if provided
      if (image) {
        const fileExt = image.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError, data } = await supabase.storage
          .from("post-images")
          .upload(fileName, image);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(fileName);

        imageUrl = publicUrlData.publicUrl;
      }

      // Check if auto-approve is enabled
      const autoApprove = localStorage.getItem("autoApprove") === "true";
      const postStatus = autoApprove ? "approved" : "pending";

      // Insert post
      const { error: insertError } = await supabase.from("posts").insert({
        content: content.trim(),
        image_url: imageUrl,
        status: postStatus,
        reviewed_at: autoApprove ? new Date().toISOString() : null,
      });

      if (insertError) throw insertError;

      toast({
        title: "Whisper submitted! 🎉",
        description: autoApprove 
          ? "Your anonymous post is now live!" 
          : "Your anonymous post has been submitted for review.",
      });

      // Clear form
      setContent("");
      setImage(null);
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }
    } catch (error: any) {
      toast({
        title: "Submission failed",
        description: error.message || "Something went wrong. Please try again.",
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-purple-950 dark:to-blue-950 relative overflow-hidden">
      {/* Animated background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 dark:bg-purple-800 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-300 dark:bg-blue-800 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-300 dark:bg-pink-800 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
      </div>
      
      <Header />
      <main className="container mx-auto px-4 py-8 sm:py-12 relative z-10">
        <div className="mb-8 sm:mb-12 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="h-1 w-12 bg-gradient-to-r from-transparent via-purple-500 to-transparent rounded-full" />
            <MessageCircle className="mx-4 h-8 w-8 text-purple-500" />
            <div className="h-1 w-12 bg-gradient-to-r from-transparent via-blue-500 to-transparent rounded-full" />
          </div>
          <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent sm:text-5xl md:text-6xl mb-4 drop-shadow-sm">
            Anonymous Whispers
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto font-medium">
            Share your thoughts freely, without judgment
          </p>
        </div>

        <div className="mx-auto max-w-2xl space-y-8">
          {/* Share Form */}
          <Card className="group relative border border-border/50 shadow-2xl bg-card/90 backdrop-blur-md animate-fade-in-up hover:shadow-purple-500/10 hover:shadow-3xl transition-all duration-500 overflow-hidden">
            {/* Top gradient line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-pink-500" />
            
            {/* Decorative corner */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-full" />
            
            <CardHeader className="p-5 sm:p-7 pb-4 sm:pb-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 shadow-lg">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl sm:text-2xl font-display bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Share Your Whisper
                  </CardTitle>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                    Your message will remain completely anonymous
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 sm:p-7 pt-4 sm:pt-5">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Textarea
                    placeholder="Write your anonymous message here... "
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={5}
                    maxLength={1000}
                    className="resize-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 border-2 rounded-xl transition-all duration-300 bg-background/50"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <span className={`text-xs font-medium transition-colors ${
                      content.length > 900 ? 'text-red-500' : 
                      content.length > 700 ? 'text-orange-500' : 
                      'text-muted-foreground'
                    }`}>
                      {content.length}/1000
                    </span>
                  </div>
                </div>

                {imagePreview ? (
                  <div className="relative group/preview rounded-xl overflow-hidden border-2 border-purple-200 dark:border-purple-800">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-64 w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/40 transition-colors duration-300" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute right-2 top-2 shadow-lg opacity-90 hover:opacity-100"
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
                      className="group/upload flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-purple-300 dark:border-purple-700 bg-gradient-to-br from-purple-50/50 via-blue-50/30 to-pink-50/50 dark:from-purple-950/20 dark:via-blue-950/10 dark:to-pink-950/20 p-6 text-sm sm:text-base text-muted-foreground transition-all hover:border-purple-500 hover:bg-purple-100/50 dark:hover:bg-purple-900/30 hover:text-purple-700 dark:hover:text-purple-300 hover:shadow-lg"
                    >
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg group-hover/upload:bg-purple-200 dark:group-hover/upload:bg-purple-800/50 transition-colors">
                        <Upload className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <span className="font-medium">Add an image (optional)</span>
                    </label>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 hover:from-purple-700 hover:via-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl hover:shadow-purple-500/25 transition-all duration-300 text-base py-6 font-semibold group/btn relative overflow-hidden"
                  disabled={isSubmitting || (!content.trim() && !image)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000" />
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2 group-hover/btn:rotate-45 transition-transform duration-300" />
                      Submit Anonymously
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Feed Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-1 bg-gradient-to-b from-purple-500 to-blue-600 rounded-full" />
                <h2 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent">
                  Recent Whispers
                </h2>
              </div>
              {posts.length > 0 && (
                <span className="text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full font-medium">
                  {posts.length} post{posts.length !== 1 ? 's' : ''}
                </span>
              )}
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
1245678