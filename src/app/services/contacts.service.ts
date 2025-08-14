import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiConectionService } from './api-conection.service';

@Injectable({
  providedIn: 'root',
})
export class ContactsService {
  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService
  ) {}

  addContacts(data) {
    const url = this.apiConectionService.Api_url + 'Contact/addContactById';
    return this.http.post(url, data);
  }

  getContacts(data) {
    const url = this.apiConectionService.Api_url + 'Contact/getMyContact';
    return this.http.post(url,data);
  }

  searchContacts(data) {
    const url = this.apiConectionService.Api_url + 'Profile/search';
    return this.http.post(url, data);
  }

  searchMyContacts(data) {
    const url = this.apiConectionService.Api_url + 'Profile/searchContacts';
    return this.http.post(url, data);
  }
}
