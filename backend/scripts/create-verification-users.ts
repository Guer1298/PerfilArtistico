import dotenv from "dotenv";
import { PrismaClient, type UserRole } from "@prisma/client";
import { hashPassword } from "../src/utils/password";

dotenv.config();

const prisma = new PrismaClient();
const password = "Password123!";

const users = [
  {
    email: "verificacion.admin@perfilartistico.com",
    firstName: "Admin",
    lastName: "Verificacion",
    displayName: "Admin Verificacion",
    role: "PLATFORM_ADMIN" as UserRole,
    city: "Bogota"
  },
  {
    email: "verificacion.manager@perfilartistico.com",
    firstName: "Manager",
    lastName: "Verificacion",
    displayName: "Manager Verificacion",
    role: "MANAGER" as UserRole,
    city: "Medellin"
  },
  {
    email: "verificacion.artist@perfilartistico.com",
    firstName: "Artista",
    lastName: "Verificacion",
    displayName: "Artista Verificacion",
    role: "ARTIST" as UserRole,
    city: "Cali"
  },
  {
    email: "verificacion.follower@perfilartistico.com",
    firstName: "Seguidor",
    lastName: "Verificacion",
    displayName: "Seguidor Verificacion",
    role: "FOLLOWER" as UserRole,
    city: "Barranquilla"
  }
] as const;

async function upsertUser(input: (typeof users)[number], passwordHash: string) {
  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      displayName: input.displayName,
      role: input.role,
      status: "ACTIVE",
      city: input.city,
      country: "Colombia",
      deletedAt: null
    },
    create: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      displayName: input.displayName,
      role: input.role,
      status: "ACTIVE",
      city: input.city,
      country: "Colombia"
    }
  });
}

async function main() {
  const passwordHash = await hashPassword(password);
  const [admin, manager, artist, follower] = await Promise.all(users.map((user) => upsertUser(user, passwordHash)));

  const category = await prisma.artistCategory.upsert({
    where: { slug: "verificacion" },
    update: {
      name: "Verificacion",
      description: "Categoria para pruebas funcionales del producto.",
      icon: "check-circle",
      color: "#1F8A70",
      isActive: true,
      deletedAt: null
    },
    create: {
      name: "Verificacion",
      slug: "verificacion",
      description: "Categoria para pruebas funcionales del producto.",
      icon: "check-circle",
      color: "#1F8A70"
    }
  });

  const discipline = await prisma.artisticDiscipline.upsert({
    where: { slug: "verificacion-multidisciplinaria" },
    update: {
      name: "Verificacion multidisciplinaria",
      type: "MULTIDISCIPLINARY",
      description: "Disciplina creada para validar flujos de artista.",
      isActive: true,
      deletedAt: null
    },
    create: {
      name: "Verificacion multidisciplinaria",
      slug: "verificacion-multidisciplinaria",
      type: "MULTIDISCIPLINARY",
      description: "Disciplina creada para validar flujos de artista."
    }
  });

  const artistProfile = await prisma.artistProfile.upsert({
    where: { ownerId: artist.id },
    update: {
      categoryId: category.id,
      slug: "verificacion-artista",
      stageName: "Artista Verificacion",
      legalName: "Artista Verificacion",
      artistType: "MULTIDISCIPLINARY",
      status: "PUBLISHED",
      biography:
        "Perfil de prueba para validar paneles, permisos, portafolio, solicitudes, manager y administracion.",
      shortBio: "Perfil demo para verificar funcionamiento por rol.",
      city: "Cali",
      country: "Colombia",
      availability: "Disponible para pruebas funcionales",
      website: "https://perfilartistico.com/verificacion-artista",
      profileImageUrl: "https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&w=500&q=80",
      coverImageUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80",
      isVerified: true,
      isFeatured: true,
      seoTitle: "Artista Verificacion | PerfilArtistico",
      seoDescription: "Perfil de prueba para verificar funcionamiento por rol.",
      metadata: { source: "verification-users" },
      publishedAt: new Date(),
      deletedAt: null
    },
    create: {
      ownerId: artist.id,
      categoryId: category.id,
      slug: "verificacion-artista",
      stageName: "Artista Verificacion",
      legalName: "Artista Verificacion",
      artistType: "MULTIDISCIPLINARY",
      status: "PUBLISHED",
      biography:
        "Perfil de prueba para validar paneles, permisos, portafolio, solicitudes, manager y administracion.",
      shortBio: "Perfil demo para verificar funcionamiento por rol.",
      city: "Cali",
      country: "Colombia",
      availability: "Disponible para pruebas funcionales",
      website: "https://perfilartistico.com/verificacion-artista",
      profileImageUrl: "https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&w=500&q=80",
      coverImageUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80",
      isVerified: true,
      isFeatured: true,
      seoTitle: "Artista Verificacion | PerfilArtistico",
      seoDescription: "Perfil de prueba para verificar funcionamiento por rol.",
      metadata: { source: "verification-users" },
      publishedAt: new Date()
    }
  });

  await prisma.artistDiscipline.upsert({
    where: {
      artistProfileId_disciplineId: {
        artistProfileId: artistProfile.id,
        disciplineId: discipline.id
      }
    },
    update: {},
    create: {
      artistProfileId: artistProfile.id,
      disciplineId: discipline.id
    }
  });

  await prisma.managerArtist.upsert({
    where: {
      managerId_artistProfileId: {
        managerId: manager.id,
        artistProfileId: artistProfile.id
      }
    },
    update: { deletedAt: null },
    create: {
      managerId: manager.id,
      artistProfileId: artistProfile.id
    }
  });

  const portfolioItem = await prisma.portfolioItem.findFirst({
    where: { artistProfileId: artistProfile.id, slug: "pieza-verificacion", deletedAt: null }
  });

  if (portfolioItem) {
    await prisma.portfolioItem.update({
      where: { id: portfolioItem.id },
      data: {
        title: "Pieza de verificacion",
        description: "Elemento de portafolio para comprobar el dashboard de artista.",
        mediaType: "IMAGE",
        mediaUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=500&q=80",
        year: 2026,
        role: "Demo",
        location: "Colombia",
        isFeatured: true,
        status: "PUBLISHED",
        tags: ["verificacion", "demo"],
        deletedAt: null
      }
    });
  } else {
    await prisma.portfolioItem.create({
      data: {
        artistProfileId: artistProfile.id,
        title: "Pieza de verificacion",
        slug: "pieza-verificacion",
        description: "Elemento de portafolio para comprobar el dashboard de artista.",
        mediaType: "IMAGE",
        mediaUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=500&q=80",
        year: 2026,
        role: "Demo",
        location: "Colombia",
        isFeatured: true,
        status: "PUBLISHED",
        tags: ["verificacion", "demo"]
      }
    });
  }

  const event = await prisma.event.upsert({
    where: { slug: "evento-verificacion" },
    update: {
      artistProfileId: artistProfile.id,
      ownerId: artist.id,
      title: "Evento de verificacion",
      description: "Evento publicado para validar paneles y listados.",
      type: "ARTIST_EVENT",
      status: "PUBLISHED",
      startsAt: new Date("2026-08-15T20:00:00.000Z"),
      venueName: "Teatro Demo",
      city: "Bogota",
      country: "Colombia",
      isFeatured: true,
      deletedAt: null
    },
    create: {
      artistProfileId: artistProfile.id,
      ownerId: artist.id,
      slug: "evento-verificacion",
      title: "Evento de verificacion",
      description: "Evento publicado para validar paneles y listados.",
      type: "ARTIST_EVENT",
      status: "PUBLISHED",
      startsAt: new Date("2026-08-15T20:00:00.000Z"),
      venueName: "Teatro Demo",
      city: "Bogota",
      country: "Colombia",
      isFeatured: true
    }
  });

  const campaign = await prisma.campaign.upsert({
    where: { slug: "campana-verificacion" },
    update: {
      artistProfileId: artistProfile.id,
      ownerId: artist.id,
      title: "Campana de verificacion",
      description: "Campana activa para comprobar paneles y permisos.",
      type: "PORTFOLIO_LAUNCH",
      status: "ACTIVE",
      startsAt: new Date("2026-06-01T00:00:00.000Z"),
      endsAt: new Date("2026-09-01T00:00:00.000Z"),
      goal: "Validar el flujo completo de campanas.",
      isFeatured: true,
      deletedAt: null
    },
    create: {
      artistProfileId: artistProfile.id,
      ownerId: artist.id,
      slug: "campana-verificacion",
      title: "Campana de verificacion",
      description: "Campana activa para comprobar paneles y permisos.",
      type: "PORTFOLIO_LAUNCH",
      status: "ACTIVE",
      startsAt: new Date("2026-06-01T00:00:00.000Z"),
      endsAt: new Date("2026-09-01T00:00:00.000Z"),
      goal: "Validar el flujo completo de campanas.",
      isFeatured: true
    }
  });

  const opportunity = await prisma.opportunity.upsert({
    where: { slug: "oportunidad-verificacion" },
    update: {
      authorId: admin.id,
      title: "Oportunidad de verificacion",
      description: "Convocatoria abierta para validar postulaciones.",
      type: "CULTURAL_CALL",
      status: "OPEN",
      city: "Bogota",
      country: "Colombia",
      modality: "HYBRID",
      deadline: new Date("2026-12-15T23:59:59.000Z"),
      requirements: ["Perfil completo", "Portafolio publicado"],
      isFeatured: true,
      publishedAt: new Date(),
      deletedAt: null
    },
    create: {
      authorId: admin.id,
      slug: "oportunidad-verificacion",
      title: "Oportunidad de verificacion",
      description: "Convocatoria abierta para validar postulaciones.",
      type: "CULTURAL_CALL",
      status: "OPEN",
      city: "Bogota",
      country: "Colombia",
      modality: "HYBRID",
      deadline: new Date("2026-12-15T23:59:59.000Z"),
      requirements: ["Perfil completo", "Portafolio publicado"],
      isFeatured: true,
      publishedAt: new Date()
    }
  });

  await prisma.opportunityApplication.upsert({
    where: {
      opportunityId_artistProfileId: {
        opportunityId: opportunity.id,
        artistProfileId: artistProfile.id
      }
    },
    update: {
      applicantId: artist.id,
      managerId: manager.id,
      coverLetter: "Postulacion de verificacion para validar el flujo.",
      status: "PENDING",
      deletedAt: null
    },
    create: {
      opportunityId: opportunity.id,
      artistProfileId: artistProfile.id,
      applicantId: artist.id,
      managerId: manager.id,
      coverLetter: "Postulacion de verificacion para validar el flujo.",
      status: "PENDING"
    }
  });

  const contactRequest = await prisma.contactRequest.findFirst({
    where: {
      artistProfileId: artistProfile.id,
      email: follower.email,
      subject: "Solicitud de verificacion",
      deletedAt: null
    }
  });

  if (!contactRequest) {
    await prisma.contactRequest.create({
      data: {
        artistProfileId: artistProfile.id,
        requesterId: follower.id,
        name: follower.displayName,
        email: follower.email,
        phone: "+57 300 000 0000",
        subject: "Solicitud de verificacion",
        message: "Solicitud creada para probar paneles de artista, manager y admin.",
        status: "PENDING",
        metadata: { source: "verification-users" }
      }
    });
  }

  await prisma.follow.upsert({
    where: {
      followerId_artistProfileId: {
        followerId: follower.id,
        artistProfileId: artistProfile.id
      }
    },
    update: { deletedAt: null },
    create: {
      followerId: follower.id,
      artistProfileId: artistProfile.id
    }
  });

  await prisma.favorite.upsert({
    where: {
      userId_artistProfileId: {
        userId: follower.id,
        artistProfileId: artistProfile.id
      }
    },
    update: { deletedAt: null },
    create: {
      userId: follower.id,
      artistProfileId: artistProfile.id
    }
  });

  await prisma.review.upsert({
    where: {
      artistProfileId_reviewerId: {
        artistProfileId: artistProfile.id,
        reviewerId: follower.id
      }
    },
    update: {
      rating: 5,
      title: "Review de verificacion",
      comment: "Resena creada para validar el flujo publico y autenticado.",
      isPublished: true,
      deletedAt: null
    },
    create: {
      artistProfileId: artistProfile.id,
      reviewerId: follower.id,
      rating: 5,
      title: "Review de verificacion",
      comment: "Resena creada para validar el flujo publico y autenticado.",
      isPublished: true
    }
  });

  const interaction = await prisma.interactionEvent.findFirst({
    where: {
      userId: follower.id,
      artistProfileId: artistProfile.id,
      type: "PROFILE_VIEW",
      targetType: "ArtistProfile",
      targetId: artistProfile.id
    }
  });

  if (!interaction) {
    await prisma.interactionEvent.create({
      data: {
        userId: follower.id,
        artistProfileId: artistProfile.id,
        type: "PROFILE_VIEW",
        targetType: "ArtistProfile",
        targetId: artistProfile.id,
        metadata: { source: "verification-users" }
      }
    });
  }

  const activityEntries = [
    { userId: admin.id, action: "VERIFY_ADMIN_READY", entityType: "User", entityId: admin.id },
    { userId: manager.id, action: "VERIFY_MANAGER_READY", entityType: "User", entityId: manager.id },
    { userId: artist.id, action: "VERIFY_ARTIST_READY", entityType: "ArtistProfile", entityId: artistProfile.id },
    { userId: follower.id, action: "VERIFY_FOLLOWER_READY", entityType: "User", entityId: follower.id },
    { userId: artist.id, action: "VERIFY_EVENT_READY", entityType: "Event", entityId: event.id },
    { userId: artist.id, action: "VERIFY_CAMPAIGN_READY", entityType: "Campaign", entityId: campaign.id }
  ];

  for (const entry of activityEntries) {
    const existing = await prisma.activityLog.findFirst({
      where: {
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId
      }
    });

    if (!existing) {
      await prisma.activityLog.create({ data: { ...entry, metadata: { source: "verification-users" } } });
    }
  }

  const [portfolioCount, followerCount, favoriteCount] = await Promise.all([
    prisma.portfolioItem.count({ where: { artistProfileId: artistProfile.id, deletedAt: null } }),
    prisma.follow.count({ where: { artistProfileId: artistProfile.id, deletedAt: null } }),
    prisma.favorite.count({ where: { artistProfileId: artistProfile.id, deletedAt: null } })
  ]);

  await prisma.artistProfile.update({
    where: { id: artistProfile.id },
    data: {
      portfolioCount,
      followerCount,
      favoriteCount,
      profileViews: { increment: interaction ? 0 : 1 }
    }
  });

  console.info("Usuarios de verificacion creados/actualizados:");
  for (const user of users) {
    console.info(`- ${user.email} (${user.role})`);
  }
  console.info(`Password comun: ${password}`);
  console.info(`Perfil artista: ${artistProfile.slug}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
