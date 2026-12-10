import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoryErrorMessage } from "../api/category-error";
import type { CategoryType } from "@/types/entity";
import { categoryNameSchema } from "../api/category-schemas";
import { createCategory } from "../api/create-category";
import { categoryQueryKey, listCategoryFolders } from "../api/list-categories";
import { categoryTypesQueryKey, listCategoryTypes } from "../api/list-category-types";
import { CategoryTypeField } from "./category-type-field";

type AddCategoryProps = {
  initialParentId: string | null;
  sessionVersion: number;
  onClose: () => void;
  onCreated: () => void;
};

export const AddCategory = ({ initialParentId, sessionVersion, onClose, onCreated }: AddCategoryProps) => {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState(initialParentId);
  const [type, setType] = useState<CategoryType>("expense");
  const [validationError, setValidationError] = useState("");
  const submitting = useRef(false);
  const folders = useQuery({
    queryKey: [...categoryQueryKey(sessionVersion), "folder-options"],
    queryFn: ({ signal }) => listCategoryFolders(signal),
    networkMode: "always",
  });
  const types = useQuery({
    queryKey: categoryTypesQueryKey(sessionVersion),
    queryFn: ({ signal }) => listCategoryTypes(signal),
    networkMode: "always",
  });
  const mutation = useMutation({
    mutationFn: createCategory,
    onSuccess: onCreated,
    onError: () => { submitting.current = false; },
    networkMode: "always",
  });
  const parentOptions = folders.data ?? [];
  const selectedParent = parentOptions.find(({ value }) => value === parentId);
  const selectedType = types.data?.some(({ value }) => value === type);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current || !selectedParent || !selectedType) return;

    mutation.reset();
    const result = categoryNameSchema.safeParse(name);
    if (!result.success) {
      setValidationError(result.error.issues[0].message);
      return;
    }

    setValidationError("");
    submitting.current = true;
    mutation.mutate({ name: result.data, parentId: selectedParent.value, type }, { onSuccess: onClose });
  };

  const error = validationError || (mutation.isError && categoryErrorMessage(mutation.error, "Could not add the category. Try again."));

  return <Dialog open onOpenChange={(open) => !open && !submitting.current && onClose()}>
    <DialogContent>
      <form className="pt-2" onSubmit={handleSubmit}>
        <DialogTitle><Typography as="span" variant="title-md">Add new category</Typography></DialogTitle>

        <div className="mt-4 flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor="category-name">Name</Typography>
          <Input id="category-name" placeholder="example: education" value={name} onChange={(event) => setName(event.target.value)} disabled={mutation.isPending} required />
        </div>

        <SpacerY />

        <div className="flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor="category-parent">Parent folder</Typography>
          <Select items={parentOptions} value={selectedParent?.value ?? null} onValueChange={setParentId} disabled={mutation.isPending || parentOptions.length === 0}>
            <SelectTrigger id="category-parent" className="w-full">
              <SelectValue placeholder="Choose a parent folder" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {parentOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
          {folders.isPending && <Typography as="p" variant="body-sm" role="status">Loading folders…</Typography>}
          {folders.isError && (
            <div className="flex items-center gap-2">
              <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
                {categoryErrorMessage(folders.error, "Could not load folders.")}
              </Typography>
              <Button type="button" variant="outline" size="sm" disabled={folders.isFetching} onClick={() => void folders.refetch()}>Retry</Button>
            </div>
          )}
          {folders.isSuccess && parentOptions.length === 0 && (
            <Typography as="p" variant="body-sm">Create a folder before adding a category.</Typography>
          )}
        </div>

        <SpacerY />

        <CategoryTypeField id="category-type" value={type} onChange={setType} disabled={mutation.isPending} query={types} />

        <SpacerY />

        {error && <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">{error}</Typography>}
        <div className="flex w-full items-center justify-end">
          <Button type="submit" disabled={mutation.isPending || !selectedParent || !selectedType}>{mutation.isPending ? "Adding…" : "Add"}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
};
