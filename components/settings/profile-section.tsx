"use client";

import { type ChangeEvent, useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/chat/sidebar-user-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { updateProfile } from "@/lib/fake-auth";
import { PHOTO_TYPES, prepareProfilePhoto, validatePhoto } from "@/lib/profile-photo";
import { SettingsControlRow } from "./ui/settings-control-row";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSaveBar } from "./ui/settings-save-bar";
import { SettingsSection } from "./ui/settings-section";
import { SettingsSoonRow } from "./ui/settings-soon-row";

const MAX_NAME_LENGTH = 60;

/** Formats the creation date for the "Member since" row. */
const formatMemberSince = (iso: string | undefined) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "Today";

/**
 * Profile page: picture (upload your own), name, e-mail and account details.
 * Changes stay a draft until Save changes. Cancel throws them away.
 */
export function ProfileSection() {
  const user = useCurrentUser();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [photo, setPhoto] = useState<string | undefined>(user.photo);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  const trimmedName = name.trim();
  const nameError = trimmedName ? null : "Enter your name.";
  const isDirty = trimmedName !== user.name || avatar !== user.avatar || photo !== user.photo;

  useUnsavedChangesWarning(isDirty);

  const handleNameChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  }, []);

  const handlePickFile = useCallback(() => {
    fileInput.current?.click();
  }, []);

  const handleFile = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const problem = validatePhoto(file);
    setPhotoError(problem);
    if (problem) {
      return;
    }

    setUploadPercent(0);
    try {
      setPhoto(await prepareProfilePhoto(file, setUploadPercent));
    } catch {
      setPhotoError("This picture could not be read. Try another one.");
    } finally {
      setUploadPercent(null);
    }
  }, []);

  const handleRemovePhoto = useCallback(() => {
    setPhoto(undefined);
    setPhotoError(null);
  }, []);

  const handleCancel = useCallback(() => {
    setName(user.name);
    setAvatar(user.avatar);
    setPhoto(user.photo);
    setPhotoError(null);
  }, [user.avatar, user.name, user.photo]);

  const handleSave = useCallback(() => {
    if (nameError) {
      return;
    }
    updateProfile({ avatar, name: trimmedName, photo });
    toast.success("Profile saved");
  }, [avatar, nameError, photo, trimmedName]);

  const isUploading = uploadPercent !== null;

  return (
    <>
      <SettingsPageIntro>Manage your account information and picture.</SettingsPageIntro>

      <SettingsSection title="Profile picture">
        <div className="flex flex-col gap-4 p-4">
          <div className="flex items-center gap-4">
            <UserAvatar className="size-20" user={{ ...user, avatar, photo }} />
            <div className="flex flex-wrap gap-2">
              <Button disabled={isUploading} onClick={handlePickFile} size="sm" variant="outline">
                {photo ? "Replace picture" : "Upload picture"}
              </Button>
              {photo ? (
                <Button onClick={handleRemovePhoto} size="sm" variant="ghost">
                  Remove
                </Button>
              ) : null}
            </div>
          </div>
          <input accept={PHOTO_TYPES.join(",")} className="hidden" onChange={handleFile} ref={fileInput} type="file" />

          {isUploading ? (
            <div
              aria-label="Uploading picture"
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={uploadPercent}
              className="well h-2 overflow-hidden rounded-full"
              role="progressbar"
            >
              <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${uploadPercent}%` }} />
            </div>
          ) : null}
          {photoError ? <p className="text-destructive text-xs">{photoError}</p> : null}
          <p className="text-muted-foreground text-xs">PNG, JPG or WebP, up to 5 MB.</p>
        </div>
      </SettingsSection>

      <SettingsSection title="Personal information">
        <SettingsControlRow stacked title="Full name">
          <Input
            aria-invalid={Boolean(nameError)}
            aria-label="Full name"
            className="h-11"
            maxLength={MAX_NAME_LENGTH}
            onChange={handleNameChange}
            value={name}
          />
          {nameError ? <p className="mt-1.5 text-destructive text-xs">{nameError}</p> : null}
        </SettingsControlRow>
        <SettingsControlRow
          description="Changing your e-mail needs a verification step, which arrives with real accounts."
          stacked
          title="E-mail address"
        >
          <Input aria-label="E-mail address" className="h-11" readOnly value={user.email} />
        </SettingsControlRow>
      </SettingsSection>

      <SettingsSection title="Account">
        <SettingsControlRow title="Member since">
          <span className="text-muted-foreground text-sm">{formatMemberSince(user.createdAt)}</span>
        </SettingsControlRow>
        <SettingsSoonRow
          description="Passwords arrive with real accounts. This preview has no password."
          title="Change password"
        />
      </SettingsSection>

      <SettingsSaveBar canSave={!nameError && !isUploading} isDirty={isDirty} onCancel={handleCancel} onSave={handleSave} />
    </>
  );
}
