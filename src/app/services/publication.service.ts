import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, lastValueFrom } from 'rxjs';
import { ApiConectionService } from './api-conection.service';
import { environment } from '../../environments/environment.prod';
import { PaginatedApiResponse } from '../models/api-response.model';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PublicationService {
  private baseUrl = environment.baseUrl;
  private publicationDeletedSource = new Subject<void>();
  publicationDeleted$ = this.publicationDeletedSource.asObservable();

  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService
  ) {}
  notifyPublicationDeleted() {
    console.log("Notificación de eliminación de publicación emitida");

    this.publicationDeletedSource.next();
  }
  getAllCategory(
    pageIndex: number = 1,
    pageSize: number = 10
  ): Promise<PaginatedApiResponse<any>> {
    return lastValueFrom(
      this.http.post<PaginatedApiResponse<any>>(
        this.baseUrl + 'Category/getAll',
        {
          page: pageIndex,
          pageSize,
        }
      )
    );
  }

  getAllSubCategoryByCategory(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url +
        'SubCategory/getSubcategoriesByCategoryId',
      { id }
    );
  }

  getAllCurrency() {
    return this.http.post(
      this.apiConectionService.Api_url + 'Currency/getAll',
      {}
    );
  }

  submitPublication(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/create',
      data
    );
  }

  getPublication(id: string): Observable<any> {
    return this.http.post<any>(
      this.apiConectionService.Api_url + 'Publication/get1',
      { id }
    );
  }
  getPublication1(id: string): Observable<any> {
    return this.http.post<any>(
      this.apiConectionService.Api_url + 'Publication/get',
      { id }
    );
  }

  getProfile(id: string) {
    const url = this.baseUrl + `Profile/get?idProfile=${id}`;
    return this.http.get(url);
  }

  addImageToPublication(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/addImageToPublication1',
      data
    );
  }

  getImagesByPublication(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/getImagesByPublication1',
      { id }
    );
  }

  getPublicationsByProfile(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/getPublicationsByProfile',
      { id }
    );
  }

  editPublication(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/edit',
      data
    );
  }

  addurlPrincipalImage(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/addurlPrincipalImage',
      data
    );
  }

  deletePublication(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/Delete',
      { id }
    );
  }
  delete(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/Delete',
      { id }
    );
  }
  deleteImage(imageId: string, publicationId: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/deleteImage',
      { imageId, publicationId } // Enviar ambos valores en el cuerpo de la petición
    );
  }
  
  changeStatusPublication(id: string, status: number) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/edit',
      { id, status }
    );
  }
  republishPublication(id: string) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Publication/republish',
      { id }
    );
  }
  renewMultiplePublications(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url +
        'Publication/renewMultiplePublications',
      data
    );
  }

  removeMultiplePublications(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url +
        'Publication/removeMultiplePublications',
      data
    );
  }

  favAdd(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url + 'FavoritePublication/create',
      data
    );
  }

  favDelete(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url + 'FavoritePublication/delete',
      data
    );
  }

  favGet(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url +
        'FavoritePublication/getFavoritePublicationsByProfileId',
      data
    );
  }

  complaintGet(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Reason/getAll',
      data
    );
  }

  complaintSet(data: any) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Complaint/create',
      data
    );
  }

  createSell(data) {
    const url = this.apiConectionService.Api_url + 'SellRequest/create';
    return this.http.post(url, data);
  }

  getSellRequest(data:any) {
    console.log("Sending data to backend:"); // Verificar qué datos se están enviando
    console.log(data); // Verificar qué datos se están enviando
    console.log("Sending data to backend:"); // Verificar qué datos se están enviando

    const url = this.apiConectionService.Api_url + 'SellRequest/get';
    return this.http.post(url, data);
  }

  getAtributes(data) {
    const url =
      this.apiConectionService.Api_url + 'Attribute/getAttributesByCategoryId';
    return this.http.post(url, data);
  }

  setAtributes(data) {
    const url =
      this.apiConectionService.Api_url + 'PublicationAttribute/create';
    return this.http.post(url, data);
  }

  removeImages(data) {
    const url =
      this.apiConectionService.Api_url + 'Publication/removeImagePublications';
    return this.http.post(url, data);
  }

  acceptSellOffer(data) {
    const url =
      this.apiConectionService.Api_url + 'SellRequest/acceptSellOffer';
    return this.http.post(url, data);
  }

  declineSellOffer(data) {
    const url =
      this.apiConectionService.Api_url + 'SellRequest/declineSellOffer';
    return this.http.post(url, data);
  }

  confirmSellOffer(data) {
    const url =
      this.apiConectionService.Api_url + 'SellRequest/confirmSellOffer';
    return this.http.post(url, data);
  }

  getPayments() {
    const url = this.apiConectionService.Api_url + 'PaymentMethod/getAll';
    return this.http.post(url, null);
  }

  getBuyOffersByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'SellRequest/getBuyOffersByUserId';
    return this.http.post(url, data);
  }

  getSellOffersByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'SellRequest/getSellOffersByUserId';
    return this.http.post(url, data);
  }

  getSellsByProfileId(data) {
    const url = this.apiConectionService.Api_url + 'Sell/getSellsByProfileId';
    return this.http.post(url, data);
  }

  getBuysByProfileId(data) {
    const url = this.apiConectionService.Api_url + 'Sell/getBuysByProfileId';
    return this.http.post(url, data);
  }

  getSellById(data: { id: any }) {
    const url = this.apiConectionService.Api_url + 'Sell/get';
    return this.http.post(url, data);
  }

  getCommission(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'SellRequest/getComissions',
      data
    );
  }

  createAddress(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Address/create',
      data
    );
  }

  getAddress(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Address/getAddressesByProfileId',
      data
    );
  }

  getAddressById(data: { id: any }) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Address/get',
      data
    );
  }

  editAddress(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'Address/edit',
      data
    );
  }

  getBankAccount(data) {
    return this.http.post(
      this.apiConectionService.Api_url + 'BankAccount/getByUser',
      data
    );
  }

  editBankAccount(idCuenta: string) {
    return this.http.post(
      this.apiConectionService.Api_url +
        'BankAccount/DefaultBankAccount?idBankAccount=' +
        idCuenta,
      null
    );
  }
}
