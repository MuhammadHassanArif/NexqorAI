import { Modal } from "./Modal";
import { Button } from "./Button";
import { Alert } from "./Alert";

// "Are you sure?" window.
// tone="danger" (red button) is for deleting. tone="primary" (purple button) is for a normal choice, like upgrading.
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  loading = false,
  error = "",
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={description}
      className="max-w-md"
    >
      <Alert message={error} />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          loading={loading}
          className={tone === "danger" ? "bg-danger text-white shadow-none hover:bg-danger/90" : undefined}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}