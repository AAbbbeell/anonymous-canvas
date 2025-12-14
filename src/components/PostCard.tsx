import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";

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
        className="overflow-hidden border-0 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        {imageUrl && (
          <div 
            className="aspect-video overflow-hidden border-b border-gray-100 cursor-pointer relative group"
            onClick={() => setIsImageOpen(true)}
          >
            <img
              src={imageUrl}
              alt="Post image"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium">
                Click to view
              </span>
            </div>
          </div>
        )}
        <CardContent className="p-4 sm:p-6">
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">{content}</p>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-purple-600/70 font-medium">
            {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
          </p>
        </CardContent>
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
