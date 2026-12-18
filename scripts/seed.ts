/**
 * Development seed. DESTRUCTIVE: drops the configured database first.
 *
 *   npm run seed
 *
 * The script refuses to run against production unless ALLOW_PROD_SEED=1.
 */
import mongoose from "mongoose";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

import { connectDB } from "../lib/db/connect";
import * as models from "../lib/db/models";
import {
  AuditLog,
  Course,
  CourseModule,
  CreatorApplication,
  Enrollment,
  Follow,
  Lesson,
  NewsletterSubscriber,
  Notification,
  Order,
  Review,
  SupportMessage,
  User,
} from "../lib/db/models";
import { hashPassword } from "../lib/auth/password";
import type { CourseLevel } from "../lib/constants";

if (process.env.NODE_ENV === "production" && process.env.ALLOW_PROD_SEED !== "1") {
  console.error("Refusing to seed a production database. Set ALLOW_PROD_SEED=1 to override.");
  process.exit(1);
}

type LessonSeed = { title: string; minutes: number; preview?: boolean };
type ModuleSeed = { title: string; description: string; lessons: LessonSeed[] };

type CourseSeed = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: CourseLevel;
  priceCents: number;
  image: string;
  featured: boolean;
  description: string;
  modules: ModuleSeed[];
};

const aboutDescription = `Embark on an enlightening exploration into the world of digital creation with our comprehensive course, "Build Digital Assets: A Comprehensive Guide." This transformative learning experience invites you to delve deep into the intricacies of crafting impactful digital content. From laying the groundwork with foundational concepts to mastering advanced techniques, this guide is meticulously curated to empower you with the skills essential for navigating the dynamic landscape of digital asset creation. In the initial modules, you'll establish a solid foundation by immersing yourself in the foundational concepts that form the backbone of digital asset creation. Understand the fundamental elements that constitute compelling digital content and gain proficiency in leveraging these elements to communicate effectively in the digital realm. As you progress through the course, you'll ascend to higher levels of expertise, delving into the nuances of design principles that drive impactful creations.`;

function module(
  title: string,
  description: string,
  lessons: [string, number, boolean?][],
): ModuleSeed {
  return {
    title,
    description,
    lessons: lessons.map(([lessonTitle, minutes, preview]) => ({
      title: lessonTitle,
      minutes,
      preview,
    })),
  };
}

const courses: CourseSeed[] = [
  {
    slug: "build-digital-asset",
    title: "Build Digital Asset: A Comprehensive Guide",
    subtitle: "Unlock the Power of Digital Creation with Expert Guidance",
    category: "Design",
    level: "Beginner",
    priceCents: 2500,
    image: "/assets/courses/course-art-2.png",
    featured: true,
    description: aboutDescription,
    modules: [
      module("Module 1: Introduction to Digital Assets", "Lay the groundwork with the essentials of digital asset creation.", [
        ["Understanding Digital Elements", 12, true],
        ["Navigating Design Software Tools", 21],
        ["File Formats and Export Basics", 16],
      ]),
      module("Module 2: Design Principles for Impact", "Master the principles that drive impactful designs.", [
        ["Color Theory in Digital Design", 18],
        ["Typography Essentials", 14],
        ["Composition and Visual Hierarchy", 19],
      ]),
      module("Module 3: User-Centric Design Strategies", "Craft digital assets with a focus on the people who use them.", [
        ["Design Thinking in Digital Creation", 22],
        ["User Experience (UX) Essentials", 17],
      ]),
      module("Module 4: Interactive Media and Engagement", "Create immersive experiences with interactive elements.", [
        ["Creating Interactive Presentations", 15],
        ["Integrating Multimedia Elements", 20],
      ]),
      module("Module 5: Project Showcase and Critique", "Present and refine your work with peer feedback.", [
        ["Effective Presentation Techniques", 13],
        ["Peer Critique and Collaboration", 11],
      ]),
      module("Module 6: Optimizing Digital Assets for Various Platforms", "Adapt creations for every screen and channel.", [
        ["Optimizing for Mobile Platforms", 16],
        ["Preparing Assets for Social Media", 12],
      ]),
    ],
  },
  {
    slug: "learn-figma-from-basic",
    title: "Learn Figma from Basic",
    subtitle: "Master Interface Design from the Ground Up",
    category: "Design",
    level: "Beginner",
    priceCents: 0,
    image: "/assets/courses/course-art-1.png",
    featured: true,
    description:
      "Learn Figma from scratch: frames, auto layout, components, variants, styles and prototyping. By the end you will have designed and prototyped a complete mobile app flow and know how to hand it off to developers.",
    modules: [
      module("Getting Started with Figma", "Tour the editor and build your first frame.", [
        ["The Figma Interface", 10, true],
        ["Frames, Groups and Layers", 14],
        ["Shapes, Text and Images", 18],
      ]),
      module("Designing with Systems", "Use auto layout, components and styles to design at speed.", [
        ["Auto Layout Fundamentals", 22],
        ["Components and Variants", 24],
        ["Color and Text Styles", 16],
      ]),
      module("Prototyping and Handoff", "Turn static screens into a clickable flow.", [
        ["Prototyping Interactions", 19],
        ["Sharing and Developer Handoff", 12],
      ]),
    ],
  },
  {
    slug: "the-power-of-big-data",
    title: "the Power of Big Data",
    subtitle: "Turn Raw Data into Real Insight",
    category: "Data Science",
    level: "Intermediate",
    priceCents: 3900,
    image: "/assets/courses/course-art-3.png",
    featured: true,
    description:
      "Big data is only powerful when it becomes insight. This course walks through the modern data stack, from ingestion and storage to analysis and storytelling, with practical exercises on real datasets.",
    modules: [
      module("The Big Data Landscape", "Understand where big data comes from and why it matters.", [
        ["What Makes Data 'Big'", 15, true],
        ["The Modern Data Stack", 18],
      ]),
      module("Collecting and Storing Data", "Ingestion pipelines and storage choices.", [
        ["Batch vs Streaming Ingestion", 20],
        ["Data Lakes and Warehouses", 17],
      ]),
      module("Analyzing Data", "From SQL to dashboards.", [
        ["SQL for Analysis", 24],
        ["Building Your First Dashboard", 19],
      ]),
      module("Communicating Insight", "Make data decisions land.", [
        ["Data Storytelling", 14],
        ["Avoiding Misleading Charts", 12],
      ]),
    ],
  },
  {
    slug: "balancing-productivity-and-self-care",
    title: "Balancing Productivity and Self-Care",
    subtitle: "Perform at Your Best Without Burning Out",
    category: "Productivity",
    level: "Beginner",
    priceCents: 1900,
    image: "/assets/courses/course-art-4.png",
    featured: false,
    description:
      "Sustainable performance comes from the right balance of focus and recovery. Learn practical systems for planning your week, protecting deep work, and building recovery habits that stick.",
    modules: [
      module("The Foundations", "Why balance beats hustle.", [
        ["Productivity Myths", 12, true],
        ["Energy, Not Just Time", 15],
      ]),
      module("Designing Your Week", "A planning system that respects your limits.", [
        ["Weekly Planning Ritual", 18],
        ["Protecting Deep Work", 16],
      ]),
      module("Recovery Habits", "Small habits that restore you.", [
        ["Sleep and Focus", 14],
        ["Mindful Breaks", 10],
      ]),
    ],
  },
  {
    slug: "mastering-money-management",
    title: "Mastering Money Management",
    subtitle: "Take Control of Your Financial Future",
    category: "Business",
    level: "Intermediate",
    priceCents: 2900,
    image: "/assets/courses/course-art-5.png",
    featured: false,
    description:
      "A practical personal finance course: budgeting systems, emergency funds, debt payoff strategies, and an introduction to investing, with worksheets you can apply the same day.",
    modules: [
      module("Know Your Numbers", "Where your money actually goes.", [
        ["Building a Budget That Works", 18, true],
        ["Tracking Spending Without Burnout", 14],
      ]),
      module("Building Resilience", "Emergency funds and debt strategy.", [
        ["Your Emergency Fund", 12],
        ["Debt Payoff Strategies", 20],
      ]),
      module("Growing Wealth", "Investing fundamentals.", [
        ["Investing Basics", 25],
        ["Long-Term Planning", 16],
      ]),
    ],
  },
  {
    slug: "from-idea-to-startup-success",
    title: "From Idea to Startup Success",
    subtitle: "Build, Launch and Grow Your First Venture",
    category: "Business",
    level: "Advanced",
    priceCents: 4900,
    image: "/assets/courses/course-art-6.png",
    featured: false,
    description:
      "Validate your idea, build a first version, find early customers, and understand the numbers that keep a startup alive. Designed for founders who are ready to ship.",
    modules: [
      module("Validate Before You Build", "Find evidence your idea matters.", [
        ["Customer Discovery Interviews", 20, true],
        ["Defining Your MVP", 17],
      ]),
      module("Launch and Learn", "Ship, measure, iterate.", [
        ["Pricing Your Product", 16],
        ["Getting Your First Customers", 22],
      ]),
      module("Grow Sustainably", "Unit economics and fundraising basics.", [
        ["Unit Economics Explained", 18],
        ["Fundraising Fundamentals", 21],
      ]),
    ],
  },
];

const reviewTexts = [
  "The course provided me with a comprehensive understanding of the topic. The lessons were in-depth, practical, and immediately applicable to my work. Highly recommended!",
  "This course transformed my approach. The combination of theory, hands-on exercises, and real-world applications made it a truly enriching experience.",
  "The project showcase and critique module created a collaborative environment where I could showcase my work, receive valuable feedback, and refine my skills.",
  "The lessons were insightful and the course adapts to the evolving landscape. The engaging content kept me motivated throughout.",
  "Clear explanations and a great pace. I finished with concrete skills I could use the same week.",
];

async function main() {
  const conn = await connectDB();
  const dbName = conn.connection.name;
  console.log(`Seeding database "${dbName}" ...`);

  await conn.connection.dropDatabase();
  await Promise.all(Object.values(models).map((m) => (m as mongoose.Model<unknown>).syncIndexes()));

  const passwordHashes = {
    admin: await hashPassword("Admin123!"),
    creator: await hashPassword("Creator123!"),
    student: await hashPassword("Student123!"),
  };

  const [admin, creator, alex, jordan, sam, riley] = await User.create([
    {
      name: "Ava Admin",
      email: "admin@bytespace.dev",
      passwordHash: passwordHashes.admin,
      role: "admin",
      avatar: "/assets/avatars/avatar-6.png",
      headline: "Platform administrator",
    },
    {
      name: "PurePearl Studio",
      email: "purepearl@bytespace.dev",
      passwordHash: passwordHashes.creator,
      role: "creator",
      slug: "purepearl-studio",
      avatar: "/assets/avatars/avatar-4.png",
      headline: "Passionate UI/UX, Web designer",
      bio: "Design educator and product designer. I teach digital asset creation, Figma, and creative workflows.",
    },
    {
      name: "Alex Bennett",
      email: "alex@bytespace.dev",
      passwordHash: passwordHashes.student,
      role: "student",
      avatar: "/assets/avatars/avatar-1.png",
      headline: "Enthusiastic learner",
    },
    {
      name: "Jordan Lee",
      email: "jordan@bytespace.dev",
      passwordHash: passwordHashes.student,
      role: "student",
      avatar: "/assets/avatars/avatar-2.png",
      headline: "Designer in training",
    },
    {
      name: "Sam Rivera",
      email: "sam@bytespace.dev",
      passwordHash: passwordHashes.student,
      role: "student",
      avatar: "/assets/avatars/avatar-3.png",
      headline: "Data-curious developer",
    },
    {
      name: "Riley Chen",
      email: "riley@bytespace.dev",
      passwordHash: passwordHashes.student,
      role: "student",
      avatar: "/assets/avatars/avatar-5.png",
      headline: "Product manager",
    },
  ]);

  const createdCourses: { id: mongoose.Types.ObjectId; slug: string; lessonIds: mongoose.Types.ObjectId[]; duration: number }[] = [];

  for (const seed of courses) {
    const course = await Course.create({
      title: seed.title,
      slug: seed.slug,
      subtitle: seed.subtitle,
      description: seed.description,
      image: seed.image,
      category: seed.category,
      level: seed.level,
      priceCents: seed.priceCents,
      currency: "USD",
      status: "published",
      creatorId: creator._id,
      featured: seed.featured,
      publishedAt: new Date(),
    });

    const lessonIds: mongoose.Types.ObjectId[] = [];
    let duration = 0;
    let order = 1;
    for (const [moduleIndex, mod] of seed.modules.entries()) {
      const createdModule = await CourseModule.create({
        courseId: course._id,
        title: mod.title,
        description: mod.description,
        order: moduleIndex + 1,
      });
      for (const lesson of mod.lessons) {
        const createdLesson = await Lesson.create({
          courseId: course._id,
          moduleId: createdModule._id,
          title: lesson.title,
          description: mod.description,
          content:
            `${lesson.title} is part of "${seed.title}".\n\n` +
            `${mod.description}\n\n` +
            "In this lesson you will work through the core ideas with practical examples. Take notes, try the exercises, and mark the lesson complete when you are done so your progress is saved.",
          videoUrl: "",
          durationMinutes: lesson.minutes,
          order: order++,
          isPreview: lesson.preview ?? false,
        });
        lessonIds.push(createdLesson._id);
        duration += lesson.minutes;
      }
    }

    await Course.updateOne(
      { _id: course._id },
      { $set: { lessonCount: lessonIds.length, durationMinutes: duration } },
    );
    createdCourses.push({ id: course._id, slug: seed.slug, lessonIds, duration });
  }

  // Reviews from learners (one per learner per course, enforced by unique index).
  const reviewers = [alex, jordan, sam, riley];
  const ratings = [
    [5, 5, 4, 4],
    [5, 4, 4, 5],
    [4, 5, 3, 4],
    [5, 5, 4, 5],
    [4, 4, 3, 5],
    [5, 5, 5, 4],
  ];
  for (const [courseIndex, course] of createdCourses.entries()) {
    for (const [reviewerIndex, reviewer] of reviewers.entries()) {
      await Review.create({
        userId: reviewer._id,
        courseId: course.id,
        rating: ratings[courseIndex][reviewerIndex],
        text: reviewTexts[(courseIndex + reviewerIndex) % reviewTexts.length],
      });
    }
    const rows = await Review.aggregate<{ avg: number; count: number }>([
      { $match: { courseId: course.id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await Course.updateOne(
      { _id: course.id },
      { $set: { ratingAvg: Math.round((rows[0]?.avg ?? 0) * 10) / 10, ratingCount: rows[0]?.count ?? 0 } },
    );
  }

  // Enrollments + paid orders: real counts, one completed course for certificates.
  const enrollments: { userId: mongoose.Types.ObjectId; courseIndex: number; completed: number }[] = [
    { userId: alex._id, courseIndex: 0, completed: 3 },
    { userId: alex._id, courseIndex: 1, completed: 999 },
    { userId: jordan._id, courseIndex: 0, completed: 1 },
    { userId: jordan._id, courseIndex: 3, completed: 0 },
    { userId: sam._id, courseIndex: 2, completed: 2 },
    { userId: riley._id, courseIndex: 5, completed: 1 },
  ];

  for (const item of enrollments) {
    const course = createdCourses[item.courseIndex];
    const courseDoc = await Course.findById(course.id).lean();
    const completedLessons = course.lessonIds.slice(
      0,
      Math.min(item.completed, course.lessonIds.length),
    );
    const progressPct = Math.round((completedLessons.length / course.lessonIds.length) * 100);
    const completed = progressPct === 100;
    await Enrollment.create({
      userId: item.userId,
      courseId: course.id,
      completedLessons,
      progressPct,
      status: completed ? "completed" : "active",
      completedAt: completed ? new Date() : null,
      lastLessonId: completedLessons[completedLessons.length - 1] ?? null,
    });
    if (courseDoc && courseDoc.priceCents > 0) {
      await Order.create({
        userId: item.userId,
        courseId: course.id,
        amountCents: courseDoc.priceCents,
        status: "paid",
        provider: "demo",
        providerRef: `seed_${item.userId}_${course.id}`,
        paidAt: new Date(),
      });
    }
    await Course.updateOne({ _id: course.id }, { $inc: { enrollmentCount: 1 } });
  }

  await Follow.create([
    { followerId: alex._id, creatorId: creator._id },
    { followerId: jordan._id, creatorId: creator._id },
    { followerId: sam._id, creatorId: creator._id },
  ]);

  await Notification.create([
    {
      userId: alex._id,
      type: "course-completed",
      title: "You completed Learn Figma from Basic!",
      body: "Your certificate is ready in your dashboard.",
      href: "/dashboard/certificates",
    },
    {
      userId: alex._id,
      type: "enrollment",
      title: "You're enrolled in Build Digital Asset",
      body: "Continue where you left off.",
      href: "/dashboard",
    },
    {
      userId: creator._id,
      type: "review",
      title: "New 5-star review on Build Digital Asset",
      body: "Learners are loving your course.",
      href: "/studio",
    },
  ]);

  await CreatorApplication.create({
    userId: riley._id,
    motivation:
      "I manage product teams and would love to publish a course about roadmap prioritisation and discovery interviews.",
    portfolioUrl: "https://example.com/riley",
  });

  await SupportMessage.create({
    name: "Jordan Lee",
    email: "jordan@bytespace.dev",
    subject: "Certificate name",
    message: "Can I update the name shown on my certificate after completing a course?",
  });

  await NewsletterSubscriber.create([
    { email: "newsletter-fan@example.com", source: "footer" },
    { email: "jordan@bytespace.dev", source: "footer" },
  ]);

  await AuditLog.create({
    actorId: admin._id,
    action: "seed.run",
    entityType: "System",
    meta: { courses: createdCourses.length },
  });

  console.log("Seed complete.");
  console.log("Accounts (email / password):");
  console.log("  admin@bytespace.dev    / Admin123!    (admin)");
  console.log("  purepearl@bytespace.dev/ Creator123!  (creator)");
  console.log("  alex@bytespace.dev     / Student123!  (student)");
  console.log("  jordan@bytespace.dev   / Student123!  (student)");
  console.log("  sam@bytespace.dev      / Student123!  (student)");
  console.log("  riley@bytespace.dev    / Student123!  (student)");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
