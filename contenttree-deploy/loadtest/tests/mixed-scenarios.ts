import { LoginRespDto } from '../../api/schema.ts';
import { cleanUpDb } from '../lib/actions/clean-up-db.ts';
import { logIn } from '../lib/actions/log-in.ts';
import { setUpDb } from '../lib/actions/set-up-db.ts';
import { TreeApi } from '../lib/api/tree-api.ts';
import { pickRandomScenarioWithWeights, withCumulativeWeights } from '../lib/scenario-selection.ts';
import { deleteNode } from '../lib/scenarios/delete-node.ts';
import { editNode } from '../lib/scenarios/edit-node.ts';
import { moveNode } from '../lib/scenarios/move-node.ts';
import { searchNode } from '../lib/scenarios/search-node.ts';

export const options = {
  scenarios: {
    'mixed-scenarios': {
      executor: 'ramping-arrival-rate',
      startRate: 30,
      timeUnit: '1s',
      preAllocatedVUs: 2400,
      stages: [
        { target: 500, duration: '10s' },
        { target: 500, duration: '40s' },
        { target: 120, duration: '10s' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
    dropped_iterations: ['count<10'],
  },
};

export function setup() {
  const loginRes = logIn();

  const treeApi = new TreeApi(loginRes!.token);

  cleanUpDb(treeApi);
  setUpDb(treeApi);

  return loginRes!;
}

const scenarios = withCumulativeWeights([
  {
    weight: 0.17,
    execute: deleteNode,
  },
  {
    weight: 0.25,
    execute: editNode,
  },
  {
    weight: 0.4,
    execute: searchNode,
  },
  {
    weight: 0.18,
    execute: moveNode,
  },
]);

export default function mixedScenarios(loginRes: LoginRespDto) {
  if (!loginRes) return;
  return pickRandomScenarioWithWeights(scenarios).execute(loginRes.token);
}

export { handleSummary } from '../lib/summary.ts';
