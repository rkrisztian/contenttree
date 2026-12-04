import http from 'k6/http';
import { ApiPaths, type LoginReqDto, type LoginRespDto } from '../../../api/schema.ts';
import { failOnError } from '../api-util.ts';
import { BASE_URL } from '../constants.ts';

export class AuthApi {
  readonly login = (credentials: LoginReqDto) => {
    const res = http.post(`${BASE_URL}${ApiPaths.login}`, JSON.stringify(credentials), {
      headers: { 'Content-Type': 'application/json' },
    });
    failOnError(res);
    return res.json() as LoginRespDto;
  };
}
