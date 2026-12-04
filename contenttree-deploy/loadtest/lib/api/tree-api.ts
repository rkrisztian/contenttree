import http from 'k6/http';
import {
  ApiPaths,
  type ContentRespDto,
  type CreateTreeNodeReqDTO,
  type TreeNodeRespDTO,
  type UpdateTreeNodeReqDTO,
} from '../../../api/schema.ts';
import { URLSearchParams } from '../../vendor/url.js';
import { failOnError } from '../api-util.ts';
import { BASE_URL } from '../constants.ts';

export class TreeApi {
  constructor(private readonly token: string) {}

  readonly getFlatNodes = () => {
    const res = http.get(`${BASE_URL}${ApiPaths.listTree}`, this.authHeaders());
    failOnError(res);
    return res.json() as TreeNodeRespDTO[];
  };

  readonly getContentForSelectedNode = (selectedNodeId: number) => {
    const res = http.get(
      `${BASE_URL}${ApiPaths.getContent.replace('{id}', encodeURIComponent(selectedNodeId))}`,
      this.authHeaders(),
    );
    failOnError(res);
    return res.json() as ContentRespDto;
  };

  readonly getFoundNodes = (searchText: string) => {
    const res = http.get(
      `${BASE_URL}${ApiPaths.findNode}?${new URLSearchParams([['text', searchText]])}`,
      this.authHeaders(),
    );
    failOnError(res);
    return res.json() as number[];
  };

  readonly createNode = (node: CreateTreeNodeReqDTO) => {
    const res = http.put(
      `${BASE_URL}${ApiPaths.createNode}`,
      JSON.stringify(node),
      this.authHeaders(),
    );
    failOnError(res);
  };

  readonly updateNode = (node: UpdateTreeNodeReqDTO) => {
    const res = http.post(
      `${BASE_URL}${ApiPaths.updateNode}`,
      JSON.stringify(node),
      this.authHeaders(),
    );
    failOnError(res);
  };

  readonly deleteNode = (id: number) => {
    const res = http.del(
      `${BASE_URL}${ApiPaths.deleteNode.replace('{id}', encodeURIComponent(id))}`,
      undefined,
      this.authHeaders(),
    );
    failOnError(res);
  };

  readonly moveNode = (nodeId: number, newParentId: number) => {
    const res = http.post(
      `${BASE_URL}${ApiPaths.moveNode}?${new URLSearchParams([
        ['nodeId', String(nodeId)],
        ['newParentId', String(newParentId)],
      ])}`,
      undefined,
      this.authHeaders(),
    );
    failOnError(res);
  };

  private readonly authHeaders = () => {
    return {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
    };
  };
}
