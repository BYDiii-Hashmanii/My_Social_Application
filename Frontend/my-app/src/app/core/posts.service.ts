import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { SocialPost } from './models';

interface PostsResponse {
  message: string;
  posts: SocialPost[];
}

@Injectable({ providedIn: 'root' })
export class PostsService {
  constructor(private http: HttpClient) {}

  getAllPosts(): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(`${API_BASE_URL}/get-all-posts`);
  }

  getMyPosts(): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(`${API_BASE_URL}/get-user-posts`);
  }

  createPost(image: File, caption: string): Observable<{ message: string; post: SocialPost }> {
    const form = new FormData();
    form.append('image', image);
    form.append('caption', caption);
    return this.http.post<{ message: string; post: SocialPost }>(
      `${API_BASE_URL}/create-post`, form
    );
  }
}
