import { PrismaClient, type ArtistProfile } from "@prisma/client";
import { hashPassword } from "../src/utils/password";
import { uniqueSlug, slugify } from "../src/utils/slug";

const prisma = new PrismaClient();

const demoPassword = "Password123!";

const cities = ["Bogota", "Medellin", "Cali", "Barranquilla", "Cartagena", "Pereira", "Manizales", "Bucaramanga"];

function assertSeedIsAllowed() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
    throw new Error(
      "Seed bloqueado en produccion. Este script elimina datos antes de crear datos demo. Define ALLOW_DESTRUCTIVE_SEED=true solo si entiendes el impacto y estas usando una base demo."
    );
  }
}

async function clearDatabase() {
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.interactionEvent.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.review.deleteMany();
  await prisma.opportunityApplication.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.article.deleteMany();
  await prisma.event.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.collaborationRequest.deleteMany();
  await prisma.bookingRequest.deleteMany();
  await prisma.contactRequest.deleteMany();
  await prisma.managerArtist.deleteMany();
  await prisma.socialLink.deleteMany();
  await prisma.education.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.serviceOffer.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.artistDiscipline.deleteMany();
  await prisma.artistProfile.deleteMany();
  await prisma.artisticDiscipline.deleteMany();
  await prisma.artistCategory.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  assertSeedIsAllowed();
  await clearDatabase();

  const passwordHash = await hashPassword(demoPassword);

  const admin = await prisma.user.create({
    data: {
      email: "platform@perfilartistico.com",
      passwordHash,
      firstName: "Ana",
      lastName: "Plataforma",
      displayName: "Ana Plataforma",
      role: "PLATFORM_ADMIN",
      city: "Bogota",
      country: "Colombia"
    }
  });

  const manager = await prisma.user.create({
    data: {
      email: "manager@perfilartistico.com",
      passwordHash,
      firstName: "Mateo",
      lastName: "Rojas",
      displayName: "Mateo Rojas Manager",
      role: "MANAGER",
      city: "Medellin",
      country: "Colombia"
    }
  });

  const followers = await Promise.all(
    [
      ["follower@perfilartistico.com", "Camila", "Torres", "Bogota"],
      ["sofia.fan@perfilartistico.com", "Sofia", "Marin", "Cali"],
      ["andres.curador@perfilartistico.com", "Andres", "Mejia", "Cartagena"]
    ].map(([email, firstName, lastName, city]) =>
      prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          displayName: `${firstName} ${lastName}`,
          role: "FOLLOWER",
          city,
          country: "Colombia"
        }
      })
    )
  );

  const artistUsers = await Promise.all(
    [
      ["artist@perfilartistico.com", "Lucia", "Vega", "Lucia Vega"],
      ["nicolas.son@perfilartistico.com", "Nicolas", "Sanchez", "Nicolas Son"],
      ["mar.viva@perfilartistico.com", "Mariana", "Quintero", "Mar Viva"],
      ["daniel.rueda@perfilartistico.com", "Daniel", "Rueda", "Dani Rueda"],
      ["valentina.luz@perfilartistico.com", "Valentina", "Mora", "Valentina Luz"],
      ["carlos.frame@perfilartistico.com", "Carlos", "Pardo", "Carlos Frame"],
      ["lina.tinta@perfilartistico.com", "Lina", "Gomez", "Lina Tinta"],
      ["tomas.beat@perfilartistico.com", "Tomas", "Alvarez", "Tomas Beat"]
    ].map(([email, firstName, lastName, displayName], index) =>
      prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          displayName,
          role: "ARTIST",
          city: cities[index],
          country: "Colombia"
        }
      })
    )
  );

  const categories = await Promise.all(
    [
      ["Musica en vivo", "Perfiles de musica, canto, DJ y produccion", "music", "#DCA54A"],
      ["Escena y movimiento", "Danza, teatro, performance y circo", "sparkles", "#B84A3D"],
      ["Imagen y audiovisual", "Fotografia, cine, video y artes visuales", "camera", "#1F8A70"],
      ["Letras y creacion", "Escritura, comedia y narrativas", "book-open", "#202238"]
    ].map(([name, description, icon, color]) =>
      prisma.artistCategory.create({
        data: {
          name,
          slug: slugify(name),
          description,
          icon,
          color
        }
      })
    )
  );

  const disciplines = await Promise.all(
    [
      ["Canto latino", "MUSIC"],
      ["Percusion afrocolombiana", "MUSIC"],
      ["Danza contemporanea", "DANCE"],
      ["Teatro fisico", "THEATER"],
      ["Fotografia editorial", "PHOTOGRAPHY"],
      ["Realizacion audiovisual", "AUDIOVISUAL"],
      ["Ilustracion mural", "VISUAL_ARTS"],
      ["DJ y produccion", "PRODUCTION"],
      ["Comedia escenica", "COMEDY"],
      ["Moda experimental", "FASHION"]
    ].map(([name, type]) =>
      prisma.artisticDiscipline.create({
        data: {
          name,
          slug: slugify(name),
          type: type as never,
          description: `Disciplina de ${name.toLowerCase()} con foco profesional.`
        }
      })
    )
  );

  const profileSeeds = [
    {
      stageName: "Lucia Vega",
      legalName: "Lucia Vega Torres",
      artistType: "SINGER",
      city: "Bogota",
      category: categories[0],
      disciplineIndexes: [0, 1],
      shortBio: "Cantautora bogotana de raiz latinoamericana y electronica suave.",
      image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81"
    },
    {
      stageName: "Nicolas Son",
      legalName: "Nicolas Sanchez",
      artistType: "MUSICIAN",
      city: "Medellin",
      category: categories[0],
      disciplineIndexes: [1, 7],
      shortBio: "Percusionista y productor con sonidos del Caribe y el Pacifico.",
      image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d"
    },
    {
      stageName: "Mar Viva",
      legalName: "Mariana Quintero",
      artistType: "DANCER",
      city: "Cali",
      category: categories[1],
      disciplineIndexes: [2, 3],
      shortBio: "Creadora escenica con cuerpo, memoria y territorio.",
      image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad"
    },
    {
      stageName: "Dani Rueda",
      legalName: "Daniel Rueda",
      artistType: "ACTOR",
      city: "Barranquilla",
      category: categories[1],
      disciplineIndexes: [3, 8],
      shortBio: "Actor y comediante de escena contemporanea.",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d"
    },
    {
      stageName: "Valentina Luz",
      legalName: "Valentina Mora",
      artistType: "VISUAL_ARTIST",
      city: "Cartagena",
      category: categories[2],
      disciplineIndexes: [6, 9],
      shortBio: "Artista visual enfocada en color, muralismo y moda.",
      image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1"
    },
    {
      stageName: "Carlos Frame",
      legalName: "Carlos Pardo",
      artistType: "PHOTOGRAPHER",
      city: "Pereira",
      category: categories[2],
      disciplineIndexes: [4, 5],
      shortBio: "Fotografo editorial y documental para proyectos culturales.",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e"
    },
    {
      stageName: "Lina Tinta",
      legalName: "Lina Gomez",
      artistType: "WRITER",
      city: "Manizales",
      category: categories[3],
      disciplineIndexes: [8],
      shortBio: "Narradora oral, guionista y escritora de cronica cultural.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330"
    },
    {
      stageName: "Tomas Beat",
      legalName: "Tomas Alvarez",
      artistType: "DJ",
      city: "Bucaramanga",
      category: categories[0],
      disciplineIndexes: [7, 0],
      shortBio: "DJ y productor de sets para marcas, festivales y lanzamientos.",
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde"
    }
  ];

  const profiles: ArtistProfile[] = [];

  for (const [index, seed] of profileSeeds.entries()) {
    const profile = await prisma.artistProfile.create({
      data: {
        ownerId: artistUsers[index].id,
        categoryId: seed.category.id,
        slug: uniqueSlug(seed.stageName),
        stageName: seed.stageName,
        legalName: seed.legalName,
        artistType: seed.artistType as never,
        status: "PUBLISHED",
        biography: `${seed.shortBio} Ha participado en escenarios, galerias, festivales y colaboraciones culturales en Colombia y Latinoamerica. Su propuesta combina oficio profesional, identidad local y una mirada contemporanea de la industria creativa.`,
        shortBio: seed.shortBio,
        city: seed.city,
        country: "Colombia",
        availability: index % 2 === 0 ? "Disponible para booking y colaboraciones" : "Disponible para proyectos seleccionados",
        website: `https://perfilartistico.com/${slugify(seed.stageName)}`,
        profileImageUrl: `${seed.image}?auto=format&fit=crop&w=500&q=80`,
        coverImageUrl: `https://images.unsplash.com/photo-${1510000000000 + index}?auto=format&fit=crop&w=1400&q=80`,
        isVerified: index < 4,
        isFeatured: index < 5,
        profileViews: 1200 - index * 93,
        seoTitle: `${seed.stageName} | PerfilArtistico`,
        seoDescription: seed.shortBio,
        publishedAt: new Date()
      }
    });

    await prisma.artistDiscipline.createMany({
      data: seed.disciplineIndexes.map((disciplineIndex) => ({
        artistProfileId: profile.id,
        disciplineId: disciplines[disciplineIndex].id
      }))
    });

    profiles.push(profile);
  }

  await prisma.managerArtist.createMany({
    data: profiles.slice(0, 4).map((profile) => ({ managerId: manager.id, artistProfileId: profile.id }))
  });

  for (const [index, profile] of profiles.entries()) {
    await prisma.serviceOffer.create({
      data: {
        artistProfileId: profile.id,
        title: index % 2 === 0 ? "Presentacion artistica profesional" : "Direccion creativa y colaboracion de marca",
        description: "Servicio adaptable para eventos culturales, marcas, festivales y proyectos editoriales.",
        serviceType: index % 2 === 0 ? "LIVE_PERFORMANCE" : "BRAND_COLLABORATION",
        priceFrom: 800000 + index * 150000,
        currency: "COP",
        duration: "2 a 4 horas",
        locationMode: "HYBRID",
        isActive: true
      }
    });

    await prisma.education.create({
      data: {
        artistProfileId: profile.id,
        title: "Formacion artistica independiente",
        institution: "Circuitos culturales latinoamericanos",
        field: "Creacion y gestion artistica",
        startYear: 2018,
        endYear: 2021,
        description: "Proceso de formacion no escolar orientado a practica profesional y circulacion cultural."
      }
    });

    for (const platform of ["Instagram", "YouTube", "TikTok"]) {
      await prisma.socialLink.create({
        data: {
          artistProfileId: profile.id,
          platform,
          label: `${platform} de ${profile.stageName}`,
          url: `https://${platform.toLowerCase()}.com/${slugify(profile.stageName)}`
        }
      });
    }
  }

  for (let i = 0; i < 24; i += 1) {
    const profile = profiles[i % profiles.length];
    await prisma.portfolioItem.create({
      data: {
        artistProfileId: profile.id,
        title: `Pieza artistica ${i + 1}`,
        slug: uniqueSlug(`Pieza artistica ${i + 1}`),
        description: "Registro profesional de obra, presentacion o colaboracion destacada.",
        mediaType: i % 4 === 0 ? "VIDEO" : i % 4 === 1 ? "AUDIO" : i % 4 === 2 ? "IMAGE" : "LINK",
        mediaUrl: i % 4 === 3 ? "https://vimeo.com/perfilartistico" : `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&w=1000&q=80`,
        thumbnailUrl: `https://images.unsplash.com/photo-${1490000000000 + i}?auto=format&fit=crop&w=600&q=80`,
        year: 2021 + (i % 5),
        role: "Artista principal",
        credits: "Produccion independiente",
        location: cities[i % cities.length],
        isFeatured: i < 10,
        order: i,
        tags: ["Colombia", "Latam", "Portafolio"],
        status: "PUBLISHED",
        views: 400 - i * 7
      }
    });
  }

  for (let i = 0; i < 12; i += 1) {
    await prisma.experience.create({
      data: {
        artistProfileId: profiles[i % profiles.length].id,
        title: `Participacion en circuito cultural ${i + 1}`,
        organization: ["Festival Centro", "Teatro Municipal", "Galeria Abierta", "Marca Cultural"][i % 4],
        role: "Artista invitado",
        location: cities[i % cities.length],
        startDate: new Date(2020 + (i % 5), i % 12, 12),
        description: "Participacion profesional con curaduria, produccion y publico especializado.",
        order: i
      }
    });

    await prisma.achievement.create({
      data: {
        artistProfileId: profiles[i % profiles.length].id,
        title: `Reconocimiento cultural ${i + 1}`,
        issuer: ["Idartes", "Comfama", "Festival Latino", "Red Creativa"][i % 4],
        achievedAt: new Date(2021 + (i % 4), i % 12, 8),
        description: "Reconocimiento por aporte a la escena creativa independiente.",
        order: i
      }
    });
  }

  for (let i = 0; i < 6; i += 1) {
    await prisma.event.create({
      data: {
        artistProfileId: profiles[i % profiles.length].id,
        ownerId: artistUsers[i % artistUsers.length].id,
        slug: uniqueSlug(`Encuentro creativo ${i + 1}`),
        title: `Encuentro creativo ${i + 1}`,
        description: "Evento cultural con muestra artistica, networking y circulacion de talento.",
        type: "ARTIST_EVENT",
        status: "PUBLISHED",
        startsAt: new Date(Date.now() + (i + 3) * 86400000),
        venueName: ["Teatro Jorge Eliecer Gaitan", "Parque Explora", "La Tertulia", "Casa del Carnaval"][i % 4],
        city: cities[i % cities.length],
        country: "Colombia",
        coverImageUrl: `https://images.unsplash.com/photo-${1515000000000 + i}?auto=format&fit=crop&w=1200&q=80`,
        isFeatured: i < 3
      }
    });
  }

  for (let i = 0; i < 5; i += 1) {
    await prisma.campaign.create({
      data: {
        artistProfileId: profiles[i % profiles.length].id,
        ownerId: artistUsers[i % artistUsers.length].id,
        slug: uniqueSlug(`Campana cultural ${i + 1}`),
        title: `Campana cultural ${i + 1}`,
        description: "Campana para visibilizar obra, lanzamiento, convocatoria o colaboracion cultural.",
        type: i % 2 === 0 ? "PORTFOLIO_LAUNCH" : "BRAND_COLLABORATION",
        status: "ACTIVE",
        startsAt: new Date(),
        endsAt: new Date(Date.now() + (i + 20) * 86400000),
        goal: "Aumentar visibilidad y oportunidades de contratacion.",
        isFeatured: i < 2
      }
    });
  }

  const opportunities = [];
  for (let i = 0; i < 6; i += 1) {
    opportunities.push(
      await prisma.opportunity.create({
        data: {
          authorId: admin.id,
          slug: uniqueSlug(`Convocatoria artistica ${i + 1}`),
          title: `Convocatoria artistica ${i + 1}`,
          description: "Oportunidad para artistas profesionales con portafolio activo y disponibilidad para circulacion cultural.",
          type: ["CASTING", "AUDITION", "COLLABORATION", "FESTIVAL", "CULTURAL_CALL", "BRAND_CAMPAIGN"][i] as never,
          status: "OPEN",
          city: cities[i % cities.length],
          country: "Colombia",
          modality: i % 2 === 0 ? "IN_PERSON" : "HYBRID",
          deadline: new Date(Date.now() + (i + 10) * 86400000),
          requirements: ["Portafolio actualizado", "Disponibilidad de agenda", "Resena biografica"],
          isFeatured: i < 3,
          publishedAt: new Date()
        }
      })
    );
  }

  for (let i = 0; i < 8; i += 1) {
    const profile = profiles[i % profiles.length];
    await prisma.contactRequest.create({
      data: {
        artistProfileId: profile.id,
        requesterId: followers[i % followers.length].id,
        name: followers[i % followers.length].displayName,
        email: followers[i % followers.length].email,
        subject: "Consulta de disponibilidad",
        message: "Queremos conocer disponibilidad, propuesta y condiciones para un proyecto cultural.",
        status: i % 3 === 0 ? "CONTACTED" : "PENDING"
      }
    });
  }

  await prisma.bookingRequest.createMany({
    data: profiles.slice(0, 4).map((profile, index) => ({
      artistProfileId: profile.id,
      requesterId: followers[index % followers.length].id,
      name: followers[index % followers.length].displayName,
      email: followers[index % followers.length].email,
      eventType: "Evento privado cultural",
      eventDate: new Date(Date.now() + (index + 15) * 86400000),
      location: cities[index],
      budget: 2500000,
      message: "Solicitud de booking para programacion cultural.",
      status: "PENDING"
    }))
  });

  await prisma.collaborationRequest.createMany({
    data: profiles.slice(4, 8).map((profile, index) => ({
      artistProfileId: profile.id,
      requesterId: followers[index % followers.length].id,
      name: followers[index % followers.length].displayName,
      email: followers[index % followers.length].email,
      collaborationType: "Contenido de marca",
      proposal: "Propuesta de colaboracion con enfoque cultural y alcance digital.",
      message: "Buscamos cocrear una campana con identidad local.",
      status: "PENDING"
    }))
  });

  const relationPairs = followers.flatMap((follower) => profiles.map((profile) => ({ follower, profile })));
  for (const pair of relationPairs.slice(0, 22)) {
    await prisma.follow.create({ data: { followerId: pair.follower.id, artistProfileId: pair.profile.id } });
  }
  for (const pair of relationPairs.slice(2, 24)) {
    await prisma.favorite.create({ data: { userId: pair.follower.id, artistProfileId: pair.profile.id } });
  }

  for (const [index, pair] of relationPairs.slice(0, 10).entries()) {
    await prisma.review.create({
      data: {
        artistProfileId: pair.profile.id,
        reviewerId: pair.follower.id,
        rating: 4 + (index % 2),
        title: "Perfil recomendado",
        comment: "Propuesta artistica clara, profesional y con muy buen material de portafolio."
      }
    });
  }

  for (let i = 0; i < 8; i += 1) {
    await prisma.opportunityApplication.create({
      data: {
        opportunityId: opportunities[i % opportunities.length].id,
        artistProfileId: profiles[i % profiles.length].id,
        applicantId: artistUsers[i % artistUsers.length].id,
        coverLetter: "Aplicacion enviada desde PerfilArtistico con portafolio actualizado.",
        status: i % 4 === 0 ? "REVIEWED" : "PENDING"
      }
    });
  }

  for (let i = 0; i < 34; i += 1) {
    await prisma.interactionEvent.create({
      data: {
        userId: i % 3 === 0 ? followers[i % followers.length].id : undefined,
        artistProfileId: profiles[i % profiles.length].id,
        type: ["PROFILE_VIEW", "PORTFOLIO_VIEW", "FOLLOW", "FAVORITE", "SEARCH", "EVENT_VIEW", "CAMPAIGN_VIEW"][i % 7] as never,
        targetType: "ArtistProfile",
        targetId: profiles[i % profiles.length].id,
        metadata: { source: "seed", country: "Colombia" }
      }
    });
  }

  await prisma.article.createMany({
    data: [
      {
        authorId: admin.id,
        slug: uniqueSlug("Como fortalecer tu marca personal artistica"),
        title: "Como fortalecer tu marca personal artistica",
        excerpt: "Guia practica para mostrar una propuesta cultural profesional.",
        content: "Una marca personal artistica solida conecta biografia, obra, evidencia multimedia, disponibilidad y canales de contacto.",
        status: "PUBLISHED",
        isFeatured: true,
        publishedAt: new Date()
      },
      {
        authorId: admin.id,
        slug: uniqueSlug("Tendencias de contratacion cultural en Colombia"),
        title: "Tendencias de contratacion cultural en Colombia",
        excerpt: "Oportunidades, eventos y colaboraciones para talento creativo.",
        content: "El ecosistema cultural colombiano demanda perfiles verificables, portafolios claros y gestion eficiente de solicitudes.",
        status: "PUBLISHED",
        isFeatured: false,
        publishedAt: new Date()
      }
    ]
  });

  await prisma.activityLog.createMany({
    data: [
      { userId: admin.id, action: "SEED_CREATED", entityType: "System", entityId: "seed" },
      { userId: manager.id, action: "MANAGER_ASSIGNMENTS_CREATED", entityType: "ManagerArtist", entityId: manager.id },
      { userId: artistUsers[0].id, action: "ARTIST_PROFILE_PUBLISHED", entityType: "ArtistProfile", entityId: profiles[0].id }
    ]
  });

  console.info("Seed completado para PerfilArtistico.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
