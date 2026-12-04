import { APIRequestContext } from '@playwright/test';
import { ApiPaths, CreateTreeNodeReqDTO, TreeNodeRespDTO } from '../../api/schema';

type Headers = { [key: string]: string };

export const createNode = async (
  request: APIRequestContext,
  headers: Headers,
  node: CreateTreeNodeReqDTO,
) => {
  const createResponse = await request.put(ApiPaths.createNode, { headers, data: node });

  if (!createResponse.ok()) {
    throw new Error(`Failed to create node: ${await createResponse.text()}`);
  }
};

export const listNodes = async (request: APIRequestContext, headers: Headers) => {
  const listResponse = await request.get<TreeNodeRespDTO[]>(ApiPaths.listTree, { headers });

  if (!listResponse.ok()) {
    throw new Error(`Failed to list nodes: ${await listResponse.text()}`);
  }

  return await listResponse.json();
};

export const deleteNode = async (request: APIRequestContext, headers: Headers, nodeId: number) => {
  const deleteResponse = await request.delete(ApiPaths.deleteNode.replace('{id}', String(nodeId)), {
    headers,
  });

  if (!deleteResponse.ok()) {
    throw new Error(`Failed to delete root node: ${await deleteResponse.text()}`);
  }
};
