import type { AxiosInstance } from "axios";
import type { RefObject } from "react";
import { ApiPaths, type LoginReqDto, type LoginRespDto } from "./schema";

export class AuthApi {
  constructor(private readonly backendApiRef: RefObject<AxiosInstance>) {}

  readonly login = async (credentials: LoginReqDto) =>
    (await this.getBackendApi().post<LoginRespDto>(ApiPaths.login, credentials)).data;

  private readonly getBackendApi = () => this.backendApiRef.current;
}
