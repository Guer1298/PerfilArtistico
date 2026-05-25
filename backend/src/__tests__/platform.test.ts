import request from "supertest";
import { describe, expect, it, beforeAll } from "vitest";
import { app } from "../app";

type LoginData = {
  token: string;
  user: {
    id: string;
    role: string;
    artistProfileId?: string | null;
  };
};

const describeWithDatabase = process.env.DATABASE_URL ? describe : describe.skip;

async function login(email: string) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password123!" })
    .expect(200);

  return response.body.data as LoginData;
}

describe("PerfilArtistico API base", () => {
  it("responds to health check", async () => {
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body.ok).toBe(true);
  });
});

describeWithDatabase("PerfilArtistico API smoke suite", () => {
  let admin: LoginData;
  let artist: LoginData;
  let manager: LoginData;
  let follower: LoginData;
  let firstArtistId = "";
  let firstArtistSlug = "";
  let artistProfileId = "";
  let managerAssignedArtistId = "";
  let nonOwnedArtistId = "";
  let managerNonAssignedArtistId = "";
  let opportunityId = "";

  beforeAll(async () => {
    admin = await login("platform@perfilartistico.com");
    artist = await login("artist@perfilartistico.com");
    manager = await login("manager@perfilartistico.com");
    follower = await login("follower@perfilartistico.com");

    const artistsResponse = await request(app).get("/api/artists").expect(200);
    firstArtistId = artistsResponse.body.data.items[0].id;
    firstArtistSlug = artistsResponse.body.data.items[0].slug;
    artistProfileId = artist.user.artistProfileId ?? "";
    nonOwnedArtistId =
      artistsResponse.body.data.items.find((item: { id: string }) => item.id !== artistProfileId)?.id ?? "";

    const opportunitiesResponse = await request(app).get("/api/opportunities").expect(200);
    opportunityId = opportunitiesResponse.body.data.items[0].id;

    const managerArtistsResponse = await request(app)
      .get("/api/manager/artists")
      .set("Authorization", `Bearer ${manager.token}`)
      .expect(200);
    const managerArtistIds = managerArtistsResponse.body.data.map((item: { artistProfileId: string }) => item.artistProfileId);
    managerAssignedArtistId = managerArtistIds[0] ?? "";
    managerNonAssignedArtistId =
      artistsResponse.body.data.items.find((item: { id: string }) => !managerArtistIds.includes(item.id))?.id ?? "";
  });

  it("registers a follower and keeps password private", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        firstName: "Test",
        lastName: "Follower",
        email: `test-${Date.now()}@perfilartistico.com`,
        password: "Password123!",
        role: "FOLLOWER"
      })
      .expect(201);

    expect(response.body.ok).toBe(true);
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  it("logs in and returns /me", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${artist.token}`)
      .expect(200);

    expect(response.body.data.role).toBe("ARTIST");
  });

  it("lists and reads public artist profiles", async () => {
    const listResponse = await request(app).get("/api/artists").expect(200);
    expect(listResponse.body.data.items.length).toBeGreaterThan(0);

    const detailResponse = await request(app).get(`/api/artists/${firstArtistSlug}`).expect(200);
    expect(detailResponse.body.data.slug).toBe(firstArtistSlug);
  });

  it("enforces role and ownership restrictions", async () => {
    await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${follower.token}`)
      .expect(403);

    expect(nonOwnedArtistId).toBeTruthy();
    await request(app)
      .patch(`/api/artists/${nonOwnedArtistId}`)
      .set("Authorization", `Bearer ${artist.token}`)
      .send({ biography: "Intento de edicion ajena" })
      .expect(403);

    expect(managerNonAssignedArtistId).toBeTruthy();
    await request(app)
      .patch(`/api/artists/${managerNonAssignedArtistId}`)
      .set("Authorization", `Bearer ${manager.token}`)
      .send({ biography: "Intento de manager no asignado" })
      .expect(403);
  });

  it("rejects profile status and admin-only flags in the general artist update endpoint", async () => {
    expect(artistProfileId).toBeTruthy();
    expect(managerAssignedArtistId).toBeTruthy();

    await request(app)
      .patch(`/api/artists/${artistProfileId}`)
      .set("Authorization", `Bearer ${artist.token}`)
      .send({ status: "ARCHIVED" })
      .expect(422);

    await request(app)
      .patch(`/api/artists/${managerAssignedArtistId}`)
      .set("Authorization", `Bearer ${manager.token}`)
      .send({ status: "ARCHIVED" })
      .expect(422);

    await request(app)
      .patch(`/api/artists/${artistProfileId}`)
      .set("Authorization", `Bearer ${artist.token}`)
      .send({ isVerified: true, isFeatured: true })
      .expect(422);
  });

  it("allows PLATFORM_ADMIN to change artist status from the dedicated endpoint", async () => {
    expect(firstArtistId).toBeTruthy();

    const archivedResponse = await request(app)
      .patch(`/api/artists/${firstArtistId}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "ARCHIVED" })
      .expect(200);

    expect(archivedResponse.body.data.status).toBe("ARCHIVED");

    const restoredResponse = await request(app)
      .patch(`/api/artists/${firstArtistId}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "PUBLISHED" })
      .expect(200);

    expect(restoredResponse.body.data.status).toBe("PUBLISHED");
  });

  it("allows PLATFORM_ADMIN to access global administration", async () => {
    const response = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${admin.token}`)
      .expect(200);

    expect(response.body.data.users).toBeGreaterThan(0);
  });

  it("allows manager to see assigned artists only", async () => {
    const response = await request(app)
      .get("/api/manager/artists")
      .set("Authorization", `Bearer ${manager.token}`)
      .expect(200);

    expect(response.body.data.length).toBeGreaterThan(0);

    for (const endpoint of ["/api/manager/requests", "/api/manager/events", "/api/manager/campaigns"]) {
      const scopedResponse = await request(app)
        .get(endpoint)
        .set("Authorization", `Bearer ${manager.token}`)
        .expect(200);
      expect(Array.isArray(scopedResponse.body.data)).toBe(true);
    }
  });

  it("creates public requests", async () => {
    const response = await request(app)
      .post("/api/contact-requests")
      .send({
        artistProfileId: firstArtistId,
        name: "Cliente Cultural",
        email: "cliente@example.com",
        subject: "Booking",
        message: "Queremos conocer disponibilidad para un evento cultural."
      })
      .expect(201);

    expect(response.body.data.status).toBe("PENDING");
  });

  it("follows and favorites an artist", async () => {
    await request(app)
      .post(`/api/artists/${firstArtistId}/follow`)
      .set("Authorization", `Bearer ${follower.token}`)
      .expect((response) => {
        expect([201, 409, 200]).toContain(response.status);
      });

    await request(app)
      .post(`/api/artists/${firstArtistId}/favorite`)
      .set("Authorization", `Bearer ${follower.token}`)
      .expect((response) => {
        expect([201, 409, 200]).toContain(response.status);
      });
  });

  it("creates protected portfolio, event and campaign content", async () => {
    expect(artistProfileId).toBeTruthy();

    await request(app)
      .post(`/api/artists/${artistProfileId}/portfolio`)
      .set("Authorization", `Bearer ${artist.token}`)
      .send({
        title: "Prueba de portafolio",
        mediaType: "IMAGE",
        mediaUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7",
        tags: ["test"]
      })
      .expect(201);

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${artist.token}`)
      .send({
        artistProfileId,
        title: "Evento test",
        description: "Evento artistico de prueba",
        type: "PLATFORM_EVENT",
        startsAt: new Date(Date.now() + 86400000).toISOString(),
        status: "PUBLISHED",
        isFeatured: true
      })
      .expect(201)
      .expect((response) => {
        expect(response.body.data.type).toBe("ARTIST_EVENT");
        expect(response.body.data.isFeatured).toBe(false);
      });

    await request(app)
      .post("/api/campaigns")
      .set("Authorization", `Bearer ${artist.token}`)
      .send({
        artistProfileId,
        title: "Campana test",
        description: "Campana artistica de prueba",
        type: "PROMOTION",
        status: "ACTIVE",
        isFeatured: true
      })
      .expect(201)
      .expect((response) => {
        expect(response.body.data.isFeatured).toBe(false);
      });
  });

  it("restricts reviews to followers and prevents privileged review creation", async () => {
    await request(app)
      .post(`/api/artists/${firstArtistId}/reviews`)
      .set("Authorization", `Bearer ${manager.token}`)
      .send({
        rating: 5,
        title: "Intento no permitido",
        comment: "Un manager no debe crear resenas."
      })
      .expect(403);

    const reviewerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        firstName: "Review",
        lastName: "Follower",
        email: `reviewer-${Date.now()}@perfilartistico.com`,
        password: "Password123!",
        role: "FOLLOWER"
      })
      .expect(201);

    await request(app)
      .post(`/api/artists/${firstArtistId}/reviews`)
      .set("Authorization", `Bearer ${reviewerResponse.body.data.token}`)
      .send({
        rating: 5,
        title: "Recomendado",
        comment: "Perfil artistico claro y con portafolio profesional."
      })
      .expect(201);
  });

  it("applies to an opportunity", async () => {
    // 201 primera vez, 409 si ya existe (unique constraint); ambos son válidos
    await request(app)
      .post(`/api/opportunities/${opportunityId}/apply`)
      .set("Authorization", `Bearer ${artist.token}`)
      .send({ coverLetter: "Aplicación automatizada de prueba." })
      .expect((response) => {
        expect([201, 409]).toContain(response.status);
      });
  });
});
