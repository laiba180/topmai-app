import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { ApiConectionService } from './api-conection.service';
import { environment } from '../../environments/environment';
import { Observable } from "rxjs";
import { Image } from '../models/image.model';


@Injectable({
  providedIn: 'root'
}) 
export class ImageService {

  constructor(private http: HttpClient,private apiConectionService: ApiConectionService) { }

  public create(urlImage: String):any {
    let url = this.apiConectionService.Api_url + "Image/create";
    return this.http.post(url,{urlImage});
  } 

  public generateUrl(file:File):any{

    let formData:FormData = new FormData();
    formData.append('file',file);
 
    let url = environment.imageUrl + localStorage.getItem('uid');
 
    return this.http.post(url,formData);
  }
}
