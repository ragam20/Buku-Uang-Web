import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input"

type CreateFolderProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const CreateFolder = ({ open, onOpenChange }: CreateFolderProps) => {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <div className="pt-2">
        <DialogTitle><Typography as="span" variant="title-md">Create folder</Typography></DialogTitle>

        <div className="mt-4 flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor="folder-name">Name</Typography>
          <Input id="folder-name" placeholder="example: Essentials" />
        </div>

        <SpacerY />

        <div className="w-full flex items-center justify-end">
          <Button type="button" onClick={() => onOpenChange(false)}>Create folder</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
}
