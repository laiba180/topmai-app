import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from '../../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  clickedcategory: any = [];
  private baseUrl = environment.baseUrl;
  private readonly headers: { headers: HttpHeaders };

  constructor(private http: HttpClient) {
    const cabecera = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('tokenTopmai')
    };
    this.headers = {headers: new HttpHeaders(cabecera)};
  }

  getData(url) {
    return this.http.get(this.baseUrl + url);
  }

  postData(url, data) {
    return this.http.post(this.baseUrl + url, data);
  }

  userToken() {
    return localStorage.getItem('tokenTopmai');
  }

  getIp() {
    const url = 'https://api.ipify.org/?format=json';
    return this.http.get(url);
  }

  disconnectOneSignal(data: any) {
    const url = this.baseUrl + 'Chat/disconnectOneSignal';
    return this.http.post(url, data, this.headers);
  }

  getDataWithToken(url) {
    return this.http.get(this.baseUrl + url, this.headers);
  }

  postDataWithToken(url, data) {
    return this.http.post(this.baseUrl + url, data, this.headers);
  }

  connectToChat(data: any) {
    const url = this.baseUrl + 'Chat/connectToOneSignal';
    return this.http.post(url, data, this.headers);
  }

  getusertablebyid(data: any) {
    const url = this.baseUrl + 'User/get?idUser=' + data.id;
    return this.http.get(url, this.headers);
  }

  //Get all para probar:
  getAll() {
    const url = this.baseUrl + 'user/getAll';
    return this.http.post(url, this.headers);
  }

  //registro con email o celular:
  register(data: any, ip: any) {
    const url = this.baseUrl + 'User/create?ip=' + ip;
    return this.http.post(url, data, this.headers);
  }

  login(data: any, ip: any) {
    const url = this.baseUrl + 'User/login?ip=' + ip;
    return this.http.post(url, data, this.headers);
  }

  getallprofiles(data: any) {
    const url = this.baseUrl + 'Profile/getAll';
    return this.http.post(url, data, this.headers);
  }

  like(data: any) {
    const url = this.baseUrl + 'PublicationLike/create';
    return this.http.post(url, data, this.headers);
  }

  getProfile(data: any) {
    const url = this.baseUrl + 'Profile/get';
    return this.http.post(url, data, this.headers);
  }

  getperfilbyid(data: any) {
    const url = this.baseUrl + 'Profile/get';
    return this.http.post(url, data, this.headers);
  }

  genders(data: any) {
    const url = this.baseUrl + 'Gender/getAll';
    return this.http.post(url, data, this.headers);
  }

  countries(data: any) {
    const url = this.baseUrl + 'Country/getAll';
    return this.http.post(url, data, this.headers);
  }

  createimage(data: any) {
    const url = this.baseUrl + 'Image/create';
    return this.http.post(url, data, this.headers);
  }

  getimage(data: any) {
    const url = this.baseUrl + 'Image/get';
    return this.http.post(url, data, this.headers);
  }

  createShippment(json: {
    addressFromId: any;
    addressToId: any;
    width: any;
    height: any;
    length: any;
    weight: any;
    amount: any;
    personalized: any;
    providerName: string;
    profileId: string;
  }) {
    const url = this.baseUrl + 'Shippment/create';
    return this.http.post(url, json, this.headers);
  }

  resetPass(data: any, code) {
    const url = this.baseUrl + 'User/recoverPassword?code=' + code;
    return this.http.post(url, data, this.headers);
  }

  userEdit(data: any, token) {
    const url = this.baseUrl + 'User/edit';
    return this.http.post(url, data, this.headers);
  }

  validateCode(data: any) {
    const url = this.baseUrl + 'User/verifyCode';
    return this.http.post(url, data, this.headers);
  }

  createprofile(data: any) {
    const url = this.baseUrl + 'User/createProfile';
    return this.http.post(url, data, this.headers);
  }

  updateProfile(data: any) {
    const url = this.baseUrl + 'Profile/edit';
    return this.http.post(url, data, this.headers);
  }

  getallcategories(data: any) {
    const url = this.baseUrl + 'Category/getall';
    return this.http.post(url, data, this.headers);
  }

  subcategoriesbycategoriid(data: any) {
    const url = this.baseUrl + 'SubCategory/getSubcategoriesByCategoryId';
    return this.http.post(url, data, this.headers);
  }

  getPublicationsBySubcategory(data: any) {
    const url = this.baseUrl + 'publication/getPublicationsBySubcategory';
    return this.http.post(url, data, this.headers);
  }

  getSubcategoriesMostUsed(data: any) {
    const url = this.baseUrl + 'Subcategory/getSubcategoriesMostUsed';
    return this.http.post(url, data, this.headers);
  }

  getPublicationsByCategory(data: any) {
    const url = this.baseUrl + 'publication/getPublicationsByCategory';
    return this.http.post(url, data, this.headers);
  }

  getPublicationdetailsbyID(data: any) {
    const url = this.baseUrl + 'publication/get';
    return this.http.post(url, data, this.headers);
  }

  sendmailtoframeworknet(data: any) {
    const url = this.baseUrl + 'Email/sendEmail';
    return this.http.post(url, data, this.headers);
  }

  createPublicationComment(data: any) {
    const url = this.baseUrl + 'PublicationComment/create';
    return this.http.post(url, data, this.headers);
  }

  getPublicationComment(data: any) {
    const url = this.baseUrl + 'PublicationComment/getPublicationCommentsByPublication';
    return this.http.post(url, data, this.headers);
  }

  getReviewTypeAll(data: any) {
    const url = this.baseUrl + 'ReviewType/getAll';
    return this.http.post(url, data, this.headers);
  }

  getMyValorationToProfileId(data: any) {
    const url = this.baseUrl + 'ProfileReview/getMyValorationToProfileId';
    return this.http.post(url, data, this.headers);
  }

  createProfileReview(data: any) {
    const url = this.baseUrl + 'ProfileReview/create';
    return this.http.post(url, data, this.headers);
  }

  getAmountOfSellsByProfileId(data: any) {
    const url = this.baseUrl + 'Sell/getAmountOfSellsByProfileId';
    return this.http.post(url, data, this.headers);
  }

  getAmountOfBuysByProfileId(data: any) {
    const url = this.baseUrl + 'Sell/getAmountOfBuysByProfileId';
    return this.http.post(url, data, this.headers);
  }

  getAmountOfShippmentsByProfileId(data: any) {
    const url = this.baseUrl + 'Sell/getAmountOfShippmentsByProfileId';
    return this.http.post(url, data, this.headers);
  }

  getPublicationsByProfile(data: any) {
    const url = this.baseUrl + 'Publication/getPublicationsByProfile';
    return this.http.post(url, data, this.headers);
  }

  getValorationByProfileId(data: any) {
    const url = this.baseUrl + 'ProfileReview/getValorationByProfileId';
    return this.http.post(url, data, this.headers);
  }

  getProfileReviewsByProfileId(data: any) {
    const url = this.baseUrl + 'ProfileReview/getProfileReviewsByProfileId';
    return this.http.post(url, data, this.headers);
  }

  getSellerLevelByProfileId(data: any) {

    const url = this.baseUrl + 'Profile/getSellerLevelByProfileId';
    return this.http.post(url, data, this.headers);
  }

  createAddress(data: any) {
    const url = this.baseUrl + 'Address/create';
    return this.http.post(url, data, this.headers);
  }

  createFavoriteSeller(data: any) {
    const url = this.baseUrl + 'FavoriteSeller/create';
    return this.http.post(url, data, this.headers);
  }

  getFavoriteSeller(data: any) {
    const url = this.baseUrl + 'FavoriteSeller/getFavoriteSellersByProfileId';
    return this.http.post(url, data, this.headers);
  }

  deleteFavoriteSeller(data: any) {
    const url = this.baseUrl + 'FavoriteSeller/delete';
    return this.http.post(url, data, this.headers);
  }

  searchPublication(data: any) {
    const url = this.baseUrl + 'Publication/searchPublication';
    return this.http.post(url, data, this.headers);
  }

  getHomePublications(data: any) {
    const url = this.baseUrl + 'Publication/getHomePublications';
    return this.http.get(url, data);
  }

  getAllPublications(index) {
    const url = this.baseUrl + 'Publication/getActivePublications?page=' + index;
    return this.http.post(url, null, this.headers);
  }

  getActualVersionAndroid() {
    const url = 'https://api1.topmai.app/api/' + 'Version/getActualVersionAndroid';
    return this.http.post(url, null, this.headers);
  }

  getActualVersionIos() {
    const url = 'https://api1.topmai.app/api/' + 'Version/getActualVersionIos';
    return this.http.post(url, null, this.headers);
  }

  getLastRequiredVersionAndroid() {
    const url = 'https://api1.topmai.app/api/' + 'Version/getLastRequiredVersionAndroid';
    return this.http.post(url, null, this.headers);
  }

  getLastRequiredVersionIos() {
    const url = 'https://api1.topmai.app/api/' + 'Version/getLastRequiredVersionIos';
    return this.http.post(url, null, this.headers);
  }

  deleteProfile(data) {
    const url = this.baseUrl + 'profile/delete';
    return this.http.post(url, data, this.headers);
  }

  deleteUser(data) {
    const url = this.baseUrl + 'user/delete';
    return this.http.post(url, data, this.headers);
  }

  cancelMovement(data) {
    const url = this.baseUrl + 'movement/cancelMovement';
    return this.http.post(url, data, this.headers);
  }

  getChatId(data) {
    const url = this.baseUrl + 'Chat/getChatId';
    return this.http.post(url, data, this.headers);
  }

  createIdentityValidation(data) {
    const url = this.baseUrl + 'IdentityValidation/create';
    return this.http.post(url, data, this.headers);
  }

  addImageToIdentityValidation(data) {
    const url = this.baseUrl + 'IdentityValidation/addImageToIdentityValidation';
    return this.http.post(url, data, this.headers);
  }

  removeImagesIdentityValidation(data) {
    const url = this.baseUrl + 'IdentityValidation/removeImagesIdentityValidation';
    return this.http.post(url, data, this.headers);
  }

  hasPendingIdentityValidation(data) {
    const url = this.baseUrl + 'IdentityValidation/hasPendingIdentityValidation';
    return this.http.post(url, data, this.headers);
  }
}
