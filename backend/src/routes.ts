import { Router } from "express";
import { successResponse } from "./utils/response";
import { authRoutes } from "./modules/auth/auth.routes";
import { usersRoutes } from "./modules/users/users.routes";
import { artistsRoutes, adminArtistsRoutes } from "./modules/artists/artists.routes";
import { artistCategoriesRoutes } from "./modules/artist-categories/artist-categories.routes";
import { disciplinesRoutes } from "./modules/disciplines/disciplines.routes";
import { artistPortfolioRoutes, portfolioRoutes } from "./modules/portfolio/portfolio.routes";
import { artistServicesRoutes, servicesRoutes } from "./modules/services/services.routes";
import { artistExperiencesRoutes, experiencesRoutes } from "./modules/experiences/experiences.routes";
import { artistAchievementsRoutes, achievementsRoutes } from "./modules/achievements/achievements.routes";
import { artistEducationRoutes, educationRoutes } from "./modules/education/education.routes";
import { artistSocialLinksRoutes, socialLinksRoutes } from "./modules/social-links/social-links.routes";
import { adminManagersRoutes, managerRoutes } from "./modules/managers/managers.routes";
import { contactRequestsRoutes } from "./modules/contact-requests/contact-requests.routes";
import { bookingRequestsRoutes } from "./modules/booking-requests/booking-requests.routes";
import { collaborationRequestsRoutes } from "./modules/collaboration-requests/collaboration-requests.routes";
import { adminRequestsRoutes, artistRequestsRoutes } from "./modules/requests/requests.routes";
import { opportunitiesRoutes, opportunityApplicationsRoutes, adminOpportunitiesRoutes } from "./modules/opportunities/opportunities.routes";
import { eventsRoutes, adminEventsRoutes } from "./modules/events/events.routes";
import { campaignsRoutes, adminCampaignsRoutes } from "./modules/campaigns/campaigns.routes";
import { articlesRoutes, adminArticlesRoutes } from "./modules/articles/articles.routes";
import { artistReviewsRoutes, reviewsRoutes } from "./modules/reviews/reviews.routes";
import { artistFollowsRoutes, meFollowsRoutes } from "./modules/follows/follows.routes";
import { artistFavoritesRoutes, meFavoritesRoutes } from "./modules/favorites/favorites.routes";
import { mediaRoutes } from "./modules/media/media.routes";
import { notificationsRoutes } from "./modules/notifications/notifications.routes";
import { analyticsRoutes } from "./modules/analytics/analytics.routes";
import { adminDashboardRoutes, artistDashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { reportsRoutes, adminReportsRoutes } from "./modules/reports/reports.routes";
import { adminRoutes } from "./modules/admin/admin.routes";
import { homeRoutes } from "./modules/home/home.routes";
import { catalogRoutes } from "./modules/catalog/catalog.routes";

export const routes = Router();

routes.get("/health", (_req, res) => {
  return successResponse(res, "PerfilArtistico API operativa", {
    service: "perfilartistico-api",
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

routes.use("/auth", authRoutes);
routes.use("/users", usersRoutes);

routes.use("/home", homeRoutes);
routes.use("/catalog", catalogRoutes);
routes.use("/artist-categories", artistCategoriesRoutes);
routes.use("/disciplines", disciplinesRoutes);

routes.use(
  "/artists",
  artistPortfolioRoutes,
  artistServicesRoutes,
  artistExperiencesRoutes,
  artistAchievementsRoutes,
  artistEducationRoutes,
  artistSocialLinksRoutes,
  artistRequestsRoutes,
  artistReviewsRoutes,
  artistFollowsRoutes,
  artistFavoritesRoutes,
  artistsRoutes
);

routes.use("/portfolio", portfolioRoutes);
routes.use("/services", servicesRoutes);
routes.use("/experience", experiencesRoutes);
routes.use("/achievements", achievementsRoutes);
routes.use("/education", educationRoutes);
routes.use("/social-links", socialLinksRoutes);

routes.use("/contact-requests", contactRequestsRoutes);
routes.use("/booking-requests", bookingRequestsRoutes);
routes.use("/collaboration-requests", collaborationRequestsRoutes);

routes.use("/opportunities", opportunitiesRoutes);
routes.use("/opportunity-applications", opportunityApplicationsRoutes);
routes.use("/events", eventsRoutes);
routes.use("/campaigns", campaignsRoutes);
routes.use("/articles", articlesRoutes);
routes.use("/reviews", reviewsRoutes);
routes.use("/reports", reportsRoutes);
routes.use("/media", mediaRoutes);
routes.use("/notifications", notificationsRoutes);
routes.use("/analytics", analyticsRoutes);

routes.use("/me", meFollowsRoutes, meFavoritesRoutes);
routes.use("/artist", artistDashboardRoutes);
routes.use("/manager", managerRoutes);
routes.use(
  "/admin",
  adminDashboardRoutes,
  adminArtistsRoutes,
  adminManagersRoutes,
  adminRequestsRoutes,
  adminOpportunitiesRoutes,
  adminEventsRoutes,
  adminCampaignsRoutes,
  adminArticlesRoutes,
  adminReportsRoutes,
  adminRoutes
);
