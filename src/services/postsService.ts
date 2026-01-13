import { getApiClient } from '@/lib/apiClient';
import { apiEndpoints } from '@/lib/config';
import { getAccessToken } from '@/lib/localStorage';
import axios, { AxiosError } from 'axios';
import { config } from '@/lib/config';

/**
 * Pagination Response interface
 */
export interface PaginationResponse<T> {
  content: T[];
  empty: boolean;
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  pageable: {
    offset: number;
    pageNumber: number;
    pageSize: number;
    paged: boolean;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
    unpaged: boolean;
  };
  size: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  totalElements: number;
  totalPages: number;
}

/**
 * Post interface
 */
export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorUsername: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Create post request
 */
export interface CreatePostRequest {
  title: string;
  content: string;
}

/**
 * Comment interface
 */
export interface Comment {
  id: string;
  content: string;
  author: string;
  authorUsername?: string; // API returns authorUsername
  authorId: string;
  postId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Notification interface
 */
export interface Notification {
  id: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

/**
 * Fetch all posts with pagination
 * GET /posts?page=0&size=10&sortBy=createdAt&sortDir=DESC
 * ✅ Calls through gateway: http://localhost:8088/posts
 */
export async function fetchPosts(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'createdAt',
  sortDir: 'ASC' | 'DESC' = 'DESC'
): Promise<PaginationResponse<Post>> {
  try {
    const token = getAccessToken();
    const response = await axios.get<PaginationResponse<Post>>(apiEndpoints.posts.list(), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to fetch posts:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Create a new post
 * POST /posts
 * ✅ Calls through gateway: http://localhost:8088/posts
 */
export async function createPost(data: CreatePostRequest): Promise<Post> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.post<Post>(apiEndpoints.posts.create(), data, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to create post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Upload images to Cloudinary
 * POST /posts/upload-images
 * ✅ Calls through gateway
 */
export async function uploadImages(files: File[]): Promise<string[]> {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    const response = await axios.post<string[]>(apiEndpoints.posts.uploadImages(), formData, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to upload images:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Create a new post with images (multipart)
 * POST /posts/with-images
 * ✅ Calls through gateway
 */
export async function createPostWithImages(
  data: CreatePostRequest,
  files?: File[]
): Promise<Post> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('content', data.content);
    if (files) {
      files.forEach((file) => {
        formData.append('images', file);
      });
    }

    const response = await axios.post<Post>(apiEndpoints.posts.createWithImages(), formData, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to create post with images:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Get single post by ID
 * GET /posts/{id}
 * ✅ Calls through gateway
 */
export async function fetchPostById(id: string): Promise<Post> {
  try {
    const token = getAccessToken();
    const response = await axios.get<Post>(apiEndpoints.posts.getById(id), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to fetch post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Update a post
 * PUT /posts/{id}
 * ✅ Calls through gateway
 */
export async function updatePost(id: string, data: CreatePostRequest): Promise<Post> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.put<Post>(apiEndpoints.posts.update(id), data, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to update post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Delete a post
 * DELETE /posts/{id}
 * ✅ Calls through gateway
 */
export async function deletePost(id: string): Promise<void> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    await axios.delete(apiEndpoints.posts.delete(id), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to delete post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Get my posts with pagination
 * GET /posts/my-posts?page=0&size=10&sortBy=createdAt&sortDir=DESC
 * ✅ Calls through gateway
 */
export async function fetchMyPosts(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'createdAt',
  sortDir: 'ASC' | 'DESC' = 'DESC'
): Promise<PaginationResponse<Post>> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.get<PaginationResponse<Post>>(apiEndpoints.posts.myPosts(), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to fetch my posts:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Approve a post (Moderator only)
 * PUT /posts/{id}/approve
 * ✅ Calls through gateway
 */
export async function approvePost(id: string): Promise<Post> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.put<Post>(apiEndpoints.posts.approve(id), {}, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to approve post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Reject a post (Moderator only)
 * PUT /posts/{id}/reject
 * ✅ Calls through gateway
 */
export async function rejectPost(id: string): Promise<Post> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.put<Post>(apiEndpoints.posts.reject(id), {}, {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to reject post:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Create a new comment
 * POST /comments
 * ✅ Calls through gateway: http://localhost:8088/comments
 */
export async function createComment(postId: number, content: string): Promise<Comment> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.post<Comment>(
      '/comments',
      { postId, content },
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to create comment:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Get comments for a post with pagination
 * GET /comments/post/{postId}?page=0&size=10&sortBy=createdAt&sortDir=DESC
 * ✅ Calls through gateway: http://localhost:8088/comments/post/{postId}
 */
export async function fetchCommentsByPost(
  postId: string,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'createdAt',
  sortDir: 'ASC' | 'DESC' = 'DESC'
): Promise<PaginationResponse<Comment>> {
  try {
    const token = getAccessToken();
    const response = await axios.get<PaginationResponse<Comment>>(apiEndpoints.comments.getByPost(postId), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to fetch comments:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Get all notifications
 * GET /notifications
 * ✅ Calls through gateway: http://localhost:8088/notifications
 */
export async function fetchNotifications(): Promise<Notification[]> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    const response = await axios.get<Notification[]>(apiEndpoints.notifications.list(), {
      baseURL: config.api.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to fetch notifications:', axiosError.response?.data || error);
    throw error;
  }
}
