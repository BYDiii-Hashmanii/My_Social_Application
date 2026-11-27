export interface ApiUser {
  username: string;
  email: string;
}

export interface PostUser {
  _id?: string;
  username: string;
  email?: string;
}

export interface SocialPost {
  _id: string;
  image: string;
  caption: string;
  user: PostUser;
  likes?: string[];
  comments?: unknown[];
  createdAt: string;
}
