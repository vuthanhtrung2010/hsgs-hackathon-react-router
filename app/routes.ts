import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route(
    "ranking/:randomizedCourseId",
    "routes/ranking.$randomizedCourseId.tsx",
  ),
  route(
    "ranking/sub/:id",
    "routes/ranking.sub.$id.tsx",
  ),
  route("user/:userId", "routes/user.$userId.tsx"),
  route("user/:userId/unsolved", "routes/user.$userId.unsolved.tsx"),
  route("user/:userId/submissions", "routes/user.$userId.submissions.tsx"),
  route("problems", "routes/problems.tsx"),

  // Admin routes
  route("admin", "routes/admin/layout.tsx", [
    index("routes/admin/dashboard.tsx"),
    route("announcements", "routes/admin/announcements.tsx"),
    route(
      "announcements/:randomizedCourseId/create",
      "routes/admin/announcements.create.tsx",
    ),
    route("announcements/:id/edit", "routes/admin/announcements.$id.edit.tsx"),
    route("users", "routes/admin/users.tsx"),
    route("courses", "routes/admin/courses.tsx"),
    route("sub-leaderboards", "routes/admin/sub-leaderboards.tsx"),
  ]),

  // API routes
  route("api/search-problems", "routes/api.search-problems.ts"),
  route(
    "api/announcements/course/:randomizedCourseId",
    "routes/api.announcements.ts",
  ),
  route("api/auth/login", "routes/api.auth.login.ts"),
  route("api/auth/session", "routes/api.auth.session.ts"),
  route("api/auth/logout", "routes/api.auth.logout.ts"),
  route("api/admin/stats", "routes/api.admin.stats.ts"),
  route(
    "api/admin/announcements/course/:randomizedCourseId",
    "routes/api.admin.announcements.ts",
  ),
  route("api/admin/announcements/:id", "routes/api.admin.announcements.$id.ts"),
  route(
    "api/admin/announcements/update",
    "routes/api.admin.announcements.update.ts",
  ),
  route("api/admin/users", "routes/api.admin.users.ts"),
  route("api/admin/users/:id", "routes/api.admin.users.$id.ts"),
  route("api/users/profile", "routes/api.users.profile.ts"),
  route("api/admin/sub-leaderboards", "routes/api.admin.sub-leaderboards.ts"),
  route(
    "api/admin/sub-leaderboards/course/:randomizedCourseId",
    "routes/api.admin.sub-leaderboards.course.$randomizedCourseId.ts",
  ),
  route(
    "api/admin/sub-leaderboards/:id",
    "routes/api.admin.sub-leaderboards.$id.ts",
  ),
  route(
    "api/courses/:courseId/students",
    "routes/api.courses.$courseId.students.ts",
  ),
  route(
    "api/admin/sub-leaderboards/course/:randomizedCourseId/students",
    "routes/api.admin.sub-leaderboards.course.$randomizedCourseId.students.ts",
  ),

  // 404 catch-all
  route("*", "routes/404.tsx"),
] satisfies RouteConfig;
