import { ApiConectionService } from './api-conection.service';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService
  ) {
  }

  getCartByProfile(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Profile/getCartByProfile',
      { id }
    );
  }

  addPublicationToCart(id: string, publicationId: string, amount: number) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Profile/addPublicationToCart',
      { id, publicationId, amount }
    );
  }
}
