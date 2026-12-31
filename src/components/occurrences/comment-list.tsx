import { Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/formatters";
import type { CommentData } from "@/lib/occurrences/types";
import { cn } from "@/lib/utils";

type CommentListProps = {
  comments: CommentData[];
  /** Se a ocorrência ainda permite excluir comentários. */
  canDelete: boolean;
  onDelete: (commentId: number) => void;
};

/** Conversa em ordem de publicação. Comentários da equipe têm fundo e etiqueta próprios. */
export function CommentList({ comments, canDelete, onDelete }: CommentListProps) {
  return (
    <ol className="flex flex-col gap-3">
      {comments.map((comment) => (
        <li
          key={comment.id}
          className={cn(
            "flex min-w-0 flex-col gap-2 rounded-md border p-3",
            comment.isStaff && "border-secondary bg-secondary/40",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            {comment.isStaff ? (
              <Badge>{comment.authorName}</Badge>
            ) : (
              <p className="min-w-0 font-medium wrap-anywhere">{comment.authorName}</p>
            )}
            <div className="flex items-center gap-1">
              <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
                {formatDateTime(comment.createdAt)}
              </time>
              {canDelete && comment.isOwn && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="-my-2 -mr-2 text-muted-foreground"
                  aria-label={`Excluir comentário de ${formatDateTime(comment.createdAt)}`}
                  onClick={() => onDelete(comment.id)}
                >
                  <Trash2Icon />
                </Button>
              )}
            </div>
          </div>
          <p className="text-base whitespace-pre-wrap wrap-anywhere">{comment.body}</p>
        </li>
      ))}
    </ol>
  );
}
