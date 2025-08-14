import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ApiConectionService } from './api-conection.service';

@Injectable({
  providedIn: 'root',
})
export class WalletService {
  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService
  ) {}

  getBalance(data) {
    const url =
      this.apiConectionService.Api_url + `Wallet/getBalance?idWallet=${data}`;
    return this.http.get(url);
  }

  getPaymentsByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'Payment/getPaymentsByUserId';
    return this.http.post(url, data);
  }

  getMovementType(data) {
    const url = this.apiConectionService.Api_url + 'movementType/getAll';
    return this.http.post(url, data);
  }

  setMovement(data) {
    const url =
      this.apiConectionService.Api_url + 'RechargueWallet/GetPaymentReference';
    return this.http.post(url, data);
  }
  withdraw(data) {
    const url =
      this.apiConectionService.Api_url + 'WithdrawWallet/withdraw';
    return this.http.post(url, data);
  }

  getRecharges(data) {
    const url =
      this.apiConectionService.Api_url +
      'RechargueWallet/GetAllRechargueByWallet?idWallet=' +
      data;
    return this.http.get(url);
  }
  createOrder(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/conekta';
    return this.http.post(url,data);
   
  }

  transfer(data: any) {
    console.log(data);
    const url = this.apiConectionService.Api_url + 'Transaction/NewTransaction';
    return this.http.post(url, data);
  }

  GetAmountOfPendingMovementInputs(data) {
    const url =
      this.apiConectionService.Api_url +
      'Movement/GetAmountOfPendingMovementInputs';
    return this.http.post(url, data);
  }

  getPendingInputByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'Movement/getPendingInputByUserId';
    return this.http.post(url, data);
  }

  getPendingAmountByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'Wallet/getPendingAmountByUserId';
    return this.http.post(url, data);
  }

  getAllMovementsByUserId(data) {
    const url =
      this.apiConectionService.Api_url + 'Movement/getAllMovementsByUserId';
    return this.http.post(url, data);
  }

  getActualBankAccount() {
    const url =
      this.apiConectionService.Api_url + 'BankAccount/GetActualBankAccount';
    return this.http.get(url);
  }

  hasPin(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/hasPin';
    return this.http.post(url, data);
  }
  saveNewPin(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/saveNewPin';
    return this.http.post(url, data);
  }

  createPin(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/createWalletPin';
    return this.http.post(url, data);
  }

  validatePin(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/validatePin';
    return this.http.post(url, data);
  }

  createBankAccount(data) {
    const url = this.apiConectionService.Api_url + 'BankAccount/create';
    return this.http.post(url, data);
  }

  getBankAccount(data) {
    const url = this.apiConectionService.Api_url + 'BankAccount/getByUser';
    return this.http.post(url, data);
  }

  getBank() {
    const url = this.apiConectionService.Api_url + 'Bank/getAll';
    return this.http.post(url, null);
  }

  getQuestions() {
    const url = this.apiConectionService.Api_url + 'Question/getAll';
    return this.http.post(url, null);
  }

  createQuestions(data) {
    const url = this.apiConectionService.Api_url + 'QuestionAnswer/create';
    return this.http.post(url, data);
  }
  getQuestionAnswersByUser(data) {
    const url = this.apiConectionService.Api_url + 'QuestionAnswer/getByUser';
    return this.http.post(url, data);
  }
  acreditPayments() {
    const url = this.apiConectionService.Api_url + 'Wallet/acreditPayments';
    return this.http.post(url, null);
  }

  getPayment(data: { id: string }) {
    const url = this.apiConectionService.Api_url + 'Payment/get';
    return this.http.post(url, data);
  }

  getMovement(data: { id: string }) {
    const url = this.apiConectionService.Api_url + 'Movement/get';
    return this.http.post(url, data);
  }

  cardCreate(data) {
    const url = this.apiConectionService.Api_url + 'Card/create';
    return this.http.post(url, data);
  }

  getCard(data) {
    const url = this.apiConectionService.Api_url + 'Card/getCardsByProfile';
    return this.http.post(url, data);
  }

  payWithCard(data) {
    const url = this.apiConectionService.Api_url + 'Wallet/payWithCard';
    return this.http.post(url, data);
  }

  payToStore(data) {
    const url = this.apiConectionService.Api_url + 'wallet/payInStore';
    return this.http.post(url, data);
  }

  storePayRequest(data) {
    const url =
      this.apiConectionService.Api_url +
      'StorePayRequest/getStorePayRequestsByProfile';
    return this.http.post(url, data);
  }

  confirmPaymentReference(data) {
    const url =
      this.apiConectionService.Api_url +
      'RechargueWallet/ConfirmPaymentReference';
    return this.http.post(url, data);
  }

  getAllTransactionsByWallet(id) {
    const url =
      this.apiConectionService.Api_url +
      'Transaction/GetAllTransactionsByWallet?idWallet=' +
      id;
    return this.http.get(url);
  }

  deleteTransaction(id) {
    const url =
      this.apiConectionService.Api_url +
      'RechargueWallet/CancelRechargueWalletByUser?idRechargue=' +
      id;
    return this.http.get(url);
  }

  getTransactionById(id) {
    const url =
      this.apiConectionService.Api_url +
      'Transaction/GetByIdTransactionsByWallet?idTransaction=' +
      id;
    return this.http.get(url);
  }
  updateMessageClicked(data) {
    console.log("data");

    console.log(data);
    console.log("data");

    const url =
      this.apiConectionService.Api_url +
      'Message/updateClicked'
      return this.http.post(url, data);
    }

}
