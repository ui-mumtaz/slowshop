import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ReferenceCache } from './reference-cache';

describe('ReferenceCache', () => {
  let cache: ReferenceCache;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    cache = TestBed.inject(ReferenceCache);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => vi.useRealTimers());

  it('sends one request for many readers', () => {
    const seen: unknown[] = [];
    cache.get('/a').subscribe((v) => seen.push(v));
    cache.get('/a').subscribe((v) => seen.push(v));
    http.expectOne('/a').flush('first');
    cache.get('/a').subscribe((v) => seen.push(v));
    http.verify();
    expect(seen).toEqual(['first', 'first', 'first']);
  });

  it('asks again after five minutes and after clear()', () => {
    cache.get('/a').subscribe();
    http.expectOne('/a').flush('first');
    vi.advanceTimersByTime(5 * 60 * 1000);
    cache.get('/a').subscribe();
    http.expectOne('/a').flush('second');
    cache.clear();
    cache.get('/a').subscribe();
    http.expectOne('/a').flush('third');
  });

  it('does not keep an error', () => {
    let error = 0;
    let value: unknown;
    cache.get('/a').subscribe({ error: () => error++ });
    http.expectOne('/a').flush('no', { status: 500, statusText: 'Server error' });
    cache.get('/a').subscribe((v) => (value = v));
    http.expectOne('/a').flush('good');
    expect([error, value]).toEqual([1, 'good']);
  });
});
