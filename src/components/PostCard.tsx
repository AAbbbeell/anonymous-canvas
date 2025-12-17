import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, X, Clock, Image as ImageIcon } from "lucide-react";

interface PostCardProps {
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  index: number;
}

const PostCard = ({ content, imageUrl, createdAt, index }: PostCardProps) => {
  const [isImageOpen, setIsImageOpen] = useState(false);

  const handleDownload = async () => {
    if (!imageUrl) return;
    
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `whisper-image-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <>
      <Card 
        className="group relative overflow-hidden border border-border/50 bg-gradient-to-br from-card via-card to-card/95 backdrop-blur-sm shadow-lg hover:shadow-2xl hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-500 animate-fade-in-up hover:-translate-y-1"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Corner accent */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500/5 to-transparent rounded-bl-full opacity-50" />
        
        {imageUrl && (
          <div 
            className="aspect-video overflow-hidden border-b border-border/50 cursor-pointer relative group/image bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20"
            onClick={() => setIsImageOpen(true)}
          >
            <img
              src={imageUrl}
              alt="Post image"
              className="h-full w-full object-cover transition-all duration-700 group-hover/image:scale-110 group-hover/image:rotate-1"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover/image:opacity-100 transition-all duration-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 py-2 rounded-full opacity-0 group-hover/image:opacity-100 transform scale-75 group-hover/image:scale-100 transition-all duration-500 shadow-lg">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-semibold text-foreground">Click to expand</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <CardContent className="p-5 sm:p-7 relative">
          {/* Quote decoration */}
          <div className="absolute top-3 left-3 text-6xl text-purple-200 dark:text-purple-900/30 font-serif leading-none opacity-30">"</div>
          
          <div className="relative">
            <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm sm:text-base font-normal tracking-wide pl-6">
              {content}
            </p>
            
            <div className="mt-5 pt-4 border-t border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-purple-500/70" />
                <span className="font-medium">
                  {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
                </span>
              </div>
              
              {imageUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs gap-1.5 text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                  onClick={() => setIsImageOpen(true)}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  View Image
                </Button>
              )}
            </div>
          </div>
        </CardContent>
        
        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 w-0 group-hover:w-full h-0.5 bg-gradient-to-r from-purple-500 via-blue-500 to-pink-500 transition-all duration-700 ease-out" />
      </Card>

      <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
        <DialogContent className="max-w-4xl w-full p-0 overflow-hidden">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white"
              onClick={() => setIsImageOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-14 z-10 bg-black/50 hover:bg-black/70 text-white"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
            </Button>
            <img
              src={imageUrl || ''}
              alt="Full size"
              className="w-full h-auto"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PostCard;
