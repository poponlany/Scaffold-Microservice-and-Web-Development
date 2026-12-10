import { Elysia, t } from "elysia";
import { authDemoRoutes } from "./auth";
import { getCatalogProducts } from "./catalog";
import { db } from "./db/client";
import { productsRoutes } from "./products";

// ---------- Catalog schemas ----------

const catalogProductSchema = t.Object({
  id: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  available: t.Boolean(),
});

const catalogListSchema = t.Object({
  data: t.Array(catalogProductSchema),
});

const catalogValidationErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("VALIDATION_ERROR"),
    message: t.Literal("available must be true or false"),
    details: t.Array(
      t.Object({
        field: t.Literal("available"),
        reason: t.Literal("invalid_value"),
      }),
    ),
  }),
});

// ---------- App ----------

export const app = new Elysia()
  // Week 7: auth demo routes (ต้องอยู่ก่อน /health ตามสไลด์)
  .use(authDemoRoutes)

  .get("/health", () => ({ status: "ok" as const }), {
    response: t.Object({ status: t.Literal("ok") }),
  })

  .get(
    "/api/v1/catalog/products",
    ({ query, set }) => {
      const availableParam = query.available;

      if (
        availableParam !== undefined &&
        availableParam !== "true" &&
        availableParam !== "false"
      ) {
        set.status = 422;
        return {
          error: {
            code: "VALIDATION_ERROR",
            message: "available must be true or false",
            details: [{ field: "available", reason: "invalid_value" }],
          },
        };
      }

      const available =
        availableParam === undefined ? undefined : availableParam === "true";

      return { data: getCatalogProducts(available) };
    },
    {
      query: t.Object({ available: t.Optional(t.String()) }),
      response: {
        200: catalogListSchema,
        422: catalogValidationErrorSchema,
      },
    },
  )

  .use(productsRoutes(db));
 