import { AppConfigService } from '@/app/app-config.service';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ApiPaths, type LoginReqDto, type LoginRespDto } from './schema';

@Service()
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);

  readonly login = (credentials: LoginReqDto) =>
    this.http.post<LoginRespDto>(`${this.config.apiBaseUrl()}${ApiPaths.login}`, credentials);
}
