import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { categoryErrorMessage } from "../api/category-error";
import type { CategoryRecord, CategoryType } from "@/types/entity";
import { categoryNameSchema } from "../api/category-schemas";
import { categoryTypesQueryKey, listCategoryTypes } from "../api/list-category-types";
import { updateCategory } from "../api/update-category";
import { CategoryTypeField } from "./category-type-field";

type EditCategoryProps = {
  category: CategoryRecord;
  sessionVersion: number;
  onClose: () => void;
  onSaved: () => void;
};

export const EditCategory = ({ category, sessionVersion, onClose, onSaved }: EditCategoryProps) => {
  const isFolder = category.parentId === null;
  const nameInputId = `edit-category-name-${category.id}`;
  const typeInputId = `edit-category-type-${category.id}`;
  const [name, setName] = useState(category.name);
  const [type, setType] = useState<CategoryType | null>(isFolder ? null : category.type);
  const [validationError, setValidationError] = useState("");
  const submitting = useRef(false);
  const types = useQuery({
    queryKey: categoryTypesQueryKey(sessionVersion),
    queryFn: ({ signal }) => listCategoryTypes(signal),
    enabled: !isFolder,
    networkMode: "always",
  });
  const mutation = useMutation({
    mutationFn: (changes: Parameters<typeof updateCategory>[1]) => updateCategory(category.id, changes),
    onSuccess: onSaved,
    onError: () => { submitting.current = false; },
    networkMode: "always",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;

    mutation.reset();
    const result = categoryNameSchema.safeParse(name);
    if (!result.success) {
      setValidationError(result.error.issues[0].message);
      return;
    }

    setValidationError("");
    const changes: Parameters<typeof updateCategory>[1] = {};
    if (result.data !== category.name) changes.name = result.data;
    if (!isFolder && type && type !== category.type) changes.type = type;
    if (changes.name === undefined && changes.type === undefined) {
      onClose();
      return;
    }

    submitting.current = true;
    mutation.mutate(changes, { onSuccess: onClose });
  };

  const error = validationError || (mutation.isError && categoryErrorMessage(mutation.error, "Could not save the changes. Try again."));

  return <Dialog open onOpenChange={(open) => !open && !submitting.current && onClose()}>
    <DialogContent>
      <form className="pt-2" onSubmit={handleSubmit}>
        <DialogTitle><Typography as="span" variant="title-md">Edit {isFolder ? "folder" : "category"}</Typography></DialogTitle>

        <div className="mt-4 flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor={nameInputId}>Name</Typography>
          <Input id={nameInputId} value={name} onChange={(event) => setName(event.target.value)} disabled={mutation.isPending} required />
        </div>

        {type && <>
          <SpacerY />
          <CategoryTypeField id={typeInputId} value={type} onChange={setType} disabled={mutation.isPending} query={types} />
        </>}

        <SpacerY />

        {error && <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">{error}</Typography>}
        <div className="flex w-full items-center justify-end">
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
};
