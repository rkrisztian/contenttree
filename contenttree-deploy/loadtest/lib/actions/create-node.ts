import { sleep } from 'k6';
import { TreeApi } from '../api/tree-api.ts';

export const createNode = (treeApi: TreeApi, name: string, content: string, parentId: number) => {
  treeApi.createNode({ name, content, parentId });

  // Client reloads tree after write operation.
  const nodes = treeApi.getFlatNodes();
  const node = nodes.find((n) => n.name == name)!;
  treeApi.getContentForSelectedNode(node.id);
  sleep(1);

  return node;
};
