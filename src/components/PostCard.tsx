import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";

interface PostCardProps {
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  index: number;
}

const PostCard = ({ content, imageUrl, createdAt, index }: PostCardProps) => {
  return (
    <Card 
      className="overflow-hidden border-border/50 bg-card shadow-sm hover:shadow-md transition-all duration-300 animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {imageUrl && (
        <div className="aspect-video overflow-hidden">
          <img
            src={imageUrl}
            alt="Post image"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        </div>
      )}
      <CardContent className="p-4 sm:p-6">
        <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm sm:text-base">{content}</p>
        <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
        </p>
      </CardContent>
    </Card>
  );
};

export default PostCard;
