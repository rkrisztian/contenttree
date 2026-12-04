import { sleep } from 'k6';
import { TreeNodeRespDTO } from '../../../api/schema.ts';
import { createNode } from '../actions/create-node.ts';
import { loadTree } from '../actions/load-tree.ts';
import { TreeApi } from '../api/tree-api.ts';
import { getRootNode, unique } from '../tree-util.ts';

export const editNode = (token: string) => {
  const treeApi = new TreeApi(token);
  let node: TreeNodeRespDTO | undefined;

  try {
    const nodes = loadTree(treeApi);
    node = createNode(
      treeApi,
      unique('node to be edited'),
      'content for node to be edited',
      getRootNode(nodes).id,
    );
    treeApi.updateNode({
      id: node.id,
      name: unique('node to be edited - changed'),
      content: 'content for node to be edited - changed',
    });

    // Client reloads the tree after write.
    treeApi.getFlatNodes();
    treeApi.getContentForSelectedNode(node.id);
    sleep(1);
  } finally {
    if (node) treeApi.deleteNode(node.id);
  }
};
