import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class ApiConectionService {

  Api_url = environment.baseUrl;

  constructor() { }
}
