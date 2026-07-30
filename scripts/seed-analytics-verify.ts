import { PrismaClient } from "@prisma/client";
import { createHmac, randomBytes } from "crypto";

const prisma = new PrismaClient();

function pepper() {
  return process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "website";
}

function hashVisitor(raw: string) {
  return createHmac("sha256", pepper())
    .update(`website-visitor:${raw}`)
    .digest("hex");
}

async function main() {
  const users = await prisma.user.findMany({
    take: 15,
    select: {
      id: true,
      role: true,
      mobile: true,
      name: true,
      isActive: true,
    },
    orderBy: { createdAt: "asc" },
  });
  const events = await prisma.websiteAnalyticsEvent.count();
  const withHash = await prisma.websiteAnalyticsEvent.count({
    where: { visitorHash: { not: null } },
  });
  console.log(
    JSON.stringify(
      { userCount: users.length, users, events, withHash },
      null,
      2,
    ),
  );

  if (users.length === 0) {
    console.log("No users — run seed first");
    return;
  }

  // Seed diverse analytics rows for verification
  const now = new Date();
  const visitorA = hashVisitor(`v_${randomBytes(12).toString("hex")}`);
  const visitorB = hashVisitor(`v_${randomBytes(12).toString("hex")}`);

  const rows = [
    // consented unique visitors — all firmly inside local "today"
    {
      eventType: "page_view",
      path: "/",
      visitorHash: visitorA,
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1",
      referrer: "https://google.com/search",
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      trafficSource: "referral:google.com",
      occurredAt: new Date(now.getTime() - 5 * 60 * 1000),
    },
    {
      eventType: "page_view",
      path: "/services",
      visitorHash: visitorA,
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1",
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      trafficSource: "direct",
      occurredAt: new Date(now.getTime() - 4 * 60 * 1000),
    },
    {
      eventType: "page_view",
      path: "/about",
      visitorHash: visitorB,
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      referrer: null,
      utmSource: "newsletter",
      utmMedium: "email",
      utmCampaign: "july",
      trafficSource: "utm:newsletter",
      occurredAt: new Date(now.getTime() - 3 * 60 * 1000),
    },
    // no consent — page view without visitorHash
    {
      eventType: "page_view",
      path: "/contact",
      visitorHash: null,
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0",
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      trafficSource: "direct",
      occurredAt: new Date(now.getTime() - 2 * 60 * 1000),
    },
    {
      eventType: "page_view",
      path: "/",
      visitorHash: null,
      userAgent: null,
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      trafficSource: "unknown",
      occurredAt: new Date(now.getTime() - 1 * 60 * 1000),
    },
  ];

  await prisma.websiteAnalyticsEvent.createMany({ data: rows });
  const after = await prisma.websiteAnalyticsEvent.count();
  const afterHash = await prisma.websiteAnalyticsEvent.count({
    where: { visitorHash: { not: null } },
  });
  console.log(
    JSON.stringify(
      { seeded: rows.length, eventsAfter: after, withHashAfter: afterHash },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
