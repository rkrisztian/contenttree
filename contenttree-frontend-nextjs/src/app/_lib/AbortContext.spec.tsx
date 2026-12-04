import { act } from "@testing-library/react";
import { HttpResponse, http } from "msw/http";
import { describe, expect, vi } from "vitest";
import { ApiPaths, type ContentRespDto } from "@/app/_lib/api/schema";
import { it } from "@/test-utils/msw-test";
import { renderTreePageContextHooks, waitForTreePageContextToLoad } from "@/test-utils/test-hooks";

describe("AbortContext", () => {
  describe("useSwrWithAbort", () => {
    it("should abort previous request with the same category", async ({ server }) => {
      const hooks = await renderTreePageContextHooks();
      await waitForTreePageContextToLoad(hooks);
      let resolveRequest!: () => void;
      server.use(
        http.get(
          `${process.env["API_BASE_URL"]!}${ApiPaths.getContent.replace("{id}", ":id")}`,
          async ({ params }) => {
            expect(params["id"]).toEqual("2");
            return new Promise((resolve) => {
              resolveRequest = () => {
                resolve(
                  HttpResponse.json({
                    data: "dummy content",
                  } as ContentRespDto),
                );
              };
            });
          },
        ),
      );
      act(() => hooks.current.treePageContext.toggleSelect(2));
      await act(() => vi.waitUntil(() => !!resolveRequest));

      server.use(
        http.get(
          `${process.env["API_BASE_URL"]!}${ApiPaths.getContent.replace("{id}", ":id")}`,
          ({ params }) => {
            expect(params["id"]).toEqual("3");
            return HttpResponse.json({
              data: "test content 3",
            } as ContentRespDto);
          },
        ),
      );
      act(() => hooks.current.treePageContext.toggleSelect(3));
      await act(() =>
        vi.waitUntil(() => !hooks.current.treePageContext.contentForSelectedNode.isLoading),
      );

      expect(hooks.current.backendApiContext.loading).toBeFalsy();

      act(() => resolveRequest());

      expect(hooks.current.treePageContext.contentForSelectedNode.data).toEqual({
        data: "test content 3",
      });
    });
  });
});
