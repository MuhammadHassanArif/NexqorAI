import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { PasswordInput } from "../../ui/PasswordInput";
import { Button } from "../../ui/Button";
import { Alert } from "../../ui/Alert";
import { PasswordStrength } from "../auth/PasswordStrength";
import { userService } from "../../../services/userService";
import { passwordChangeSchema } from "../../../utils/accountValidators";
import { PASSWORDS_MISMATCH_MESSAGE } from "../../../utils/validators";

const PASSWORD_HELP_ID = "change-password-help";

// Change the password. The current password is required, even though the user is logged in.
export function PasswordForm() {
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    getValues,
    trigger,
    setError,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm({
    resolver: zodResolver(passwordChangeSchema),
    mode: "onTouched",
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  // When the new password changes, check the "confirm" field again
  useEffect(() => {
    if (getValues("confirmPassword")) trigger("confirmPassword");
  }, [newPassword, getValues, trigger]);

  // The "passwords match" rule only runs when every other field is valid, so the mismatch is also shown live
  const confirmMismatch =
    touchedFields.confirmPassword && confirmPassword.length > 0 && confirmPassword !== newPassword;
  const confirmError =
    errors.confirmPassword?.message || (confirmMismatch ? PASSWORDS_MISMATCH_MESSAGE : "");

  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => setDone(false), 6000);
    return () => clearTimeout(timer);
  }, [done]);

  const onSubmit = async (values) => {
    setServerError("");
    setDone(false);
    try {
      await userService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset();
      setDone(true);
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
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-line bg-white p-5 sm:p-8"
    >
      <h2 className="text-lg font-semibold text-ink">Change password</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Use a password you do not use anywhere else. Your other devices will be logged out.
      </p>

      <div className="mt-6 max-w-md space-y-1">
        <Alert message={serverError} />

        {done && (
          <p
            role="status"
            className="mb-4 flex items-start gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm text-ink"
          >
            <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            Password changed. Your other devices will be logged out within a few minutes.
          </p>
        )}

        <PasswordInput
          label="Current password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />

        <PasswordInput
          label="New password"
          autoComplete="new-password"
          describedBy={PASSWORD_HELP_ID}
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordStrength id={PASSWORD_HELP_ID} password={newPassword} />

        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          error={confirmError}
          {...register("confirmPassword")}
        />

        <Button type="submit" loading={isSubmitting} className="mt-3 w-full sm:w-auto">
          {isSubmitting ? "Changing..." : "Change password"}
        </Button>
      </div>
    </form>
  );
}