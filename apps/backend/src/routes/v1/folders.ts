import { Elysia, t } from "elysia";

import { folderService } from "../../container";

export const foldersRoutes = new Elysia({
  prefix: "/folders"
})
  .get(
    "/tree",
    async () => {
      const data = await folderService.getTree();
      return { data };
    },
    {
      detail: {
        summary: "Retrieve full folder tree",
        tags: ["Folders"]
      }
    }
  )
  .get(
    "/:id/children",
    async ({ params }) => {
      const result = await folderService.getChildren(params.id);
      return { data: result };
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        summary: "List direct children for a folder",
        tags: ["Folders"]
      }
    }
  );
