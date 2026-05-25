import { ReportStatus } from "@prisma/client";
import { z } from "zod";

export const createReportSchema = z.object({
  targetType: z.enum(["ArtistProfile", "PortfolioItem", "Review", "Event", "Campaign", "Opportunity"]),
  targetId: z.string().min(1),
  reason: z.string().min(3).max(180),
  details: z.string().max(1500).optional().nullable()
});

export const reportParamsSchema = z.object({ id: z.string().min(1) });
export const updateReportStatusSchema = z.object({ status: z.nativeEnum(ReportStatus) });
