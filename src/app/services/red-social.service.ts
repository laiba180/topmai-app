import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiConectionService } from './api-conection.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RedSocialService {
 
  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService
  ) {
  }
  public addVideoToPost(data: any): any {
    const sql = this.apiConectionService.Api_url + 'PostVideo/create';
    return this.http.post(sql, data);
  }
  public uploadVideo(data: any): any {
    const sql = this.apiConectionService.Api_url + 'Video/create';
    return this.http.post(sql, data);
  }
  public createPost(data: any): any {
    const sql = this.apiConectionService.Api_url + 'Post/create';
    return this.http.post(sql, data);
  }

  public addImageToPost(data: any): any {
    const sql = this.apiConectionService.Api_url + 'Post/addImageToPost';
    return this.http.post(sql, data);
  }

  public getPostByProfileId(data: any): any {
    const sql = this.apiConectionService.Api_url + 'Post/getPostByProfileId';
    return this.http.post(sql, data);
  }

  public editPostById(data: any): any {
    const sql = this.apiConectionService.Api_url + 'Post/edit';
    return this.http.post(sql, data);
  }

  public getContactsPostByProfileId(data: string) {
    const sql =
      this.apiConectionService.Api_url +
      `Post/getContactsPostByProfileId?idProfile=${data}`;
    return this.http.get(sql);
  }

  public likePost(data: any) {
    const sql = this.apiConectionService.Api_url + 'PostLike/create';
    return this.http.post(sql, data);
  }

  public comentPost(data: any) {
    const sql = this.apiConectionService.Api_url + 'PostComment/create';
    return this.http.post(sql, data);
  }
  public replyComent(data: any) {
    const sql = this.apiConectionService.Api_url + 'PostComment/reply';
    return this.http.post(sql, data);
  }
  public likeComment(data: any) {
    const sql = this.apiConectionService.Api_url + 'PostCommentLikes/likeComment';
    return this.http.post(sql, data);
  }
  public translateText(text: string, targetLang: string): Observable<{ translatedText: string }> {
    const sql = this.apiConectionService.Api_url + 'Post/translate'; // Usa tu gestor de URLs
    const data = { text, target: targetLang };
  
    return this.http.post<{ translatedText: string }>(sql, data);
  }
    
}