import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';

const FIVE_MINUTES = 5 * 60 * 1000;

/** For data that changes rarely, like suppliers and categories. Never for stock or prices. */
@Injectable({ providedIn: 'root' })
export class ReferenceCache {
  private readonly http = inject(HttpClient);
  private readonly entries = new Map<string, { until: number; data: Observable<unknown> }>();

  get<T>(url: string): Observable<T> {
    const saved = this.entries.get(url);
    if (saved && saved.until > Date.now()) return saved.data as Observable<T>;

    // After an error, shareReplay sends the request again for the next reader.
    const data = this.http.get<T>(url).pipe(shareReplay(1));
    this.entries.set(url, { until: Date.now() + FIVE_MINUTES, data });
    return data;
  }

  /** Call this after a change, and when the user logs out. */
  clear() {
    this.entries.clear();
  }
}
