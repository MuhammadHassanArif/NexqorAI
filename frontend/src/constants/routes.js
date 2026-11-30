export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  projects: "/dashboard/projects",
  project: (projectId) => `/dashboard/projects/${projectId}`,
  module: (moduleId, projectId) =>
    projectId
      ? `/dashboard/modules/${moduleId}?project=${encodeURIComponent(projectId)}`
      : `/dashboard/modules/${moduleId}`,
  modules: "/dashboard/modules",
  history: "/dashboard/history",
  settings: "/dashboard/settings",
  help: "/dashboard/help",
  subscription: "/dashboard/subscription",
};