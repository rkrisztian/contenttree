import { AppConfigService } from '@/app/app-config.service';
import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import {
  ApiPaths,
  type ContentRespDto,
  type CreateTreeNodeReqDTO,
  type TreeNodeRespDTO,
  type UpdateTreeNodeReqDTO,
} from './schema';

@Service()
export class TreeApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);

  readonly rawNodes = httpResource<TreeNodeRespDTO[]>(
    () => `${this.config.apiBaseUrl()}${ApiPaths.listTree}`,
  );

  readonly contentForSelectedNode = (selectedNodeId: Signal<number | null>) =>
    httpResource<ContentRespDto>(() =>
      selectedNodeId()
        ? `${this.config.apiBaseUrl()}${ApiPaths.getContent.replace(
            '{id}',
            encodeURIComponent(selectedNodeId()!),
          )}`
        : undefined,
    );

  readonly foundNodes = (searchText: Signal<string>) =>
    httpResource<number[]>(() =>
      searchText()
        ? {
            url: `${this.config.apiBaseUrl()}${ApiPaths.findNode}`,
            params: { text: searchText() },
          }
        : undefined,
    ).asReadonly();

  readonly createNode = (node: CreateTreeNodeReqDTO) =>
    this.http.put(`${this.config.apiBaseUrl()}${ApiPaths.createNode}`, node);

  readonly updateNode = (node: UpdateTreeNodeReqDTO) =>
    this.http.post(`${this.config.apiBaseUrl()}${ApiPaths.updateNode}`, node);

  readonly deleteNode = (id: number) =>
    this.http.delete(
      `${this.config.apiBaseUrl()}${ApiPaths.deleteNode.replace('{id}', encodeURIComponent(id))}`,
    );

  readonly moveNode = (nodeId: number, newParentId: number) =>
    this.http.post(`${this.config.apiBaseUrl()}${ApiPaths.moveNode}`, null, {
      params: { nodeId, newParentId },
    });
}
