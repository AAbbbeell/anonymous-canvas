import { formatDistanceToNow } from "date-fns";
import { Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AdminPostCardProps {
  id: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  isLoading: boolean;
}

const AdminPostCard = ({ 
  id, 
  content, 
  imageUrl, 
  createdAt, 
  onApprove, 
  onReject,
  isLoading 
}: AdminPostCardProps) => {
  return (
    <Card className="overflow-hidden border-border/50 bg-card shadow-sm animate-fade-in">
      {imageUrl && (
        <div className="aspect-video overflow-hidden">
          <img
            src={imageUrl}
            alt="Post image"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <CardContent className="p-6">
        <p className="text-foreground leading-relaxed whitespace-pre-wrap">{content}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
        </p>
        
        <div className="mt-4 flex gap-2">
          <Button 
            variant="success" 
            size="sm" 
            onClick={() => onApprove(id)}
            disabled={isLoading}
          >
            <Check className="h-4 w-4" />
            Approve
          </Button>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={() => onReject(id)}
            disabled={isLoading}
          >
            <X className="h-4 w-4" />
            Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminPostCard;
