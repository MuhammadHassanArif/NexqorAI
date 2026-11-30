import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Check, Folder, History, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/common/PageHeader";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Skeleton } from "../../components/ui/Skeleton";
import { GenerationDetailModal } from "../../components/features/history/GenerationDetailModal";
import { GenerationRow } from "../../components/features/history/GenerationRow";
import { ProjectFormModal } from "../../components/features/projects/ProjectFormModal";
import { ProjectProgress } from "../../components/features/projects/ProjectProgress";
import { MODULES } from "../../constants/modules";
import { MODULE_INPUTS } from "../../constants/moduleInputs";
import { PROJECT_STATUS_LABELS, getCategoryTheme } from "../../constants/projects";
import { ROUTES } from "../../constants/routes";
import { useApiData } from "../../hooks/useApiData";
import { usePageTitle } from "../../hooks/usePageTitle";
import { generationService } from "../../services/generationService";
import { projectService } from "../../services/projectService";
import { formatDate } from "../../utils/formatDate";
import { cn } from "../../utils/cn";

const AVAILABLE_MODULES = MODULES.filter((module) => MODULE_INPUTS[module.id]?.available);

export function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const {
    data: project,
    error,
    isLoading,
    reload,
  } = useApiData(() => projectService.get(projectId), projectId);

  const {
    data: generations,
    error: historyError,
    isLoading: historyLoading,
    reload: reloadHistory,
  } = useApiData(() => generationService.list({ projectId }), `project-history-${projectId}`);

  usePageTitle(project ? `${project.name} | NexqorAI` : "Project | NexqorAI");

  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteState, setDeleteState] = useState({ loading: false, error: "" });
  const [statusBusy, setStatusBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [viewing, setViewing] = useState(null);
  const [deletingGeneration, setDeletingGeneration] = useState(null);
  const [generationDeleteState, setGenerationDeleteState] = useState({ loading: false, error: "" });
  const [busyGenerationId, setBusyGenerationId] = useState(null);

  const theme = project ? getCategoryTheme(project.category) : null;
  const isCompleted = project?.status === "completed";

  const toggleStatus = async () => {
    if (!project) return;
    setActionError("");
    setStatusBusy(true);
    try {
      await projectService.update(project.id, {
        status: isCompleted ? "in_progress" : "completed",
      });
      reload();
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setStatusBusy(false);
    }
  };

  const confirmDelete = async () => {
    setDeleteState({ loading: true, error: "" });
    try {
      await projectService.remove(project.id);
      navigate(ROUTES.projects, { replace: true });
    } catch (requestError) {
      setDeleteState({ loading: false, error: requestError.message });
    }
  };

  const toggleFavorite = async (generation) => {
    setActionError("");
    setBusyGenerationId(generation.id);
    try {
      await generationService.update(generation.id, { favorite: !generation.favorite });
      reloadHistory();
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusyGenerationId(null);
    }
  };

  const confirmDeleteGeneration = async () => {
    setGenerationDeleteState({ loading: true, error: "" });
    try {
      await generationService.remove(deletingGeneration.id);
      setDeletingGeneration(null);
      setGenerationDeleteState({ loading: false, error: "" });
      reloadHistory();
    } catch (requestError) {
      setGenerationDeleteState({ loading: false, error: requestError.message });
    }
  };

  if (error && !project) {
    return (
      <div className="space-y-6">
        <Link
          to={ROUTES.projects}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-ink-soft outline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-primary-500"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          My Projects
        </Link>
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    );
  }

  if (isLoading && !project) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-24 rounded-3xl" />
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={ROUTES.projects}
          className="mb-4 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-ink-soft outline-offset-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary-500"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          My Projects
        </Link>
        <PageHeader
          title={project.name}
          description={project.description || "No description yet."}
          actions={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Button
                variant="outline"
                onClick={toggleStatus}
                loading={statusBusy}
                leftIcon={
                  isCompleted ? (
                    <RotateCcw className="size-4" aria-hidden="true" />
                  ) : (
                    <Check className="size-4" aria-hidden="true" />
                  )
                }
              >
                {isCompleted ? "Reopen" : "Mark completed"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setEditing(true)}
                leftIcon={<Pencil className="size-4" aria-hidden="true" />}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteOpen(true)}
                leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
                className="text-danger hover:border-danger/30 hover:bg-danger/10 hover:text-danger"
              >
                Delete
              </Button>
            </div>
          }
        />
      </div>

      <Alert message={actionError} />

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("grid size-11 place-items-center rounded-2xl", theme.soft, theme.text)}>
            <Folder className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">
            {project.category}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium",
              isCompleted ? "bg-success/10 text-success" : "bg-primary-50 text-primary-700",
            )}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-ink-soft">
            <Calendar className="size-3.5" aria-hidden="true" />
            {project.dueDate ? `Due ${formatDate(project.dueDate)}` : "No due date"}
          </span>
        </div>
        <div className="mt-6 max-w-md">
          <p className="mb-2 text-xs font-medium text-ink-soft">Progress</p>
          <ProjectProgress value={project.progress} barClass={theme.bar} />
        </div>
      </section>

      <section aria-labelledby="project-modules-heading">
        <h2 id="project-modules-heading" className="text-lg font-semibold text-ink">
          Generate for this project
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          The result is saved here and in Generation History.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {AVAILABLE_MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <li key={module.id}>
                <Link
                  to={ROUTES.module(module.id, project.id)}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 outline-offset-2 transition-shadow hover:shadow-glass focus-visible:outline-2 focus-visible:outline-primary-500"
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl",
                      module.theme.soft,
                      module.theme.text,
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{module.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-primary-600">
                      <Plus className="size-3" aria-hidden="true" />
                      New result
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="project-history-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="project-history-heading" className="text-lg font-semibold text-ink">
              Results for this project
            </h2>
            <p className="mt-1 text-sm text-ink-soft">AI output that was saved against {project.name}.</p>
          </div>
          <Link to={ROUTES.history} className="text-sm font-semibold text-primary-600 hover:underline">
            All history
          </Link>
        </div>

        <div className="mt-4">
          {historyError && !generations ? (
            <ErrorState message={historyError.message} onRetry={reloadHistory} />
          ) : historyLoading && !generations ? (
            <div className="space-y-3">
              <Skeleton className="h-16 rounded-2xl" />
              <Skeleton className="h-16 rounded-2xl" />
            </div>
          ) : generations.length === 0 ? (
            <EmptyState
              icon={History}
              title="No results for this project yet"
              description="Choose a module above. Pick this project when you generate, and the result shows up here."
            />
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
              {generations.map((generation) => (
                <GenerationRow
                  key={generation.id}
                  generation={generation}
                  busy={busyGenerationId === generation.id}
                  onView={setViewing}
                  onToggleFavorite={toggleFavorite}
                  onDelete={setDeletingGeneration}
                />
              ))}
            </ul>
          )}
        </div>
      </section>

      <ProjectFormModal
        open={editing}
        project={project}
        onClose={() => setEditing(false)}
        onSaved={() => {
          setEditing(false);
          reload();
        }}
      />

      <GenerationDetailModal generation={viewing} onClose={() => setViewing(null)} />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteState({ loading: false, error: "" });
        }}
        onConfirm={confirmDelete}
        title={`Delete “${project.name}”?`}
        description="This removes the project. Saved AI results stay in your history, without this project name."
        confirmLabel="Delete project"
        loading={deleteState.loading}
        error={deleteState.error}
      />

      <ConfirmDialog
        open={Boolean(deletingGeneration)}
        onClose={() => {
          setDeletingGeneration(null);
          setGenerationDeleteState({ loading: false, error: "" });
        }}
        onConfirm={confirmDeleteGeneration}
        title="Delete this result?"
        description="It will be removed from your history. It still counts in this month's usage."
        confirmLabel="Delete result"
        loading={generationDeleteState.loading}
        error={generationDeleteState.error}
      />
    </div>
  );
}
