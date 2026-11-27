import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PostsService } from '../../core/posts.service';

@Component({
  standalone: true,
  selector: 'app-create-post',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-post.component.html'
})
export class CreatePostComponent {
  caption = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  error = '';
  loading = false;

  constructor(private postsService: PostsService, private router: Router) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.error = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.error = 'Please choose an image file.';
      return;
    }
    this.selectedFile = file;
    this.previewUrl = URL.createObjectURL(file);
  }

  submit(): void {
    this.error = '';
    if (!this.selectedFile) {
      this.error = 'Choose an image before publishing.';
      return;
    }
    this.loading = true;
    this.postsService.createPost(this.selectedFile, this.caption.trim()).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: err => {
        this.error = err.error?.message || 'Post could not be created.';
        this.loading = false;
      }
    });
  }
}
