import { ApiPaths } from '@/app/api/schema';
import { TreeApiService } from '@/app/api/tree-api.service';
import { environment } from '@/environments/environment.development';
import { it } from '@/test-utils/msw-test';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { http, HttpResponse } from 'msw/http';
import { lastValueFrom } from 'rxjs';
import { errorInterceptor } from './error-interceptor';
import { ErrorService } from './error.service';

describe('errorInterceptor', () => {
  let treeApiService: TreeApiService;
  let errorService: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptors([errorInterceptor])),
        TreeApiService,
        ErrorService,
      ],
    });

    treeApiService = TestBed.inject(TreeApiService);
    errorService = TestBed.inject(ErrorService);
  });

  afterEach(() => {
    // Ensure there is no active timeout
    errorService.hideLatestError();
  });

  it('should show error on missing backend connection', async ({ server }) => {
    server.use(
      http.post(`${environment.apiBaseUrl}${ApiPaths.moveNode}`, () => {
        return HttpResponse.error();
      }),
    );

    await expect(lastValueFrom(treeApiService.moveNode(2, 3))).rejects.toThrow(
      expect.objectContaining({ name: 'HttpErrorResponse', status: 0 }),
    );

    expect(errorService.latestError()).toMatchObject(
      expect.objectContaining({ error: 'Unexpected error' }),
    );
  });

  it('should show error with trace ID on bad response', async ({ server }) => {
    server.use(
      http.post(`${environment.apiBaseUrl}${ApiPaths.moveNode}`, () => {
        return HttpResponse.json(
          {
            status: 400,
            error: 'Content tree service error',
            message: 'Node cannot be moved into a descendant',
            path: ApiPaths.moveNode,
            traceId: '0123456789abcdef0123456789abcdef',
            trace: 'Dummy stacktrace (dev mode only)',
            timestamp: '2026-01-01T11:12:13.001234567Z',
          },
          { status: 400 },
        );
      }),
    );

    await expect(lastValueFrom(treeApiService.moveNode(2, 3))).rejects.toThrow(
      expect.objectContaining({ name: 'HttpErrorResponse', status: 400 }),
    );

    expect(errorService.latestError()).toMatchObject({
      error: 'Content tree service error',
      message: 'Node cannot be moved into a descendant',
      traceId: '0123456789abcdef0123456789abcdef',
    });
  });
});
