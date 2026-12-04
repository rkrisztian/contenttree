import { sleep } from 'k6';
import { createNode } from '../actions/create-node.ts';
import { loadTree } from '../actions/load-tree.ts';
import { TreeApi } from '../api/tree-api.ts';
import { getRootNode, unique } from '../tree-util.ts';

export const deleteNode = (token: string) => {
  const treeApi = new TreeApi(token);

  const nodes = loadTree(treeApi);
  const node = createNode(
    treeApi,
    unique('node to be deleted'),
    'content for node to be deleted',
    getRootNode(nodes).id,
  );
  treeApi.deleteNode(node.id);

  // Client reloads the tree after write.
  treeApi.getFlatNodes();
  treeApi.getContentForSelectedNode(node.parentId!);
  sleep(1);
};
