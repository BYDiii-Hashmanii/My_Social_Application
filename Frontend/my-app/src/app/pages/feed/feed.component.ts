import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostsService } from '../../core/posts.service';
import { SocialPost } from '../../core/models';

@Component({
  standalone: true,
  selector: 'app-feed',
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './feed.component.html'
})
export class FeedComponent implements OnInit {
  posts: SocialPost[] = [];
  loading = true;
  error = '';

  constructor(private postsService: PostsService) {}

  ngOnInit(): void { this.loadPosts(); }

  loadPosts(): void {
    this.loading = true;
    this.postsService.getAllPosts().subscribe({
      next: response => {
        this.posts = response.posts || [];
        this.loading = false;
      },
      error: err => {
        this.error = err.error?.message || 'Could not load posts. Please try again.';
        this.loading = false;
      }
    });
  }
}
