import { prisma } from "../src/config/prisma";

interface SeedFolder {
  name: string;
  files?: string[];
  children?: SeedFolder[];
}

const seedData: SeedFolder[] = [
  {
    name: "Documents",
    files: ["Onboarding.txt"],
    children: [
      {
        name: "Reports",
        files: ["Q1 Report.pdf", "Q2 Report.xlsx"]
      },
      {
        name: "Invoices",
        files: ["Invoice-April.docx", "Invoice-May.docx"],
        children: [
          {
            name: "Drafts",
            files: ["Invoice-June-Draft.docx"]
          }
        ]
      }
    ]
  },
  {
    name: "Media",
    children: [
      {
        name: "Images",
        files: ["logo.png", "banner.jpg", "team-photo.png"]
      },
      {
        name: "Videos",
        files: ["product-demo.mp4"]
      }
    ]
  },
  {
    name: "Projects",
    children: [
      {
        name: "Alpha",
        files: ["Roadmap.md", "Timeline.xlsx"],
        children: [
          {
            name: "Design",
            files: ["Wireframe.fig"]
          },
          {
            name: "Implementation"
          }
        ]
      },
      {
        name: "Beta",
        files: ["Kickoff.md"]
      }
    ]
  }
];

const createFolder = async (folder: SeedFolder, parentId: string | null = null) => {
  const created = await prisma.foldersM.create({
    data: {
      name: folder.name,
      parentId
    }
  });

  if (folder.files?.length) {
    for (const fileName of folder.files) {
      await prisma.filesM.create({
        data: {
          name: fileName,
          folderId: created.id
        }
      });
    }
  }

  if (folder.children?.length) {
    for (const child of folder.children) {
      await createFolder(child, created.id);
    }
  }
};

const main = async () => {
  console.log("Seeding database with folder structure...");

  await prisma.filesM.deleteMany();
  await prisma.foldersM.deleteMany();

  for (const folder of seedData) {
    await createFolder(folder);
  }

  console.log("Seed completed.");
};

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
