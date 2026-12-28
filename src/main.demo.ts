// Start file of the online demo. The fake API runs inside the browser, so no server is needed.
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { map, timer } from 'rxjs';
import { answer } from '../api/shop.mjs';
import { App } from './app/app';
import { appConfig } from './app/app.config';

const fakeApi: HttpInterceptorFn = (request) => {
  const params = new URLSearchParams(request.params.toString());
  const { body, delay } = answer(request.method, request.url, params, request.body);
  return timer(delay).pipe(
    map(() => {
      if (body === undefined) throw new HttpErrorResponse({ status: 404, url: request.url });
      // New objects every time, like a real API.
      return new HttpResponse({ status: 200, body: structuredClone(body) });
    }),
  );
};

const demoConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideHttpClient(withInterceptors([fakeApi])),
    { provide: LocationStrategy, useClass: HashLocationStrategy },
  ],
});

bootstrapApplication(App, demoConfig).catch((err) => console.error(err));
