import { TreeApi } from '../api/tree-api';
import { getRootNode } from '../tree-util.ts';

export const cleanUpDb = (treeApi: TreeApi) => {
  const nodes = treeApi.getFlatNodes();
  const rootNode = getRootNode(nodes);

  if (rootNode) {
    treeApi.deleteNode(rootNode.id);
  }
};
