import { loadDummyProfile, saveDummyProfile } from "@/types/dummy";

// Replace this session adapter with the API request when photo uploads are available.
export async function saveSessionProfilePhoto(file: File | null): Promise<void> {
  const imgUrl = file === null ? null : await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The photo could not be read."));
    };
    reader.onerror = () => reject(new Error("The photo could not be read."));
    reader.onabort = () => reject(new Error("Reading the photo was interrupted."));
    reader.readAsDataURL(file);
  });

  const profile = loadDummyProfile();
  if (!profile) throw new Error("There is no active profile.");
  saveDummyProfile({ ...profile, imgUrl });
}
