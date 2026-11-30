import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Lock, User } from "lucide-react";
import { Input } from "../../ui/Input";
import { Toggle } from "../../ui/Toggle";
import { Button } from "../../ui/Button";
import { Alert } from "../../ui/Alert";
import { UserAvatar } from "../../common/UserAvatar";
import { useAuth } from "../../../hooks/useAuth";
import { userService } from "../../../services/userService";
import { BIO_MAX_LENGTH, profileSchema } from "../../../utils/accountValidators";
import { NAME_MAX_LENGTH } from "../../../utils/validators";
import { cn } from "../../../utils/cn";

function toFormValues(user) {
  return {
    fullName: user.name ?? "",
    bio: user.bio ?? "",
    generationCompleted: user.notifications?.generationCompleted ?? true,
    productNews: user.notifications?.productNews ?? false,
  };
}

function Counter({ value, max }) {
  return (
    <span
      aria-hidden="true"
      className={cn("text-xs tabular-nums", value >= max ? "text-warning" : "text-ink-soft")}
    >
      {value}/{max}
    </span>
  );
}

// Name, bio and notification choices. "Save changes" is only active after something was changed.
export function ProfileForm() {
  const { user, setUser } = useAuth();
  const [serverError, setServerError] = useState("");
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: toFormValues(user),
  });

  const fullName = watch("fullName");
  const bio = watch("bio");
  const generationCompleted = watch("generationCompleted");
  const productNews = watch("productNews");

  // The "Changes saved" message disappears after three seconds
  useEffect(() => {
    if (!saved) return undefined;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);

  const onSubmit = async (values) => {
    setServerError("");
    setSaved(false);
    try {
      const updatedUser = await userService.updateProfile({
        fullName: values.fullName,
        bio: values.bio,
        notifications: {
          generationCompleted: values.generationCompleted,
          productNews: values.productNews,
        },
      });
      // The new name shows everywhere at once: sidebar, top bar and menus
      setUser(updatedUser);
      reset(toFormValues(updatedUser));
      setSaved(true);
    } catch (error) {
      if (error.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([field, message]) =>
          setError(field, { type: "server", message }),
        );
      } else {
        setServerError(error.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Alert message={serverError} />

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-8">
        <h2 className="text-lg font-semibold text-ink">Profile</h2>
        <p className="mt-1 text-sm text-ink-soft">This is how you appear inside NexqorAI.</p>

        <div className="mt-6 flex items-center gap-4">
          <UserAvatar name={fullName || user.name} size="lg" className="size-16 text-xl" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-ink">{fullName || user.name}</p>
            <p className="truncate text-sm text-ink-soft">{user.email}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-x-5 sm:grid-cols-2">
          <Input
            label="Full name"
            icon={User}
            autoComplete="name"
            maxLength={NAME_MAX_LENGTH}
            labelAside={<Counter value={fullName.length} max={NAME_MAX_LENGTH} />}
            error={errors.fullName?.message}
            {...register("fullName")}
          />

          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Email</p>
            <p className="flex h-12 items-center gap-2 rounded-xl border border-line bg-canvas px-4 text-base text-ink-soft">
              <Lock className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate">{user.email}</span>
            </p>
            <p className="mt-1.5 text-xs text-ink-soft">
              You log in with this email. Changing it is not available yet.
            </p>
          </div>
        </div>

        <Input
          as="textarea"
          rows={3}
          label="Bio (optional)"
          placeholder="Tell us a little about your work"
          maxLength={BIO_MAX_LENGTH}
          labelAside={<Counter value={bio.length} max={BIO_MAX_LENGTH} />}
          error={errors.bio?.message}
          {...register("bio")}
        />
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-8">
        <h2 className="text-lg font-semibold text-ink">Notifications</h2>
        <p className="mt-1 text-sm text-ink-soft">Choose what you want to hear about.</p>

        <div className="mt-6 space-y-6">
          <Toggle
            label="Generation completed"
            description="Get notified when a long-running AI task finishes."
            checked={generationCompleted}
            onChange={(value) => setValue("generationCompleted", value, { shouldDirty: true })}
          />
          <Toggle
            label="Product news and updates"
            description="Occasional updates about new NexqorAI features."
            checked={productNews}
            onChange={(value) => setValue("productNews", value, { shouldDirty: true })}
          />
        </div>
        <p className="mt-6 rounded-xl bg-primary-50 px-4 py-3 text-xs text-primary-700">
          Your choices are saved already. Emails will start once email delivery is set up.
        </p>
      </section>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
        {saved && (
          <p role="status" className="flex items-center justify-center gap-1.5 text-sm font-medium text-success">
            <Check className="size-4" aria-hidden="true" />
            Changes saved
          </p>
        )}
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}