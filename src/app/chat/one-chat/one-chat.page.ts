import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef, AfterContentChecked, NgZone, OnDestroy, AfterViewInit } from '@angular/core';
import { IonContent, NavController, ActionSheetController, ModalController, AlertController, Platform, GestureDetail } from '@ionic/angular';
import { ConfigChatPage } from './config-chat/config-chat.page';
import { MapsLocationPage } from './maps-location/maps-location.page';
import { Router, ActivatedRoute } from '@angular/router';
import { UtilService } from '../../services/util.service';
import { ChatService, ChatMessage, UserInfo } from '../../services/chat.service';
import { ApiService } from '../../services/api.service';
import { GlobalEventService } from '../../services/global-event.service';
import { ImageService } from 'src/app/services/profile/image.service';
import { Image } from './../../models/image.model';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PublicationService } from '../../services/publication.service';
import scrollElmIntoView from 'scroll-into-view';
import { ProductZoomPage } from 'src/app/product-zoom/product-zoom.page';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { GifService } from 'src/app/services/gif.service';
import { ModalSelectPayPage } from '../modal-select-pay/modal-select-pay.page';
import { ModalOfferOptionPage } from '../modal-offer-option/modal-offer-option.page';
import { PopoverCalificationPage } from '../../popover-calification/popover-calification.page';
import { ModalTrackingPage } from '../modal-tracking/modal-tracking.page';
import { isSameMinute } from 'date-fns';
import { io, Socket } from 'socket.io-client';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { PopoverDeleteOptionsComponent } from '../../popover-delete-options/popover-delete-options.component';
import { PopoverController } from '@ionic/angular';
import { VoiceRecorder } from 'capacitor-voice-recorder';
import { Gesture, GestureController } from '@ionic/angular';

@Component({
  selector: 'app-one-chat',
  templateUrl: './one-chat.page.html',
  styleUrls: ['./one-chat.page.scss']
})
export class OneChatPage implements OnInit, AfterContentChecked, OnDestroy, AfterViewInit, OnDestroy {
  private socket: Socket;

  markInstance: any;
  markResults: any = [];
  currMarkIndx = -1;
  currMarkIndx2 = 1;

  id: any;
  @ViewChild(IonContent) content: IonContent;
  @ViewChild('chat_input') messageInput: ElementRef;
  msgList: Array<any> = [];
  items: Array<any> = [];
  user: UserInfo;
  toUser: UserInfo;
  @ViewChild('editorDiv') editorDiv!: ElementRef;
  editorMsg = '';
  usuario = {
    uid: localStorage.getItem('uid'),
    avatar: 'assets/avatarassetsimage.png'
  };
  profileUrl = JSON.parse(localStorage.getItem('UserProfile')).ProfileUrl;
  usuario2 = {
    name: '',
    avatar: 'assets/avatarassetsimage.png'
  };

  mostrar = false;
  mostrarr = false;
  messageType: Array<any> = [];
  toggled = false;
  loadingImg = false;
  showSearch = false;
  word = '';
  backgroundUrl: any = null;
  showBack = '#f6f6f6';
  actionSheet: any;
  msgJSON;
  gifs = [];
  publication: any;
  publicationId: any;
  contentPublication = {
    id: '',
    name: '',
    price: 0,
    shippmentPrice: 0,
    urlPrincipalImage: '',
    hasFreeShippment: false,
    description: '',
    condition: ''
  };

  band = 0;
  page = 1;
  showMoreMsg = false;
  emojiPickerVisible: boolean = false; // Visibilidad del selector de emojis
  countdown: string = '';
  interval: any;
  countdowns: { [offerId: string]: { days: string, hours: string, minutes: string, seconds: string, expired?: boolean } } = {};
  intervals: { [offerId: string]: any } = {}; // Un objeto para almacenar los intervalos de cada oferta
  customEmojis = [];
  hasAutoEnable: boolean = false;
  perfil2: any;
  modoActual: string = 'emojis';

  durationDisplay: string = '00:00';
  hideCancelText: boolean = false;
  isRecording: boolean = false;
  recordedAudioFile: File | null = null;

  private recordingStartTime: number = 0;
  private recordingTimer: any;
  private elapsedSeconds: number = 0;

  private startX: number = 0;
  public currentTranslateX: number = 0;
  private cancelThreshold: number = -120;
  @ViewChild('cancelTextLabel', { static: false }) cancelTextLabel!: ElementRef;
  @ViewChild('micButton', { read: ElementRef }) micButton!: ElementRef;
  private micGesture!: Gesture;

  showMicAnimation: boolean = false;
  flipMic: boolean = false;
  micToTrash: boolean = false;
  showTrashIcon: boolean = false;
  lastRecordedAudioUrl: string | null = null;
  isButtonActive = false;
  pressTimer: any;
  pressTimeout: any;
  constructor(
    public modalController: ModalController,
    private router: Router,
    private activateRoute: ActivatedRoute,
    private util: UtilService,
    private chatServ: ChatService,
    private api: ApiService,
    private navController: NavController,
    public event: GlobalEventService,
    private imageService: ImageService,
    private sanitize: DomSanitizer,
    private cdRef: ChangeDetectorRef,
    private actionSheetController: ActionSheetController,
    private publicationService: PublicationService,
    private zone: NgZone,
    private modalCtrl: ModalController,
    private gifService: GifService,
    private alertController: AlertController,
    private platform: Platform,
    private translate: TranslateService,
    private popoverController: PopoverController,
    private gestureCtrl: GestureController
  ) {
    this.id = this.activateRoute.snapshot.paramMap.get('id1');
    this.getAllMessagesType();
    this.event.getObservable().subscribe((data) => {
      this.getAllMessages(this.id, 0);
      this.scrollToBottom();
    });
    this.socket = io('https://topmaibackend2024-production.up.railway.app');
    for (let i = 1; i <= 168; i++) {
      if (i === 151) continue;
      this.customEmojis.push({
        "name": i.toString(),
        "shortNames": [i.toString()],
        "text": "",
        "emoticons": [],
        "keywords": [i.toString()],
        "imageUrl": `assets/chat/one-chat/emojis/${i}.png`
      });
    }
  }
  ngOnDestroy() {
    // Desconectar el socket al destruir el componente
    this.socket.disconnect();
    this.socket.removeAllListeners();

    this.stopTimer();

    // Limpiar todos los intervalos
    for (const offerId in this.intervals) {
      clearInterval(this.intervals[offerId]);
    }

    if (this.micGesture) {
      this.micGesture.destroy();
    }
  }

  startCountdown(offerId: string, time: string) {

    this.intervals[offerId] = setInterval(() => {

      const now = new Date();
      const targetDate = new Date(time);
      const difference = targetDate.getTime() - now.getTime();

      if (difference > 0) {
        this.countdowns[offerId] = this.calculateTimeLeft(difference);
      } else {
        clearInterval(this.intervals[offerId]);
        this.countdowns[offerId] = { days: '0', hours: '0', minutes: '0', seconds: '0', expired: true };

        this.notifyOfferExpiration(offerId);

      }
    }, 1000);
  }

  calculateTimeLeft(difference: number): { days: string, hours: string, minutes: string, seconds: string } {
    const days = Math.floor(difference / (1000 * 3600 * 24));
    const hours = Math.floor((difference % (1000 * 3600 * 24)) / (1000 * 3600));
    const minutes = Math.floor((difference % (1000 * 3600)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    return {
      days: days.toString(),
      hours: hours.toString(),
      minutes: minutes.toString(),
      seconds: seconds.toString()
    };
  }
  async notifyOfferExpiration(offerId: string) {
    const data = { sellRequestId: offerId };

    await this.api.cancelSellRequest(data).subscribe(async (res: any) => {
      (res);
      if (res) {

        //this.router.navigate([`/chat/one-chat/${this.id}/${this.toUser.uid}`], { replaceUrl: true });
      }
    }, error => {
    });
  }

  async ngOnInit() {
    this.checkAutoDeleteConfig();
    // Escuchar cuando el socket se conecta completamente
    this.socket.on('connect', () => {


      // Ahora que está conectado, unirse a la sala
      this.socket.emit('joinRoom', this.id);

    });

    // Si el socket ya estaba conectado cuando se ejecuta ngOnInit
    if (this.socket.connected) {

      this.socket.emit('joinRoom', this.id);
    }

    // Escuchar eventos del servidor
    this.socket.on('welcome', (message: string) => {

    });

    this.socket.on('newMessage', (message: any) => {
      this.getAllMessages(this.id, 0);

    });
    this.socket.on('updateChat', () => {

      this.getAllMessages(this.id, 0);
    });
    this.socket.on('messageDeletedForAll', (data: any) => {
      if (data.chatId === this.id) {
        this.msgList = this.msgList.filter(m => m.Id !== data.messageId);
      }
    });

    this.id = this.activateRoute.snapshot.paramMap.get('id1');

    if (this.id != 0) {
      this.getAllMessages(this.id, 0);
      this.getConfig();
    }

    this.toUser = {
      uid: this.activateRoute.snapshot.paramMap.get('id2')
    };

    this.funcionverificarperfil2();
    this.funcionverificarperfil();
    const navigation = this.router.getCurrentNavigation();
    this.publicationId = navigation?.extras.state?.publicationId;
    this.activateRoute.queryParams
      .subscribe(params => {

        if (params.data) {

          this.publicationId = params.data;
          const sellRequestId = { id: params.data };

          this.publicationService.getSellRequest(sellRequestId).subscribe((s: any) => {
            ('ok');
            const pub = s;
            this.publicationId = pub.publication.Id;
            if (this.band === 0 && this.publicationId) {
              this.sendSell(sellRequestId);
              this.band = 1;
            }
          });
        }
      });

    if (this.platform.is('ios')) {
     
    }

    this.gifService.getHomeGifs().then(data => { this.gifs = data.results; });
    VoiceRecorder.canDeviceVoiceRecord().then(result => {
      if (result.value) {
        console.log('Voice recording is supported.');
      } else {
        console.warn('Voice recording is NOT supported on this device/browser.');
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.micButton) {
      this.setupMicGesture();
    }
  }

  private setupMicGesture() {
    const micElement = this.micButton.nativeElement;

    const options = {
      gestureName: 'mic-recording-gesture',
      el: micElement,
      threshold: 0,
      disableScroll: true, 
      gesturePriority: 1000,  
      onStart: (ev: GestureDetail) => {
        this.handleGestureStart(ev).then(() => {
        }).catch(err => {
          console.error("Error en handleGestureStart", err);
        });
      },
      onMove: (ev: GestureDetail) => this.handleGestureMove(ev),
      onEnd: (ev: GestureDetail) => this.handleGestureEnd(ev)
    };
    this.micGesture = this.gestureCtrl.create(options, true);
    this.micGesture.enable(true);
  }

  ionViewWillEnter() {
    //this.id = this.activateRoute.snapshot.paramMap.get('id1');
    // this.getAllMessages(this.id, 0);
    if (this.platform.is('ios')) {
     

    }

  }

  ionViewWillLeave() {
    this.page = 1;

  }

  messageExists(content: string, list: Array<any>): boolean {
    return list.some(msg => msg.content === content);
  }

  onImageClick(): void {
    const msg = this.perfil2;
    console.log(msg);

    // Dividir FullName en Name y LastName
    let name = '';
    let lastName = '';
    if (msg.FullName) {
      const parts = msg.FullName.trim().split(' ');
      name = parts.shift() || '';
      lastName = parts.join(' ') || '';
    }

    const mappedProfile = {
      Name: name,
      LastName: lastName,
      ProfileUrl: msg.ProfileUrl,
      City: msg.City,
      StrCountry: msg.Land,
      StrGender: this.getGenderFromId(msg.GenderId),
      UrlImage: msg.UrlImage,
      ProfileId: msg.ProfileId,
      Id: msg.Id,
      ContactProfileId: msg.ProfileId
    };

    this.router.navigate(['chat/profile', { data: JSON.stringify(mappedProfile) }]);
  }

  getGenderFromId(id: number): string {
    switch (id) {
      case 1: return 'Masculino';
      case 2: return 'Femenino';
      case 3: return 'Otro';
      default: return 'Sin especificar';
    }
  }

  sendGif(url) {

    let type;
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Imagen') {
        type = this.messageType[i].id;
      }
    }

    const newMsg: ChatMessage = {
      Id1: Date.now().toString(),
      ChatId: this.id,
      FromId: localStorage.getItem('uid'),
      UserAvatar: this.usuario.avatar,
      ToId: this.toUser.uid,
      CreatedAt: new Date().toISOString(),
      Content: url,
      Status: 1,
      Statusend: 1,
      MessageTypeId: type,
      MessageName: 'Imagen'
    };

    this.pushNewMsg(newMsg);
    this.chatServ.sendMsg(newMsg).then(() => { });
    this.chatServ.sendMsgServer(url, newMsg).subscribe(
      (res: any) => {

        this.page = 1;
        this.getAllMessages(this.id, 0);

      }, (err: any) => {
        this.util.presentToast(err.error.error);
      });
    this.editorMsg = '';
    this.mostrarr = false;
    this.mostrar = false;
  }

  buscarGif(event) {
    const busqueda = event.target.value;

    if (busqueda.length > 0) {
      this.gifService.searchGIF(busqueda).then(x => this.gifs = x.results, (err) => err);
    } else {
      this.gifService.getHomeGifs().then(x => this.gifs = x.results, (err) => err);
    }
  }

  getConfig() {
    const data = {
      chatId: this.id,
      profileId: localStorage.getItem('uid'),
    };
    this.chatServ.getConfigChat(data).subscribe((res: any) => {

      if (res) {
        if (res.BackgroundUrl != null && res.BackgroundUrl !== 'none') {
          this.showBack = 'linear-gradient(0deg, rgba(0,0,0,0.01), rgba(0,0,0,0.01)), url("' + res.BackgroundUrl + '") center center / cover no-repeat';
        } else {
          this.showBack = '#f6f6f6';
        }
        this.cdRef.detectChanges();
      }
    }, error => {

    });
  }

  funcionverificarperfil() {
    const uid = localStorage.getItem('uid');
    const profile = JSON.parse(localStorage.getItem('UserProfile'));

    if (profile != null && profile !== 'undefined') {

      this.usuario.avatar = profile.UrlImage;
      this.usuario.uid = uid;
    }
  }

  async funcionverificarperfil2() {
    const uid2 = this.toUser.uid;
    await this.api.getProfile(uid2).subscribe((res: any) => {

      if (res.result) {
        console.log(res.result)
        this.perfil2 = res.result;
        this.usuario2.name = res.result.FullName;
        this.usuario2.avatar = res.result.UrlImage;

        if (res.imageId) {
          this.getImage2(res.imageId, uid2);
        }
      }
    }, error => {

    });
  }

  async getImage2(ids, uid) {
    const data = {
      id: ids
    };
    await this.api.getimage(data).subscribe((res: any) => {
      if (res.urlImage) {
        this.usuario2.avatar = res.urlImage;
      }
    }, error => {
    });
  }

  getAllMessagesType() {
    const uid = localStorage.getItem('uid');
    const data = {
      id: uid
    };
    this.chatServ.getAllType(null).subscribe((res: any) => {

      if (res.length > 0) {
        this.messageType = res;
      }
    }, error => {

    }
    );
  }

  showMore() {
    this.page = this.page + 1;
    this.getAllMessages(this.id, 1);
  }

  async getAllMessages(id, type) {
    const data = {
      chatId: id,
      page: this.page
    };
    const uid = localStorage.getItem('uid');
    await this.chatServ.getAllMessages(data).subscribe(
      (res: any) => {
        if (res.result.length > 0) {
          this.zone.run(() => {
            this.chatServ.hasMoreMessages(data).then((hasMoreMessages: boolean) => {
              this.showMoreMsg = hasMoreMessages;
            });
            this.msgList = res.result;
            this.msgList.reverse();





            this.msgList.forEach(msg => {
              msg.isEmojiOnly = this.isOnlyOneEmoji(msg.Content);

              msg.Content = this.addEmojiClassToContent(msg.Content);

              msg.CreatedAt = msg.DateHour;

              if (msg.ExpiresAt) {
                const expiresAt = new Date(msg.ExpiresAt); // La fecha de expiración
                const now = new Date();

                if (expiresAt < now) {
                  // Si el mensaje ha expirado, lo marcamos para eliminarlo visualmente
                  msg.deleted = true; // Puedes usar esto para ocultarlo en el frontend
                }
              }


              if (msg.FromId !== uid) {
                msg.UserAvatar = msg.From?.UrlImage;
              } else {
                msg.UserAvatar = this.usuario.avatar;
              }

              const messageDate = new Date(msg.DateHour);
              if (isSameMinute(messageDate, new Date())) {
                msg.Status = 1;
              } else {
                msg.Status = 2;
              }

              const typeMsg = this.messageType.find(messageType => messageType.id === msg.MessageTypeId);

              msg.MessageName = typeMsg.Name ?? 'Normal';
              if (msg.MessageName === 'Pago') {

                if (this.isJsonObject(msg.Content)) {

                  // Si msg.Content es un JSON, asignarlo directamente
                  msg.msgJSON = JSON.parse(msg.Content);
                } else {


                  // Si no es un JSON, crear un nuevo objeto json
                  const json = {
                    type: 'Transferencia',
                    amount: msg.Content,
                    from: msg.From.Name + ' ' + msg.From.LastName,
                    fromId: msg.From.Id,
                    date: msg.DateHour,
                    receiptDate: msg.DateHour,
                    id: msg.Id,
                    clicked: msg.Clicked,
                  };
                  msg.msgJSON = json;
                }
              }
              msg.statusend = 2;
              if (msg.MessageName === 'Localizacion') {
                msg.Content = this.sanitize.bypassSecurityTrustResourceUrl(msg.Content);
              }

              if (msg.MessageName === 'Venta') {
                msg.publication = {
                  publisherId: '',
                  name: '',
                  price: 0,
                  shippmentPrice: 0,
                  urlPrincipalImage: 'assets/nodisponible.png',
                  hasFreeShippment: false,
                  description: '',
                  condition: ''
                };
                this.getPublicationInfo(msg);
              }
              if (msg.MessageName === 'Oferta') {
                msg.sellRequest = {
                  publication: null,
                  total: 0,
                  amount: 0,
                  userId: null,
                  status: null,
                  calificate: true
                };

                this.getOfferInfo(msg);

              }
            });

            this.msgList = this.msgList.filter(msg => !msg.deleted); // Excluye los mensajes expirados
            console.log(this.msgList)
            this.scrollToBottom();
            this.cdRef.detectChanges();
          });
        }
      }, (error: any) => {
        if (this.page > 1) {
          this.page = this.page - 1;
        }
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast(this.translate.instant('CREDENCIALES_NO_VALIDAS'));
            setTimeout(() => {
              this.getAllMessages(this.id, 0);
            }, 10000);
          } else {
            if (error.error === 'Las credenciales no son válidas') {
              this.util.presentToast(this.translate.instant('CREDENCIALES_NO_VALIDAS'));
            }
          }
        }
      });
  }
  isOnlyOneEmoji(content: string): boolean {
    const regex = /<img[^>]*src="([^"]+)"[^>]*>/g;
    const matches = [...content.matchAll(regex)];
    const emojiMatches = matches.filter(([, src]) =>
      src.includes("assets/chat/one-chat/emojis/")
    );

    // Cambié esta línea para aceptar uno o más emojis
    if (emojiMatches.length === 0) return false;

    // Elimina todas las etiquetas <img> y espacios en blanco
    const contentWithoutImg = content.replace(regex, '').replace(/\s/g, '');

    // Si después de eliminar emojis y espacios queda algo, no es solo emojis
    return contentWithoutImg === '';
  }

  // Siempre agregar clase emoji a cada imagen emoji
  addEmojiClassToContent(content: string): string {
    const regex = /<img[^>]*src="([^"]+)"[^>]*>/g;

    return content.replace(regex, (match, src) => {
      if (src.includes("assets/chat/one-chat/emojis/")) {
        return match.replace('<img', '<img class="emoji"');
      }
      return match;
    });
  }


  async getPublicationInfo(data) {
    await this.publicationService.getPublication(data.content).subscribe(
      (res: any) => {
        data.publication = res;
      }, (err: any) => {

      }, () => {
      }
    );
  }

  async getOfferInfo(data) {




    await this.publicationService.getSellRequest({ id: data.Content }).subscribe(
      (res: any) => {





        data.sellRequest = res;
        if (data.sellRequest) {

          if (data.sellRequest.sell) {
            this.startCountdown(data.sellRequest.Id, data.sellRequest.EndDateTime);

            if (data.sellRequest.sell.status.name === 'Recibida') {
              this.getCalification(data.sellRequest);
            }
            if (!data.sellRequest.sell.Devolution) {
              data.sellRequest.sell.Devolution = null;

            }
            if (data.sellRequest.sell.Devolution.length == 0) {
              data.sellRequest.sell.Devolution = null;

            }


          } else {
            data.sellRequest.sell = null;
            this.startCountdown(data.sellRequest.Id, data.sellRequest.EndDateTime);

          }
        }
      }, (err: any) => {

      }, () => { }
    );
  }

  async getCalification(item) {
    const data = {
      fromId: localStorage.getItem('uid'),
      toId: this.toUser.uid,
      sellId: item.sellId
    };
    await this.chatServ.getCalification(data).subscribe(
      (res: any) => {
        item.calificate = res;
      }, (err: any) => {

      }, () => { }
    );
  }

  goToTransferDetail(id) {





    this.router.navigate(['/transaction-detail', id.id], {
      state: { transactionData: id }
    });
  }
  goToMovementDetail(id) {

    this.router.navigate(['/transaction-detail', id.id], {
    });
  }
  acceptOffer(item, msg) {





    const data = {
      sellRequestId: item.Id,
      userId: localStorage.getItem('uid'),
      msg: msg.sellRequest

    };

    this.util.loading2segundos(this.translate.instant('ACEPTANDO_OFERTA'));
    this.publicationService.acceptSellOffer(data).subscribe(
      (res: any) => {

        item.status.name = 'Aceptada';
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('OFERTA_ACEPTADA'));
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  declineSellOffer(item) {
    const data = {
      sellRequestId: item.Id,
      userId: localStorage.getItem('uid')
    };

    this.util.loading18segundos(this.translate.instant('DECLINANDO_OFERTA'));
    this.publicationService.declineSellOffer(data).subscribe(
      (res: any) => {

        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('OFERTA_DECLINADA'));
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  takePicture(event: any) {

    let type = 'c216cb5e-a472-4e98-a84c-447948797aa8';
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Imagen') {
        type = this.messageType[i].id;
      }
    }

    const input = event.target.files[0] as File;
    const reader = new FileReader();

    reader.onload = (reloadEvent: any) => {
      const imageMsg = reloadEvent.target.result;
      const newMsg: ChatMessage = {
        Id1: Date.now().toString(),
        ChatId: this.id,
        FromId: localStorage.getItem('uid'),
        UserAvatar: this.usuario.avatar,
        ToId: this.toUser.uid,
        CreatedAt: new Date().toISOString(),
        Content: imageMsg,
        Status: 1,
        Statusend: 1,
        MessageTypeId: type,
        MessageName: 'Imagen'
      };

      this.pushNewMsg(newMsg);
      this.chatServ.sendMsg(newMsg).then(() => { });
      this.loadingImg = true;
      this.editorMsg = '';
      this.mostrarr = false;
      this.mostrar = false;
      this.sendPhotos(input, type, newMsg);
    };

    reader.readAsDataURL(event.target.files[0]);
  }
  handleSelection(event) {
    this.editorMsg = this.editorMsg + "" + event.emoji.native;
  }
  async takeCamera() {

    let type = 'c216cb5e-a472-4e98-a84c-447948797aa8';
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Imagen') {
        type = this.messageType[i].id;
      }
    }

    const image = await Camera.getPhoto({
      quality: 80,
      allowEditing: false,
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64
    });

    const imageUrl = 'data:image/' + image.format + ';base64,' + image.base64String;

    const newMsg: ChatMessage = {
      Id1: Date.now().toString(),
      ChatId: this.id,
      FromId: localStorage.getItem('uid'),
      UserAvatar: this.usuario.avatar,
      ToId: this.toUser.uid,
      CreatedAt: new Date().toISOString(),
      Content: imageUrl,
      Status: 1,
      Statusend: 1,
      MessageTypeId: type,
      MessageName: 'Imagen'
    };

    this.pushNewMsg(newMsg);
    this.chatServ.sendMsg(newMsg).then(() => {
      this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

    });
    this.loadingImg = true;
    this.editorMsg = '';
    this.mostrarr = false;
    this.mostrar = false;

    const imageServe = this.util.readAsBase64(image);
    this.sendPhotos(imageServe, type, newMsg);
  };

  sendPhotos(file, type, newMsg) {
    this.imageService.generateUrl(file).subscribe(x => {
      const image = new Image();
      image.urlImage = x.value.urlImage;
      this.sendImage(image.urlImage, type, newMsg);
    }, error => {
      this.util.presentToast(error?.error?.error);
    });
  }
  async sendPublicationImageOnChatStart(publicationImageUrl) {
    // Obtener el tipo de mensaje para la imagen
    let type = 'c216cb5e-a472-4e98-a84c-447948797aa8';
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Imagen') {
        type = this.messageType[i].id;
      }
    }
    // Crear el nuevo mensaje con la imagen de la publicación
    const newMsg = {
      id1: Date.now().toString(),
      chatId: this.id,
      fromId: localStorage.getItem('uid'),
      userAvatar: this.usuario.avatar,
      toId: this.toUser.uid,
      CreatedAt: new Date().toISOString(),
      content: publicationImageUrl, // URL de la imagen de la publicación
      status: 1,
      statusend: 1,
      messageTypeId: type,
      messageName: 'Imagen'
    };


    // Enviar el mensaje
    try {
      // Enviar el mensaje al servidor
      await this.chatServ.sendMsgServer(publicationImageUrl, newMsg).toPromise();

      // Actualizar el estado del mensaje
      newMsg.statusend = 2;

      // Obtener los mensajes del chat y actualizar la vista
      this.page = 1;
      this.getAllMessages(this.id, 0);
    } catch (error) {

      // Manejar el error
    }
  }

  async sendImage(item, type, newMsg) {

    if (this.id != 0) {

      newMsg.chatId = this.id;
      newMsg.content = item;
      await this.chatServ.sendMsgServer(item, newMsg).subscribe(
        (res: any) => {
          this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

          newMsg.statusend = 2;
          this.page = 1;
          this.getAllMessages(this.id, 0);
        }, (err: any) => {
          newMsg.statusend = 2;
          this.page = 1;
          this.getAllMessages(this.id, 0);
        });

    } else {

      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.toUser.uid,
        chatTypeId: 3
      };
      await this.chatServ.createChat(data).subscribe(
        (res: any) => {


          if (res.value) {

            this.id = res.value;
            newMsg.chatId = res.value;
            newMsg.content = item;
            this.chatServ.sendMsgServer(item, newMsg).subscribe(
              () => {
                this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

                newMsg.statusend = 2;
                this.page = 1;
                this.getAllMessages(this.id, 0);
              }, (err: any) => {
                newMsg.statusend = 2;
                this.page = 1;
                this.getAllMessages(this.id, 0);
              });
          }
        }, (err: any) => {
        });
    }
  }

  sendLocation(lat, lng) {

    let type = '69a4bdf8-ea78-47f7-9f41-1ffe941b1eca';
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Localizacion') {
        type = this.messageType[i].id;
      }
    }

    const msg = 'https://maps.google.com/maps?q=' + lat + ',' + lng + '&t=&z=17&ie=UTF8&iwloc=&output=embed';

    if (this.id != 0) {

      const newMsg1: ChatMessage = {
        Id1: Date.now().toString(),
        ChatId: this.id,
        FromId: localStorage.getItem('uid'),
        UserAvatar: this.usuario.avatar,
        ToId: this.toUser.uid,
        CreatedAt: new Date().toISOString(),
        Content: msg,
        Status: 1,
        Statusend: 1,
        MessageTypeId: type,
        MessageName: 'Localizacion'
      };

      newMsg1.Content = this.sanitize.bypassSecurityTrustResourceUrl(msg);
      this.pushNewMsg(newMsg1);
      this.chatServ.sendMsg(newMsg1).then(() => { });

      const newMsg: ChatMessage = {
        Id1: Date.now().toString(),
        ChatId: this.id,
        FromId: localStorage.getItem('uid'),
        UserAvatar: this.usuario.avatar,
        ToId: this.toUser.uid,
        CreatedAt: new Date().toISOString(),
        Content: msg,
        Status: 1,
        Statusend: 1,
        MessageTypeId: type,
        MessageName: 'Localizacion'
      };



      this.chatServ.sendMsgServer(msg, newMsg).subscribe(
        (res: any) => {
          this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

          this.page = 1;
          this.getAllMessages(this.id, 0);
        }, (err: any) => {

        });

      this.editorMsg = '';
      this.mostrarr = false;
      this.mostrar = false;

    } else {

      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.toUser.uid,
        chatTypeId: 3
      };
      this.chatServ.createChat(data).subscribe(
        (res: any) => {


          if (res.value) {

            this.id = res.value;

            const newMsg1: ChatMessage = {
              Id1: Date.now().toString(),
              ChatId: res.value,
              FromId: localStorage.getItem('uid'),
              UserAvatar: this.usuario.avatar,
              ToId: this.toUser.uid,
              CreatedAt: new Date().toISOString(),
              Content: msg,
              Status: 1,
              Statusend: 1,
              MessageTypeId: type,
              MessageName: 'Localizacion'
            };

            newMsg1.Content = this.sanitize.bypassSecurityTrustResourceUrl(msg);
            this.pushNewMsg(newMsg1);
            this.chatServ.sendMsg(newMsg1).then(() => { });

            const newMsg: ChatMessage = {
              Id1: Date.now().toString(),
              ChatId: res.value,
              FromId: localStorage.getItem('uid'),
              UserAvatar: this.usuario.avatar,
              ToId: this.toUser.uid,
              CreatedAt: new Date().toISOString(),
              Content: msg,
              Status: 1,
              Statusend: 1,
              MessageTypeId: type,
              MessageName: 'Localizacion'
            };


            this.chatServ.sendMsgServer(msg, newMsg).subscribe(
              () => {
                this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

              }, (err: any) => {
              });
            this.editorMsg = '';
            this.mostrarr = false;
            this.mostrar = false;
          }
        }, (err: any) => {
        });
    }
  }

  async sendMessage() {
    this.editorMsg = this.editorDiv.nativeElement.innerHTML;

    if (!this.editorMsg.trim()) return;
    if (this.id != 0) {


      this.createSmsText();
    } else {

      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.toUser.uid,
        chatTypeId: 3,
        publicationId: this.publicationId
      };





      this.chatServ.createChat(data).subscribe(
        (res: any) => {


          if (res.Id) {
            this.id = res.Id;
            this.createSmsText(true);


          }
          if (res.value) {
            this.id = res.value;
            this.createSmsText(true);

          }
        }, (err: any) => {

        });
    }
  }

  createSmsText(updateUrl: boolean = false) {
    let type = 'e28430b1-6f6b-44d5-8e30-59dda959108e';
    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Normal') {
        type = this.messageType[i].id;
      }
    }

    const newMsg: ChatMessage = {
      Id1: Date.now().toString(),
      ChatId: this.id,
      FromId: localStorage.getItem('uid'),
      UserAvatar: this.usuario.avatar,
      ToId: this.toUser.uid,
      CreatedAt: new Date().toISOString(),
      Content: this.editorMsg,
      Status: 1,
      Statusend: 1,
      MessageTypeId: type,
      MessageName: 'Normal'
    };

    this.pushNewMsg(newMsg);
    this.chatServ.sendMsgServer(this.editorMsg, newMsg).subscribe(
      (res: any) => {
        this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });
        this.msgList[this.msgList.length - 1].Statusend = 2;
        if (updateUrl) {
          this.router.navigate([`/chat/one-chat/${this.id}/${this.toUser.uid}`], {
            state: { publicationId: this.publicationId }
          });
        }
      }, (err: any) => {
        this.util.presentToast(err.error.error);
      });
    this.editorMsg = '';
    this.editorDiv.nativeElement.innerHTML = '';

    this.mostrarr = false;
    this.mostrar = false;
  }

  sendSell(msg) {



    const type = this.messageType.filter(x => x.Name === 'Oferta')[0].id;

    if (this.id != 0) {

      const newMsg: ChatMessage = {
        Id1: Date.now().toString(),
        ChatId: this.id,
        FromId: localStorage.getItem('uid'),
        UserAvatar: this.usuario.avatar,
        ToId: this.toUser.uid,
        CreatedAt: new Date().toISOString(),
        Content: msg.id,
        Status: 1,
        Statusend: 1,
        MessageTypeId: type,
        MessageName: 'Oferta',
        SellRequest: {
          publication: null,
          total: 0,
          amount: 0,
          userId: null,
          status: null,
        }
      };

      this.pushNewMsg(newMsg);
      this.chatServ.sendMsg(newMsg).then(() => { });
      this.chatServ.sendMsgServer(this.editorMsg, newMsg).subscribe(
        (res: any) => {
          this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

          this.page = 1;
          this.getAllMessages(this.id, null);
          this.router.navigate([], {
            queryParams: {
              data: null,
            },
            queryParamsHandling: 'merge'
          });
        }, (err: any) => {
          this.util.presentToast(err.error.error);
        });
      this.editorMsg = '';
      this.mostrarr = false;
      this.mostrar = false;

    } else {

      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.toUser.uid,
        chatTypeId: 3,//normal
        publicationId: this.publicationId
      };

      this.chatServ.createChat(data).subscribe(
        (res: any) => {


          if (res.value) {

            this.id = res.value;

            const newMsg: ChatMessage = {
              Id1: Date.now().toString(),
              ChatId: this.id,
              FromId: localStorage.getItem('uid'),
              UserAvatar: this.usuario.avatar,
              ToId: this.toUser.uid,
              CreatedAt: new Date().toISOString(),
              Content: msg,
              Status: 1,
              Statusend: 1,
              MessageTypeId: type,
              MessageName: 'Oferta',
              SellRequest: {
                publication: null,
                total: 0,
                amount: 0,
                userId: null,
                status: null,
              }
            };

            this.pushNewMsg(newMsg);
            this.chatServ.sendMsg(newMsg).then(() => { });
            this.chatServ.sendMsgServer(this.editorMsg, newMsg).subscribe(
              () => {
                this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });

                this.page = 1;
                this.getAllMessages(this.id, null);
                this.router.navigate([], {
                  queryParams: {
                    data: null,
                  },
                  queryParamsHandling: 'merge'
                });
              }, (err: any) => {
                this.util.presentToast(err.error.error);
              });
            this.editorMsg = '';
            this.mostrarr = false;
            this.mostrar = false;

          }
        }, (err: any) => {

          this.util.presentToast(err.error.error);
        });
    }
  }

  async confirmOffer(item) {
    const modal = await this.modalCtrl.create({
      component: ModalSelectPayPage,
      componentProps: { data: item }
    });
    modal.onDidDismiss().then((data) => {

      if (data.data.dismissed) {
        item.status.name = 'Confirmada';
        this.getAllMessages(this.id, null);
      }
    });
    return await modal.present();
  }

  pushNewMsg(msg: ChatMessage) {

    const userId = this.usuario.uid;
    const toUserId = this.toUser.uid;



    if (msg.FromId === userId && msg.ToId === toUserId) {
      this.msgList.push(msg);
    } else if (msg.ToId === userId && msg.FromId === toUserId) {
      this.msgList.push(msg);
    }



    this.scrollToBottom();
  }


  getMsgIndexById(id: string) {
    return this.msgList.findIndex(e => e.id1 === id);
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.content.scrollToBottom) {
        this.content.scrollToBottom();
      }
    }, 500);
  }

  onFocus() {
    this.mostrar = false;
    this.scrollToBottom();
  }

  ngAfterContentChecked(): void {
    this.cdRef.detectChanges();
  }

  gotoPublication(msg) {
    this.router.navigate([`/publication-detail/${msg.content}`]);
  }

  async zoomImage(imageUrl: string) {
    if (!imageUrl.includes('.gif')) {

      const modal = await this.modalCtrl.create({
        component: ProductZoomPage,
        cssClass: 'product-zoom-modal',
        componentProps: {
          imgurl: imageUrl
        },
        presentingElement: await this.modalCtrl.getTop()
      });
      await modal.present();
      await modal.onWillDismiss().then((result) => {
      }).catch((err) => {
      });
    }
  }

  searchString(ev) {
    const responseArr = document.getElementById('target-elements');
    this.markResults = responseArr.getElementsByClassName('highlight');
    this.currMarkIndx = -1;
    this.currMarkIndx2 = this.markResults.length;
  }


  showCurrentMark(direction) {
    if (this.markResults.length) {
      if (direction === 'next') {
        if (this.currMarkIndx === -1) {
          this.currMarkIndx = 0;
          this.currMarkIndx2 = this.markResults.length;
        }
        else {
          this.currMarkIndx == this.markResults.length - 1 ? this.currMarkIndx = 0 : this.currMarkIndx++;
          this.currMarkIndx2 = this.currMarkIndx + 1;
        }
      }
      else if (direction === 'prev') {
        if (this.currMarkIndx === -1) {
          this.currMarkIndx = this.markResults.length - 1;
          this.currMarkIndx2 = this.currMarkIndx + 1;
        }
        else {
          this.currMarkIndx === 0 ? this.currMarkIndx = this.markResults.length - 1 : this.currMarkIndx--;
          this.currMarkIndx2 = this.currMarkIndx + 1;
        }
      }

      this.scrollToSearched();
    }
  }

  scrollToSearched() {
    if (this.markResults.length) {
      let position;
      const currentMark = this.markResults[this.currMarkIndx];

      for (let i = 0; i < this.markResults.length; ++i) {
        this.markResults[i].classList.remove('current');
      }

      if (currentMark) {
        currentMark.className += ' current';
        scrollElmIntoView(currentMark, { time: 250 });
      }
    }
  }

  async presentLocation() {
    const modal = await this.modalController.create({
      component: MapsLocationPage,
    });
    modal.onDidDismiss().then((data) => {
      this.mostrar = false;
      this.mostrarr = false;
      this.sendLocation(data.data.lat, data.data.lng);
    });
    return await modal.present();
  }

  goBack() {
    this.navController.navigateBack([`chat/chat-list`]);
    //this.navController.back();
    //this.location.back();
  }

  goToPage(url) {
    this.router.navigate([url]);
  }

  async setConfig() {
    const modal = await this.modalController.create({
      component: ConfigChatPage,
      componentProps: { user: this.usuario2, chatId: this.id, id2: this.toUser.uid }
    });
    modal.onDidDismiss().then((data) => {
      this.mostrar = false;
      this.mostrarr = false;
      if (data.data === 1) {
        this.showSearch = true;
        this.page = 0;
        if (this.id != 0) {
          this.getAllMessages(this.id, 0);
          this.scrollToBottom();
        }

      } else if (data.data === 2) {
        if (this.id != 0) {
          this.getConfig();
        }
      }
      else if (data.data === 3) {
        if (this.id != 0) {
          this.msgList = [];
          this.page = 1;
          this.getAllMessages(this.id, 0);
        }
      }
    });
    return await modal.present();
  }


  async presentActionSheet() {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: 'Cámara',
          icon: 'camera-outline',
          handler: () => {

            this.takeCamera();
          }
        },
        {
          text: 'Foto',
          icon: 'images-outline',
          handler: () => {

            document.getElementById('input').click();
          },
        },
        {
          text: 'Locación',
          icon: 'location-outline',
          handler: () => {

            this.presentLocation();
          },
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel',
          handler: () => {

          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();

  }

  takePhoto() {
    document.getElementById('input').click();
  }

  transfer() {
    this.mostrarr = !this.mostrarr;
    this.router.navigate(['transfer-detail', this.toUser.uid]);
  }

  async presentAlertSell() {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverS',
      mode: 'ios',
      message: '<ion-icon name="checkmark-done-circle-outline"></ion-icon>' + 'Enviar oferta al vendedor',
      inputs: [
        { type: 'number', name: 'cantidad', placeholder: 'Cantidad', value: 1, handler: (e) => { } },
        { type: 'number', name: 'total', label: '$', placeholder: 'Total', value: this.publication.price + this.publication.shippmentPrice }
      ],
      buttons: [
        {

          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: (blah) => {

          }
        }, {

          text: 'Enviar oferta',
          handler: (data) => {

          }
        }
      ]
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  goDetail(item) {





    const userId = this.usuario.uid;
    const toUserId = this.toUser.uid;
    let option = 'compras';

    if (item.UserId === userId) {
      option = 'compras';
    } else if (item.UserId === toUserId) {
      option = 'ventas';
    }

    this.router.navigate([`sell-detail/${item.SellId}/${option}`]);
  }

  async sendOrder(item) {
    const modal = await this.modalCtrl.create({
      component: ModalOfferOptionPage,
      cssClass: 'my-model-class-pin1',
      componentProps: { data: item }
    });
    modal.onDidDismiss().then((data) => {

      if (data.data.dismissed) {
        this.getStatus(item, 'Enviada', 'Sell');
        //item.sell = [];
      }
    });
    return await modal.present();
  }

  async sendOrderPerson(item) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverG',
      mode: 'ios',
      header: this.translate.instant('PEDIDO_ENTREGADO_HEADER'),
      message: this.translate.instant('PEDIDO_ENTREGADO_MESSAGE'),
      buttons: ['No',
        {
          text: this.translate.instant('CANCELAR_DEVOLUCION_TEXT'), handler: () => {
            //item.sell.devolution.status.name = "En disputa";
            this.getStatus(item, 'Enviada', 'Sell');
          }
        }]
    });

    await alert.present();
  }

  async receivedOrder(item) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverG',
      mode: 'ios',
      header: this.translate.instant('RECIBISTE_PEDIDO_HEADER'),
      message: this.translate.instant('RECIBISTE_PEDIDO_MESSAGE'),
      buttons: ['No',
        {
          text: this.translate.instant('CANCELAR_DEVOLUCION_TEXT'), handler: () => {
            this.getStatus(item, 'Recibida', 'Sell');
          }
        }]
    });

    await alert.present();
  }

  async devOrder(item) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverG',
      mode: 'ios',
      header: this.translate.instant('SOLICITAR_DEVOLUCION_HEADER'),
      message: this.translate.instant('SOLICITAR_DEVOLUCION_MESSAGE'),
      buttons: ['No',
        {
          text: this.translate.instant('CANCELAR_DEVOLUCION_TEXT'), handler: () => {
            this.createReturn(item);
          }
        }]
    });

    await alert.present();
  }

  createReturn(item) {

    const data = {
      createdById: localStorage.getItem('uid'),
      sellId: item.SellId
    };
    this.util.loading18segundos(this.translate.instant('ENVIANDO_SOLICITUD_DEVOLUCION'));
    this.chatServ.createRefund(data).subscribe(
      (res: any) => {

        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('SOLICITUD_DEVOLUCION_ENVIADA'));
        this.getAllMessages(this.id, 0);
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  getStatus(item, name, ambit) {

    this.util.loading18segundos(this.translate.instant('ACTUALIZANDO_INFORMACION'));
    this.chatServ.statusSell().subscribe(
      (res: any) => {


        const status = res.filter(x => x.Name === name && x.Ambit === ambit)[0].id;

        this.changeStatus(item.SellId, status, item, name);
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  changeStatus(sellId, id, item, name) {
    const data = {
      id: sellId,
      statusId: Number(id)
    };

    this.chatServ.changeSellStatus(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.getAllMessages(this.id, 0);
        if (name === 'Recibida') {
          this.calificationUser(item);
        }
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  async calificationUser(item) {
    const modal = await this.modalCtrl.create({
      component: PopoverCalificationPage,
      componentProps: { data: this.usuario2.name, id: this.toUser.uid, sell: item.SellId }
    });
    modal.onDidDismiss().then((data) => {

      if (data.data.dismissed) {
        item.sell.status.Name = 'Recibida';
        item.calificate = true;
        this.getAllMessages(this.id, 0);
      }
    });
    return await modal.present();
  }

  acceptDevolution(item) {

    const data = {
      id: item.sell.Devolution[0].Id,
      userId: localStorage.getItem('uid')
    };

    this.util.loading18segundos(this.translate.instant('ACEPTANDO_SOLICITUD_DEVOLUCION'));
    this.chatServ.acceptDevolution(data).subscribe(
      (res: any) => {

        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('SOLICITUD_DEVOLUCION_ACEPTADA_'));
        //item.sell.devolution.status.name = "En disputa";
        this.getAllMessages(this.id, 0);
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  declineDevolution(item) {

    const data = {
      id: item.sell.Devolution[0].Id,
      userId: localStorage.getItem('uid')
    };

    this.util.loading18segundos(this.translate.instant('RECHAZANDO_SOLICITUD_DEVOLUCION'));
    this.chatServ.declineDevolution(data).subscribe(
      (res: any) => {

        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('SOLICITUD_DEVOLUCION_RECHAZADA'));
        //item.sell.devolution.status.name = "En disputa";
        this.getAllMessages(this.id, 0);
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  async getTracking(item) {
    const modal = await this.modalCtrl.create({
      component: ModalTrackingPage,
      cssClass: 'small-modal', // Clase específica para este modal
      componentProps: { data: item.sell }
    });
    modal.onDidDismiss().then((data) => {


    });
    return await modal.present();
  }

  async cancelDev(item) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverG',
      mode: 'ios',
      header: this.translate.instant('CANCELAR_DEVOLUCION_HEADER'),
      message: this.translate.instant('CANCELAR_DEVOLUCION_MESSAGE'),
      buttons: ['No',
        {
          text: this.translate.instant('CANCELAR_DEVOLUCION_TEXT'), handler: () => {
            this.cancelDevolution(item);
          }
        }]
    });

    await alert.present();
  }

  cancelDevolution(item) {

    const data = {
      id: item.sell.Devolution.Id,
      userId: localStorage.getItem('uid')
    };

    this.util.loading18segundos(this.translate.instant('CANCELANDO_SOLICITUD_DEVOLUCION'));
    this.chatServ.declineDevolution(data).subscribe(
      (res: any) => {

        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('SOLICITUD_DEVOLUCION_CANCELADA'));
        //item.sell.devolution.status.name = "En disputa";
        this.getAllMessages(this.id, 0);
      }, (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      });
  }

  onFileSelected(event: any) {
    let type = 'c216cb5e-a472-4e98-a84c-447948797aa8'; // ID por defecto, cámbialo si es necesario
    const id = localStorage.getItem('uid')

    for (let i = 0; i < this.messageType.length; ++i) {
      if (this.messageType[i].Name == 'Archivo') {
        type = this.messageType[i].id;
      }
    }

    const fileUpload = event.target.files[0];

    if (fileUpload) {
      const formData = new FormData();
      formData.append('file', fileUpload);

      // Aquí envías el archivo al servidor
      this.chatServ.uploadFile(id, formData).subscribe((response: any) => {
        console.log(response.value.urlImage);

        const newMsg: ChatMessage = {
          Id1: Date.now().toString(),
          ChatId: this.id,
          FromId: id,
          UserAvatar: this.usuario.avatar,
          ToId: this.toUser.uid,
          CreatedAt: new Date().toISOString(),
          Content: response.value.urlImage, // Type assertion
          Status: 1,
          Statusend: 1,
          MessageTypeId: type,
          MessageName: 'PDF' // Nombre del mensaje que refleje que es un PDF
        };

        this.pushNewMsg(newMsg);
        this.chatServ.sendMsg(newMsg).then(() => {

        });
        this.chatServ.sendMsgServer(this.editorMsg, newMsg).subscribe(
          (res: any) => {
            this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });
            this.msgList[this.msgList.length - 1].Statusend = 2;

          }, (err: any) => {
            this.util.presentToast(err.error.error);
          });
      }, error => {
        console.log(error)
        this.util.presentToast(error.error.error);


      });

    }
  }
  isJsonObject(str: string): boolean {
    try {
      const parsed = JSON.parse(str);
      return typeof parsed === 'object' && parsed !== null; // Debe ser un objeto y no null
    } catch (e) {
      return false; // No es un JSON válido
    }
  }
  addEmoji(event: any): void {
    const emoji = event.emoji;
    const imgTag = emoji.imageUrl
      ? `<img src="${emoji.imageUrl}" alt="${emoji.name}" style="width: 20px; height: 20px;">`
      : emoji.native;

    this.insertHtmlAtCursor(imgTag);
  }


  onEditorInput(event: Event): void {
    this.editorMsg = (event.target as HTMLDivElement).innerHTML;
  }

  insertHtmlAtCursor(html: string) {
    const el = this.editorDiv.nativeElement;
    el.focus();

    let selection = window.getSelection();
    let range;

    // Verificar si la selección está dentro del editable
    const isSelectionInEditable = () => {
      if (!selection || selection.rangeCount === 0) return false;
      const selRange = selection.getRangeAt(0);
      return el.contains(selRange.startContainer);
    };

    if (isSelectionInEditable()) {
      range = selection.getRangeAt(0);
    } else {
      // No hay selección válida dentro, crear rango al final
      range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false); // al final
      selection.removeAllRanges();
      selection.addRange(range);
    }

    selection.removeAllRanges();

    const temp = document.createElement("div");
    temp.innerHTML = html;
    const frag = document.createDocumentFragment();
    let node;
    let lastNode;
    while ((node = temp.firstChild)) {
      lastNode = frag.appendChild(node);
    }

    range.deleteContents();
    range.insertNode(frag);

    if (lastNode) {
      range = range.cloneRange();
      range.setStartAfter(lastNode);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    // Scroll para asegurar visibilidad
    el.scrollTop = el.scrollHeight;

    this.onEditorInput({ target: el } as Event);
  }


  async checkAutoDeleteConfig() {
    try {
      const data = { chatId: this.id };
      const res: any = await firstValueFrom(this.chatServ.getAutoDeleteSettings(data));


      if (res && res.autoDeleteEnabled) {
        this.hasAutoEnable = true;
      }
    } catch (error) {

    }
  }
  async presentDeleteOptions(event: Event, message: any) {
    console.log(message)
    const popover = await this.popoverController.create({
      component: PopoverDeleteOptionsComponent,
      event: event, // Esto posiciona el popover donde hiciste clic
      translucent: true,
      componentProps: {
        message: message
      },
      backdropDismiss: true
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (!data) return;

    if (data.action === 'deleteForMe') {
      const payload = { id: message.Id };
      this.chatServ.deleteMessageForMe(payload).subscribe((res: any) => {
        if (res) {
          this.msgList = this.msgList.filter(m => m.Id !== message.Id);

        }
      });
    }

    if (data.action === 'deleteForAll') {
      const payload = { id: message.Id };
      this.chatServ.deleteMessageForAll(payload).subscribe((res: any) => {
        console.log(res);
        if (res) {
          this.msgList = this.msgList.filter(m => m.Id !== message.Id);
          this.socket.emit('messageDeletedForAll', {
            chatId: this.id,
            messageId: message.Id
          });
        }
      });
    }
  }
  async videocam() {
    const chatId = this.id;               // ID del chat actual
    const fromUserId = this.usuario.uid;   // Tu ID
    const toUserId = this.perfil2.Id;      // ID del otro usuario
    const fullName = this.perfil2.FullName
    console.log(this.perfil2);
    this.router.navigate(['videocall'], {
      relativeTo: this.activateRoute,
      queryParams: {
        chatId,
        fromUserId,
        toUserId,
        fullName
      }
    });
  }
  async audio() {
    const chatId = this.id;               // ID del chat actual
    const fromUserId = this.usuario.uid;   // Tu ID
    const toUserId = this.perfil2.Id;      // ID del otro usuario
    const fullName = this.perfil2.FullName
    console.log(this.perfil2);
    this.router.navigate(['videocall'], {
      relativeTo: this.activateRoute,
      queryParams: {
        chatId,
        fromUserId,
        toUserId,
        fullName,
        isAudioOnly: true,
      }
    });
  }

  async startRecording() {
    console.log('Micrófono presionado: Iniciando grabación.');
    this.clearAudio();

    try {
      await VoiceRecorder.requestAudioRecordingPermission();
      const { value } = await VoiceRecorder.startRecording();
      if (value) {
        this.isRecording = true;
        this.startTimer();
        console.log('Grabación iniciada');
      } else {
        console.error('No se pudo iniciar la grabación.');
      }
    } catch (e) {
      console.error('Error al iniciar grabación:', e);
    }
  }

  async stopRecording(cancelledBySlide: boolean = false) {
    try {
      const result = await VoiceRecorder.stopRecording();
      this.stopTimer();
      this.resetTimer();

      console.log(cancelledBySlide)

      if (result.value && result.value.recordDataBase64 && !cancelledBySlide) {
        const audioBase64 = result.value.recordDataBase64;
        console.log('Grabación detenida. Audio Base64 length:', audioBase64.length);

        const audioBlob = this.b64toBlob(audioBase64, 'audio/aac');
        const fileName = `recording_${new Date().getTime()}.aac`;
        const recordedAudioFile = new File([audioBlob], fileName, { type: 'audio/aac' });
        const id = localStorage.getItem('uid');

        console.log('Audio convertido a File:', recordedAudioFile);

        this.lastRecordedAudioUrl = URL.createObjectURL(audioBlob);
        console.log('URL de reproducción creada:', this.lastRecordedAudioUrl);

        if (recordedAudioFile) {
          const formData = new FormData();
          formData.append('file', recordedAudioFile);

          let type;
          for (let i = 0; i < this.messageType.length; ++i) {
            if (this.messageType[i].Name == 'Audio') {
              type = this.messageType[i].id;
            }
          }

          /*const updatedUrl =  'https://api1.topmai.app';
          const newMsg: ChatMessage = {
            Id1: Date.now().toString(),
            ChatId: this.id,
            FromId: id,
            UserAvatar: this.usuario.avatar,
            ToId: this.toUser.uid,
            CreatedAt: new Date().toISOString(),
            Content: updatedUrl, // Type assertion
            Status: 1,
            Statusend: 1,
            MessageTypeId: type,
            MessageName: 'Audio' 
          };

          this.pushNewMsg(newMsg);
          this.chatServ.sendMsg(newMsg).then(() => {});*/

          this.chatServ.uploadAudio(id, formData).subscribe((response: any) => {
            console.log(response.value.urlImage)

            const newMsg: ChatMessage = {
              Id1: Date.now().toString(),
              ChatId: this.id,
              FromId: id,
              UserAvatar: this.usuario.avatar,
              ToId: this.toUser.uid,
              CreatedAt: new Date().toISOString(),
              Content: response.value.urlImage, // Type assertion
              Status: 1,
              Statusend: 1,
              MessageTypeId: type,
              MessageName: 'Audio'
            };

            this.pushNewMsg(newMsg);
            this.chatServ.sendMsg(newMsg).then(() => {

            });
            this.chatServ.sendMsgServer(this.editorMsg, newMsg).subscribe(
              (res: any) => {
                this.socket.emit('chatMessage', { chatId: this.id, message: newMsg });
                this.msgList[this.msgList.length - 1].Statusend = 2;

              }, (err: any) => {
                this.util.presentToast(err.error.error);
              });
          }, error => {
            console.log(error)
            this.util.presentToast(error.error.error);
          });
        }
      } else if (cancelledBySlide) {
        console.log('Grabación cancelada por deslizamiento.');
        this.clearAudio();
      } else {
        console.warn('Grabación detenida, pero no se recibió el audio o el resultado es inesperado.');
      }

      this.isRecording = false;
      this.hideCancelText = true;
      this.currentTranslateX = 0;
      this.resetMicAnimation();
    } catch (e) {
      console.error('Error al detener grabación:', e);
    }
  }

  clearAudio() {
    if (this.lastRecordedAudioUrl) {
      URL.revokeObjectURL(this.lastRecordedAudioUrl);
      this.lastRecordedAudioUrl = null;
      this.recordedAudioFile = null;
      console.log('Audio de reproducción y archivo limpio.');
    }
  }

  private b64toBlob(b64Data: string, contentType: string = '', sliceSize: number = 512): Blob {
    const byteCharacters = atob(b64Data);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    const blob = new Blob(byteArrays, { type: contentType });
    return blob;
  }

  private startTimer() {
    this.recordingStartTime = Date.now();
    this.elapsedSeconds = 0;
    this.updateDurationDisplay();
    this.recordingTimer = setInterval(() => {
      this.elapsedSeconds = Math.floor((Date.now() - this.recordingStartTime) / 1000);
      this.updateDurationDisplay();
    }, 1000);
  }

  private stopTimer() {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
  }

  private resetTimer() {
    this.elapsedSeconds = 0;
    this.durationDisplay = '00:00';
  }

  private updateDurationDisplay() {
    const minutes = Math.floor(this.elapsedSeconds / 60);
    const seconds = this.elapsedSeconds % 60;
    this.durationDisplay = this.pad(minutes) + ':' + this.pad(seconds);
  }

  private pad(num: number): string {
    return num < 10 ? '0' + num : '' + num;
  }

  async handleGestureStart(ev: any) {
    this.isButtonActive = true;
    await this.startRecording();

    if (this.isRecording) {
      this.startX = ev.currentX;
      this.hideCancelText = false;
      this.currentTranslateX = 0;
      this.resetMicAnimation();
    } else {
      this.isButtonActive = false;
    }
    this.cdRef.detectChanges();
  }

  handleGestureMove(ev: any) {
    if (this.isRecording && this.startX !== 0) {
      let deltaX = ev.currentX - this.startX;
      deltaX = Math.min(0, deltaX);
      this.currentTranslateX = deltaX;
      
      this.flipMic = Math.abs(deltaX) > 20;
      this.showTrashIcon = Math.abs(deltaX) > 20;
      this.micToTrash = Math.abs(deltaX) > Math.abs(this.cancelThreshold);
    }
  }
  
  handleGestureEnd(ev: any) {
    this.isButtonActive = false;

    if (!this.isRecording) {
      return;
    }

    const finalX = ev.currentX;
    const deltaX = finalX - this.startX;
    const shouldCancel = deltaX < this.cancelThreshold;

    if (shouldCancel) {
      console.log('Deslizamiento para cancelar detectado. Cancelando grabación.');
      this.micToTrash = true;
      this.showTrashIcon = true;
      this.stopRecording(true);
    } else {
      console.log('Deslizamiento insuficiente o nulo. Deteniendo y guardando grabación.');
      this.stopRecording(false);
      this.resetMicAnimation();
      this.currentTranslateX = 0;
    }
    this.startX = 0;
    this.isRecording = false;
    this.micToTrash = false;
    this.showTrashIcon = false;
    this.flipMic = false;
    this.cdRef.detectChanges();
  }

  private resetMicAnimation() {
    this.showMicAnimation = false;
    this.flipMic = false;
    this.micToTrash = false;
    this.showTrashIcon = false;
  }

  onAudioPlayStart(playedAudioId: string) {
  }
  getFilename(url: string): string {
    const decoded = decodeURIComponent(url);
    return decoded.substring(decoded.lastIndexOf('/') + 1);
  }
  getPath(fullUrl: string): string {
    const parts = fullUrl.split('path=');
    return parts.length > 1 ? parts[1] : '';
  }
  startPress(event: any, msg: any) {
    this.pressTimer = setTimeout(() => {
      this.presentDeleteOptions(event, msg);
    }, 600); // long press = 600ms
  }

  cancelPress() {
    clearTimeout(this.pressTimer);
  }
}