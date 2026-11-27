import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { ApiUser } from './models';

interface AuthResponse {
  message: string;
  user: ApiUser;
  accessToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'mosaic_access_token';
  readonly currentUser = signal<ApiUser | null>(this.readUser());

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  register(data: { username: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/register`, data, {
      withCredentials: true
    }).pipe(tap(response => this.saveSession(response)));
  }

  login(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/login`, data, {
      withCredentials: true
    }).pipe(tap(response => this.saveSession(response)));
  }

  refresh(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(
      `${API_BASE_URL}/refresh-token`, {},
      { withCredentials: true }
    ).pipe(tap(response => localStorage.setItem(this.tokenKey, response.accessToken)));
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_BASE_URL}/logout`, {},
      { withCredentials: true }
    ).pipe(tap(() => this.clearSession()));
  }

  clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('mosaic_user');
    this.currentUser.set(null);
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(this.tokenKey, response.accessToken);
    localStorage.setItem('mosaic_user', JSON.stringify(response.user));
    this.currentUser.set(response.user);
  }

  private readUser(): ApiUser | null {
    try {
      const value = localStorage.getItem('mosaic_user');
      return value ? JSON.parse(value) as ApiUser : null;
    } catch {
      return null;
    }
  }
}
