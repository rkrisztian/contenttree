import { check } from 'k6';
import http from 'k6/http';

export const failOnError = (res: http.RefinedResponse<http.ResponseType | undefined>) => {
  if (!check(res, { 'status is 2xx': (r) => r.status >= 200 && r.status < 300 })) {
    throw new Error(JSON.stringify(res.json()));
  }
};
