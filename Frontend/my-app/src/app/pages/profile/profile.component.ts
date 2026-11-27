import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { PostsService } from '../../core/posts.service';
import { SocialPost } from '../../core/models';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  posts: SocialPost[] = [];
  loading = true;
  error = '';

  constructor(public auth: AuthService, private postsService: PostsService) {}

  ngOnInit(): void {
    this.postsService.getMyPosts().subscribe({
      next: response => {
        this.posts = response.posts || [];
        this.loading = false;
      },
      error: err => {
        this.error = err.error?.message || 'Could not load your posts.';
        this.loading = false;
      }
    });
  }
}
