import type { AxiosInstance, GenericAbortSignal } from "axios";
import type { RefObject } from "react";
import {
  ApiPaths,
  type ContentRespDto,
  type CreateTreeNodeReqDTO,
  type TreeNodeRespDTO,
  type UpdateTreeNodeReqDTO,
} from "@/app/_lib/api/schema";

export class TreeApi {
  constructor(private readonly backendApiRef: RefObject<AxiosInstance>) {}

  readonly getFlatNodes = async (signal: GenericAbortSignal) =>
    (await this.getBackendApi().get<TreeNodeRespDTO[]>(ApiPaths.listTree, { signal })).data;

  readonly getContentForSelectedNode = async (selectedNodeId: number, signal: GenericAbortSignal) =>
    (
      await this.getBackendApi().get<ContentRespDto>(
        ApiPaths.getContent.replace("{id}", encodeURIComponent(selectedNodeId)),
        { signal },
      )
    ).data;

  readonly getFoundNodes = async (searchText: string, signal: GenericAbortSignal) =>
    searchText
      ? (
          await this.getBackendApi().get<number[]>(ApiPaths.findNode, {
            params: { text: searchText },
            signal,
          })
        ).data
      : [];

  readonly createNode = async (node: CreateTreeNodeReqDTO, signal: GenericAbortSignal) =>
    this.getBackendApi().put(ApiPaths.createNode, node, { signal });

  readonly updateNode = async (node: UpdateTreeNodeReqDTO, signal: GenericAbortSignal) =>
    this.getBackendApi().post(ApiPaths.updateNode, node, { signal });

  readonly deleteNode = async (id: number, signal: GenericAbortSignal) =>
    this.getBackendApi().delete(ApiPaths.deleteNode.replace("{id}", encodeURIComponent(id)), {
      signal,
    });

  readonly moveNode = async (nodeId: number, newParentId: number, signal: GenericAbortSignal) =>
    this.getBackendApi().post(ApiPaths.moveNode, null, {
      params: { nodeId, newParentId },
      signal,
    });

  private readonly getBackendApi = () => this.backendApiRef.current;
}
