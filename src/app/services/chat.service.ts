import { Injectable } from '@angular/core';
import { Observable, lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ApiConectionService } from './api-conection.service';
import { Geolocation, PermissionStatus } from '@capacitor/geolocation';
import { io } from 'socket.io-client';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

export class ChatMessage {
  Id1: string;
  ChatId: string;
  FromId: string;
  UserAvatar: string;
  ToId: string;
  CreatedAt: number | string;
  Content: any;
  Status: number;
  Statusend: number;
  MessageTypeId: string;
  MessageName?: string;
  Message?: string;
  SellRequest?: any;
  MessageType?: any;
}

export class UserInfo {
  uid: string;
  avatar?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  userToken: any;
  public lastIncomingCall: any = null;
  public lastOffer: any = null;

  public socket = io('https://topmaibackend2024-production.up.railway.app');
  public isAudioOnly=false;
  constructor(
    private http: HttpClient,
    private apiConectionService: ApiConectionService,
    private router: Router,
    private alertController: AlertController
  ) {
    const myId = localStorage.getItem('uid');

    this.socket.on('connect', () => {
      this.socket.emit('joinRoom', 'videocall-room', myId);
    });

    this.socket.on('incoming-call', async (data) => {
    if (window.location.href.includes('/videocall')) return;

    const alert = await this.alertController.create({
      header: 'Llamada entrante',
      message: `📞 Te está llamando ${data.fromName}. ¿Aceptar?`,
      buttons: [
        {
          text: 'Rechazar',
          role: 'cancel',
          handler: () => {
            this.socket.emit('reject-call', { to: data.from });
          }
        },
        {
          text: 'Aceptar',
          handler: () => {
            console.log('data');
            console.log(data);
            this.lastIncomingCall = data;
            const chatId = data.chatId;
            const fromUserId = data.from;
            const toUserId = localStorage.getItem('uid');

            this.router.navigate([
              '/chat/one-chat',
              chatId,
              toUserId,
              'videocall'
            ], {
              queryParams: {
                chatId,
                fromUserId,
                toUserId,
                isAudioOnly: data.isAudioOnly
              }
            });
          }
        }
      ]
    });

    await alert.present();
  });
  }
  clearOffer() {
    this.lastOffer = null;
  }
  mockNewMsg(msg) {
    console.log(msg);
    const mockMsg: ChatMessage = {
      Id1: Date.now().toString(),
      ChatId: msg.ChatId,
      FromId: msg.FromId,
      UserAvatar: msg.UserAvatar,
      ToId: msg.ToId,
      CreatedAt: Date.now(),
      Content: msg.Content,
      Status: 1,
      Statusend: 1,
      MessageTypeId: msg.MessageTypeId,
      MessageName: msg.MessageName,
      SellRequest: {
        publication: null,
        total: 0,
        amount: 0,
        userId: null,
        status: null,
      },
    };
  }

  getUserInfo(usuario): Promise<UserInfo> {
    const userInfo: UserInfo = {
      uid: usuario.uid,
      avatar: usuario.avatar,
    };
    return new Promise((resolve) => resolve(userInfo));
  }

  sendMsg(msg: ChatMessage) {
    console.log(msg);
    return new Promise((resolve) =>
      setTimeout(() => resolve(msg), Math.random() * 1000)
    ).then(() => this.mockNewMsg(msg));
  }

  verifyChat(data: any) {
    const url = this.apiConectionService.Api_url + 'Chat/verifyChat';
    return this.http.post(url, data);
  }

  createChat(data: any) {
    const url = this.apiConectionService.Api_url + 'Chat/create';
    return this.http.post(url, data);
  }

  updateAutoDeleteSettings(data: any) {
    const url = this.apiConectionService.Api_url + 'Chat/setAutoDelete';
    return this.http.post(url, data);
  }
  getAutoDeleteSettings(data: any) {
    const url = this.apiConectionService.Api_url + 'Chat/getAutoDelete';
    return this.http.post(url, data);
  }
  getUserChats(data: any) {
    const url =
      this.apiConectionService.Api_url +
      `Chat/getUserChat?idRequest=${data.id}&page=1`;
    return this.http.get(url);
  }

  getAllType(data: any) {
    const url = this.apiConectionService.Api_url + 'MessageType/getAll';
    return this.http.post(url, data);
  }

  getAllMessages(data: any) {
    const url =
      this.apiConectionService.Api_url +
      `Message/GetAllMessageByChat?chatId=${data.chatId}&page=${data.page}`;
    return this.http.get(url);
  }

  createMessage(data: any) {
    const url = this.apiConectionService.Api_url + 'Message/create';
    console.log(data);
    return this.http.post(url, data);
  }
  deleteMessageForMe(data: any) {
    const url = this.apiConectionService.Api_url + 'Message/deleteMessageForMe';
    return this.http.post(url, data);
  }
  deleteMessageForAll(data: any) {
    const url = this.apiConectionService.Api_url + 'Message/deleteMessageForAll';
    return this.http.post(url, data);
  }
  sendNotificationCall(data: any) {
    const url = this.apiConectionService.Api_url + 'Message/notifyCall';
    return this.http.post(url, data);
  }
  hasMoreMessages(data: any): Promise<boolean> {
    const url = this.apiConectionService.Api_url + 'Chat/hasMoreMessages';
    return lastValueFrom(this.http.post<boolean>(url, data));
  }

  sendMsgServer(msg, data) {
    return Observable.create((observer) => {
      this.createMessage(data).subscribe(
        (res: any) => {
          console.log(res);
          observer.next(res);
          observer.complete();
        },
        (err: any) => {
          observer.error(err);
          observer.complete();
        }
      );
    });
  }

  async checkGPSPermission(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      Geolocation.checkPermissions()
        .then((permissionStatus: PermissionStatus) => {
          resolve(permissionStatus.location === 'granted');
        })
        .catch((error) =>
          console.error('Error while checking permissions', error)
        );
    });
  }

  async requestGPSPermission(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      Geolocation.requestPermissions()
        .then((permissionStatus: PermissionStatus) => {
          resolve(permissionStatus.location === 'granted');
        })
        .catch((error) =>
          console.error('Error while requesting permissions', error)
        );
    });
  }

  editChat(data: any) {
    const url = this.apiConectionService.Api_url + 'ChatConfiguration/edit';
    return this.http.post(url, data);
  }

  getConfigChat(data: any) {
    const url = this.apiConectionService.Api_url + 'ChatConfiguration/get';
    return this.http.post(url, data);
  }

  clearChat(data: any) {
    const url =
      this.apiConectionService.Api_url + 'ChatConfiguration/clearChat';
    return this.http.post(url, data);
  }

  /*** SELL ***/

  createSell(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/create';
    return this.http.post(url, data);
  }

  editSell(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/edit';
    return this.http.post(url, data);
  }

  statusSell() {
    const url = this.apiConectionService.Api_url + 'Status/getall';
    return this.http.post(url, null);
  }

  changeSellStatus(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/changeSellStatus';
    return this.http.post(url, data);
  }

  createRefund(data: any) {
    const url = this.apiConectionService.Api_url + 'Devolution/create';
    return this.http.post(url, data);
  }

  changeRefundStatus(data: any) {
    const url =
      this.apiConectionService.Api_url + 'Devolution/changeDevolutionStatus';
    return this.http.post(url, data);
  }

  acceptDevolution(data: any) {
    const url =
      this.apiConectionService.Api_url + 'Devolution/acceptDevolution';
    return this.http.post(url, data);
  }

  declineDevolution(data: any) {
    const url =
      this.apiConectionService.Api_url + 'Devolution/declineDevolution';
    return this.http.post(url, data);
  }

  createTracker(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/createTracker';
    return this.http.post(url, data);
  }

  getTracker(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/getTracker';
    return this.http.post(url, data);
  }
  getCouriers(data: any) {
    const url = this.apiConectionService.Api_url + 'Sell/getCouriers';
    return this.http.post(url, data);
  }

  getCalification(data: any) {
    const url =
      this.apiConectionService.Api_url + 'profileReview/isCalificated';
    return this.http.post(url, data);
  }

  blockUser(data: any) {
    const url = this.apiConectionService.Api_url + 'Contact/BlockContact';
    return this.http.post(url, data);
  }
  uploadFile(id: string, formData: FormData) {
    const url = `https://api1.topmai.app/api/Image/uploadDocument?id=${id}`;
    return this.http.post(url, formData);
  }
  uploadAudio(id: string, formData: FormData) {
    const url = `https://api1.topmai.app/api/image/uploadAudioFile?id=${id}`;
    return this.http.post(url, formData);
  }
}
