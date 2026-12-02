import { useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { categoryErrorMessage } from "../api/category-error";
import { categoryNameSchema } from "../api/category-schemas";
import { createCategory } from "../api/create-category";

type CreateFolderProps = {
  onClose: () => void;
  onCreated: () => void;
};

export const CreateFolder = ({ onClose, onCreated }: CreateFolderProps) => {
  const [name, setName] = useState("");
  const [validationError, setValidationError] = useState("");
  const submitting = useRef(false);
  const mutation = useMutation({
    mutationFn: createCategory,
    onSuccess: onCreated,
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
    submitting.current = true;
    mutation.mutate({ name: result.data }, { onSuccess: onClose });
  };

  const error = validationError || (mutation.isError && categoryErrorMessage(mutation.error, "Could not create the folder. Try again."));

  return <Dialog open onOpenChange={(open) => !open && !submitting.current && onClose()}>
    <DialogContent>
      <form className="pt-2" onSubmit={handleSubmit}>
        <DialogTitle><Typography as="span" variant="title-md">Create folder</Typography></DialogTitle>

        <div className="mt-4 flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor="folder-name">Name</Typography>
          <Input id="folder-name" placeholder="example: Essentials" value={name} onChange={(event) => setName(event.target.value)} disabled={mutation.isPending} required />
        </div>

        <SpacerY />

        {error && <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">{error}</Typography>}
        <div className="flex w-full items-center justify-end">
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Creating…" : "Create folder"}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
};
