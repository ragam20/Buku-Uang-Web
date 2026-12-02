import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { categoryErrorMessage } from "../api/category-error";
import type { CategoryRecord } from "../api/category-schemas";
import { removeCategory } from "../api/remove-category";

type DeleteCategoryProps = {
  category: CategoryRecord;
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteCategory({ category, onClose, onDeleted }: DeleteCategoryProps) {
  const isFolder = category.parentId === null;
  const cancelButton = useRef<HTMLButtonElement>(null);
  const submitting = useRef(false);
  const mutation = useMutation({
    mutationFn: () => removeCategory(category.id),
    onSuccess: onDeleted,
    onError: () => { submitting.current = false; },
    networkMode: "always",
  });

  const handleDelete = () => {
    if (submitting.current) return;
    submitting.current = true;
    mutation.mutate(undefined, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !submitting.current && onClose()}>
      <DialogContent initialFocus={cancelButton}>
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Delete {isFolder ? "folder" : "category"}?</Typography></DialogTitle>
          <DialogDescription className="mt-4 wrap-break-word">
            Delete <Typography as="strong" variant="label-lg">{category.name}</Typography>
            {isFolder && " and its child categories"}?
          </DialogDescription>
          <SpacerY />
          {mutation.isError && (
            <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">
              {categoryErrorMessage(mutation.error, "Could not delete the item. Try again.")}
            </Typography>
          )}
          <div className="flex justify-end gap-2">
            <Button ref={cancelButton} type="button" variant="outline" onClick={() => !submitting.current && onClose()} disabled={mutation.isPending}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={mutation.isPending} onClick={handleDelete}>
              {mutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
