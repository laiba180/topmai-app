import { Component, OnInit, ViewChild  } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ActionSheetController,
  AlertController,
  IonContent,
  LoadingController,
  ModalController,
  NavController,
  PopoverController,
  ToastController,
  Platform
} from '@ionic/angular';
import { Location } from '@angular/common';
import { Share } from '@capacitor/share';
import { PublicationService } from '../../services/publication.service';
import { PopoverPage } from 'src/app/popover/popover.page';
import { CartService } from 'src/app/services/cart.service';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { ChatService } from '../../services/chat.service';
import { GlobalEventService } from '../../services/global-event.service';
import { ProductZoomPage } from 'src/app/product-zoom/product-zoom.page';
import { ModalOfferPage } from 'src/app/chat/modal-offer/modal-offer.page';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
// import {Image, Publicacion} from  '../../interface/topmai.interface';
import { TranslateService } from '@ngx-translate/core';

declare let google;

@Component({
  selector: 'app-publication-detail',
  templateUrl: './publication-detail.page.html',
  styleUrls: ['./publication-detail.page.scss'],
})
export class PublicationDetailPage implements OnInit  {
  @ViewChild('contentInfo') content: IonContent;
  id: string;
  data: any;
  publication: any;
  arrayImages: any[];
  imageArray: any = [];
  flag = false;
  innerWidth;
  cantidad = 0;
  idCart = '';

  userId: string;
  rating = 0;
  comment = '';
  reviewType: any;
  commentShow: any = [];
  commentArray: any = [];
  bandComment = true;
  profileValoration: any;
  myLatLng: any;
  map: any;
  profileArray: any;
  profile: any = {
    name: 'User',
    image: 'assets/avatarassetsimage.png',
    valoration: 0,
    sales: 0,
    buys: 0,
    latitude: '19.349061',
    longitude: '-99.103830',
    address: 'Dirección Usuario',
    lenguages: '',
    description: '',
  };
  reviewCant = 0;
  reviewsArray: Array<any> = [];
  showEmptyVal = false;
  profileFav = false;
  favId: any;
  favArray: any;
  reasons: any = [];
  random: any;
  publicationLiked = false;
  publicationAttributes: any = [];
  showStatus = false;
  fromProfile: boolean;
  // =========== NO SE USAN ==============
  // reasonsAux: any = [];
  // promotion = false;
  // directionsService: any = null;
  // directionsDisplay: any = null;
  // geocoder: any = null;
  // infowindow: any = null;
  // bounds: any = null;
  // bounds1: any = null;
  // mark: any;
  // myPosition: any = {};
  // publisherProfile: any;
  // imageSet;
  // selectedImagesSet;
  // subSliderImages;
  showAlert = false;
  popoverAbierto = false;
  eventoPopover: any;
  constructor(
    private location: Location,
    private publicationService: PublicationService,
    private activateRoute: ActivatedRoute,
    private router: Router,
    public loadingController: LoadingController,
    public popoverController: PopoverController,
    public toastController: ToastController,
    private cartService: CartService,
    private api: ApiService,
    private util: UtilService,
    private chatServ: ChatService,
    private action: ActionSheetController,
    private alertController: AlertController,
    private nav: NavController,
    public event: GlobalEventService,
    private modalCtrl: ModalController,
    private readonly authenticationService: AuthenticationService,
    private platform: Platform,
    private translate: TranslateService

  ) // private navCtrl: NavController,
  // private platform: Platform
  {
    this.imageArray = [
      { image: 'assets/homePage/single-items/1/slider3.jpg' },
      { image: 'assets/homePage/single-items/1/slider2.jpg' },
      { image: 'assets/homePage/single-items/1/slider1.jpg' },
    ];

    this.userId = this.authenticationService.userId;
  }

  async presentPopover(
    ev: any,
    estatus: number,
    idPublication: string,
    datos: any
  ) {
    

    
    

    const popover = await this.popoverController.create({
      component: PopoverPage,
      cssClass: 'my-custom-class-popover',
      componentProps: { data: datos },
      event: ev,
      translucent: true,
    });
    await popover.present();

    const { role } = await popover.onDidDismiss();
    
    if (role === 'exito') {
      this.ngOnInit();
    } else if (role === 'eliminado') {
      
      

      this.event.publishInit({publication: 'add'});
      if (this.fromProfile) {
        this.publicationService.notifyPublicationDeleted();

        
        this.nav.navigateRoot(['/tabs/about-me/my-profile']);

      } else {
        

        this.nav.navigateRoot('/tabs/home');
      }
    }
  } 
  ngAfterViewInit() {
    
   

  
  
  }
  async ngOnInit() {
    console.log('estoy en la publicacion');
  
    // Escuchar cambios en el parámetro 'id' de la ruta para recargar correctamente
    this.activateRoute.paramMap.subscribe(async params => {
      const newId = params.get('id');
      if (newId && newId !== this.id) {
        this.id = newId;
  
        // Reiniciar variables para nueva carga
        this.flag = false;
        this.profileArray = {};
        this.imageArray = [];
        this.arrayImages = [];
        this.commentShow = [];
        this.commentArray = [];
        this.profile = {
          name: 'User',
          image: 'assets/avatarassetsimage.png',
          valoration: 0,
          sales: 0,
          buys: 0,
          latitude: '19.349061',
          longitude: '-99.103830',
          address: 'Dirección Usuario',
          lenguages: '',
          description: '',
        };
  
        // Carga datos con el nuevo id
        await this.cargar(this.id);
        this.innerWidth = window.innerWidth;
        await this.getCommentsPublication();
        await this.getFavorite();
        await this.getReason();
      }
    });
  
    // Escuchar query params
    this.activateRoute.queryParams.subscribe(params => {
      this.fromProfile = params['fromProfile'];
    });
  
    // Ajustes safe area iOS

  
    // Suscribirse a eventos externos para cambiar publicación sin navegar
    this.event.getObservable().subscribe(async (data) => {
      console.log('Evento recibido:', data);
      if (data.data && data.data !== this.id) {
        this.id = data.data;
  
        // Reiniciar variables para nueva carga
        this.flag = false;
        this.profileArray = {};
        this.imageArray = [];
        this.arrayImages = [];
        this.commentShow = [];
        this.commentArray = [];
        this.profile = {
          name: 'User',
          image: 'assets/avatarassetsimage.png',
          valoration: 0,
          sales: 0,
          buys: 0,
          latitude: '19.349061',
          longitude: '-99.103830',
          address: 'Dirección Usuario',
          lenguages: '',
          description: '',
        };
  
        // Recargar publicación con nuevo id
        await this.cargar(this.id);
        this.innerWidth = window.innerWidth;
        await this.getCommentsPublication();
        await this.getFavorite();
        await this.getReason();
      }
    });
  }
  
  
  ionViewWillEnter() {
    
  }

  scrollToTop() {
    setTimeout(() => {
      this.content.scrollToTop();
    });
  }

  share() {
    Share.share({
      title: this.publication.PublicationName,
      text: this.publication.Description,
      url: 'https://topmai.com/publication-detail/' + this.publication.PublicationId,
      dialogTitle: 'Compartir publicación',
    });
  }

  async getProfile(id) {
    this.api.getProfile(id).subscribe(
      (res: any) => {
        
        
        this.profile = res.result;
        if (this.profile != null && this.profile !== 'undefined') {
          const latitude = '19.349061';
          const longitude = '-99.103830';
          this.loadMap(
            this.profile.Latitude ?? latitude,
            this.profile.Longitude ?? longitude,
            this.profile.Address ?? ''
          );
        }
      },
      (error) => { }
    );
  }

  loadMap(latitud, longitude, address) {
    this.myLatLng = {
      lat: latitud,
      lng: longitude,
    };
    const position = new google.maps.LatLng(
      this.myLatLng.lat,
      this.myLatLng.lng
    );

    const mapOptions = {
      center: position,
      zoom: 12,
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      zoomControl: false,
      gestureHandling: 'none',
    };

    if (!this.map) {
      this.map = new google.maps.Map(
        document.getElementById('map'),
        mapOptions
      );
    } else {
      this.map.setOptions(mapOptions);
    }

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      this.createMarker(position, this.map);
    });

    google.maps.event.addListener(this.map, 'resize', () => { });
  }

  createMarker(latlng, map) {
    const marker = new google.maps.Marker({
      position: latlng,
      map,
      draggable: false,
      icon: 'assets/radar.png',
    });

    google.maps.event.addListener(marker, 'click', () => { });
  }

  async getProfileReviewsByProfileId(id) {
    this.api.getValorationByProfileId({ id }).subscribe((res: any) => {
      this.profileValoration = res[0].valoration;
    });
    this.api.getProfileReviewsByProfileId({ id }).subscribe(
      (res: any) => {
    
        if (res.length > 0) {
          this.reviewCant = res.length;
          this.reviewsArray = res;
        }
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
      },
      (error) => {
        
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
      }
    );
  }

  async getCommentsPublication() {
    //tipo de revision
    // TODO: esto para qué es? o sea par que trae los tipos de review ?
    this.api.getReviewTypeAll({ id: this.id }).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.reviewType = res[0].Id;
        }
      },
      (error) => { }
    );

    //get comentarios
    this.commentShow = [];
    this.api.getPublicationComment({ id: this.id }).subscribe((res: any) => {
      
      
      this.commentArray = res;
      for (let i = 0; i < this.commentArray.length; ++i) {
        if (i < 3) {
          this.commentShow.push(this.commentArray[i]);
        }
      }
    });
  }

  onRatingChange(rating) {
    this.rating = rating;
  }

  like() {
    this.publicationLiked = !this.publicationLiked;
    const data = { publicationId: this.id, fromId: this.userId };
    this.api.like(data).subscribe(
      (res: any) => {
        
      },
      (error) => {
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  async zoomImage(imgUrl: any, index) {
    const modal = await this.modalCtrl.create({
      component: ProductZoomPage,
      cssClass: 'product-zoom-modal',
      componentProps: {
        imgurl: imgUrl,
        type: 1,
        index,
      },
      presentingElement: await this.modalCtrl.getTop(),
    });
    await modal.present();
  }

  sendComment() {
    if (this.comment !== '') {
      this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
      this.sendRating();

      /**
             let data = {
             "fromId": localStorage.getItem('uid'),
             "publicationId": this.id,
             "toId" : this.publication['publisherId'],
             "content": this.comment,
             "valoration":this.rating,
             "reviewTypeId": this.reviewType
             }
             this.api.createProfileReview(data).subscribe((res: any ) =>{
             
             }, error => {
             this.util.quitarloading();
             this.comment = '';
             this.rating = 0;
             if(error?.error?.error){
             this.util.quitarloading();
             this.util.presentToast(error?.error?.error);
             }
             });
             } else {
             this.util.presentToast('Debe agregar una calificación y un comentario.');
             }
       */
    }
  }

  sendRating() {
    const data = {
      fromId: localStorage.getItem('uid'),
      publicationId: this.id,
      comment: this.comment,
    };
    this.api.createPublicationComment(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
        this.comment = '';
        this.rating = 0;
        this.getCommentsPublication();
      },
      (error) => {
        if (error?.error?.error) {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        } else if (error.status === 400) {
          this.router.navigate(['/authentication']);
        }
      }
    );
  }

  goBack() {
    this.location.back();
  }

  setProfile() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else{
      const id = this.publication.PublisherId;
    this.router.navigate([`/home/seller-profile-model/${id}`]);
    }
   
    
  }

  cantidadButton() {
    this.cantidad += 1;
    
  }

  async agregarACarrito(cantidad: number) {
    if (cantidad === 0) {
      const toast = await this.toastController.create({
        message: this.translate.instant('PULSAR_CANTIDAD'),
        duration: 2000,
        position: 'top',
      });
      toast.present();
    } else {
      this.cartService.getCartByProfile(this.userId).subscribe(
        (res: any) => {
          this.idCart = res.id;
          
          this.cartService
            .addPublicationToCart(this.idCart, this.id, cantidad)
            .subscribe(
              async () => {
                this.cantidad = 0;
                const toast = await this.toastController.create({
                  message:  this.translate.instant('ARTICULOS_AGREGADOS_EXITO'),
                  duration: 2000,
                  position: 'top',
                });
                toast.present();
              },
              (err: any) => {
                
              },
              () => { }
            );
        },
        (err: any) => {
          
        },
        () => { }
      );
    }
  }

  goToCart() {
    //this.router.navigate(['/tabs/about-me/my-cart']);
  }

  async cargar(id: string) {
    await this.getPublicationInfo(id);
     await this.getImages(id);
  }

  async getPublicationInfo(id: string) {
    try {
      const res = await this.publicationService.getPublication(id).toPromise();
      this.publication = res;
      console.log(this.publication);
      this.publication.Condition = this.getConditionTranslation(this.publication.Condition);


      this.publicationAttributes = this.publication.PublicationAttributes;
      
      

      await this.getProfile(this.publication.PublisherId);
      await this.getProfileReviewsByProfileId(this.publication.PublisherId);
      
      this.publicationLiked = this.publication.PublicationLikes.filter(
        (p) => p.FromId === this.userId
      ).length > 0;
      this.showStatus =
        this.publication.CategoryId ===
          '4eccab37-c38c-485f-920b-1c6c0c559ce8' ||
          this.publication.CategoryId ===
          'b71f5a38-4b97-4e63-ab1b-dabb94eca366' ||
          this.publication.CategoryId === '3fc4aedf-8059-4ac6-bb1c-e1816791ffd1';
    } catch (error) {
      
    }
    
  }
  
  getConditionTranslation(condition: string): string {
    switch (condition) {
      case 'Nuevo':
        return this.translate.instant('NUEVO');
      case 'Usado':
        return this.translate.instant('USADO');
      case 'Restaurado':
        return this.translate.instant('RESTAURADO');
      default:
        return condition; // Si no hay traducción, devuelve el valor original
    }
  }

  async getImages(id: string) {
    this.publicationService.getImagesByPublication(id).subscribe(
      (res: any) => {
        
        

        

        this.arrayImages = res;
      },
      (error: any) => {
        this.flag = true;
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            setTimeout(() => {
              this.cargar(this.id);
              this.innerWidth = window.innerWidth;
              this.getCommentsPublication();
              this.getFavorite();
              this.getReason();
            }, 10000);
          } else {
            if (error.status === 401) {
              const msg = this.translate.instant('CREDENCIALES_NO_VALIDAS');
              this.util.presentToast(msg);
            }
          }
        }
      },
      () => {
        this.flag = true;
        this.scrollToTop();
      }
    );
  }

  //CHAT
  async gotoChat() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else{
      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.publication.PublisherId,
        publicationId: this.publication.PublicationId,
      };
      let id = 'new';
      this.chatServ.verifyChat(data).subscribe(
        (res: any) => {
          
          
          
          
          

          id = res.result.Id;
          this.router.navigate([`/chat/one-chat/${id}/${data.uIdTwo}`], { queryParams: { data: this.id } });
        },
        (err: any) => {
          if (err.status === 400) {
            if (err.error.error.includes('El usuario debe completar el perfil')) {
              this.util.presentAlertPerfil();
            } else {
              //localStorage.removeItem('uid');
              //this.router.navigate(['/authentication']);
            }
          } else {
            this.util.presentToast(err.error.error);
          }
        }
      );
     
    }
    
  }
  async gotoChatNormal() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else{
      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.publication.PublisherId,
        publicationId: this.publication.PublicationId,
      };
      let id = 'new';
      this.chatServ.verifyChat(data).subscribe(
        (res: any) => {
          
          
          
          
          

          id = res.result.Id;
          this.router.navigate([`/chat/one-chat/${id}/${data.uIdTwo}`], {
            state: { publicationId: this.publication.PublicationId }
          });
                  },
        (err: any) => {
          if (err.status === 400) {
            if (err.error.error.includes('El usuario debe completar el perfil')) {
              this.util.presentAlertPerfil();
            } else {
              //localStorage.removeItem('uid');
              //this.router.navigate(['/authentication']);
            }
          } else {
            this.util.presentToast(err.error.error);
          }
        }
      );
     
    }
    
  }
  buy(data:any){
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else{
      this.router.navigate([`/buy`], {state:{data}});

    }
  }

  //Sell
  setSell(cantidad, total, idR) {
    const data = {
      uIdOne: localStorage.getItem('uid'),
      uIdTwo: this.publication.publisherId,
      publicationId: this.publication.PublicationId,
    };
    let id = '0';
    this.chatServ.verifyChat(data).subscribe(
      (res: any) => {
        
        id = res.result.Id;
        //this.router.navigate([`/chat/one-chat/${id}/${data.uIdTwo}`], { queryParams: { data: this.id } });

        // navega a oneChat enviando los datos del sellRequest a crear ahí
        this.router.navigate([`/chat/one-chat/${id}/${data.uIdTwo}`], {
          queryParams: { data: idR },
        });
      },
      (err: any) => {
        if (err.status === 400) {
          if (err.error.error.includes('El usuario debe completar el perfil')) {
            this.util.presentAlertPerfil();
          } else {
            localStorage.removeItem('uid');
            this.router.navigate(['/authentication']);
          }
        } else {
          this.util.presentToast(err.error.error);
        }
      }
    );
  }

  /*createSell(id){
      let data = {
        "userId": localStorage.getItem('uid'),
        "publicationId": this.id,
        "total": this.publication.price,
        "amount": 1
      }
      this.publicationService.createSell(data).subscribe(
        (res: any) => {
          let id2 = this.publication['publisherId'];
          this.router.navigate([`/chat/one-chat/${id}/${id2}`], { queryParams: { data: this.id } });
        }, (err: any) => {
          this.util.presentToast(err.error.error);
        }
      );
    }*/

  createSell(cantidad, total) {
    const data = {
      userId: localStorage.getItem('uid'),
      publicationId: this.id,
      total,
      amount: cantidad,
    };
    this.publicationService.createSell(data).subscribe(
      (res: any) => {
        //let id2 = this.publication['publisherId'];
        //let id = localStorage.getItem('uid');
        //this.router.navigate([`/chat/one-chat/${id}/${id2}`], { queryParams: { data: res.id } });

        this.setSell(cantidad, total, res.id);
      },
      (err: any) => {
        this.util.presentToast(err.error.error);
      }
    );
  }

  async presentAlertSell() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    
    
    
    if(this.publication.HasPersonalDelivery==true || this.publication.HasPickup==true  ){
      this.gotoChat();

    }else{
      const modal = await this.modalCtrl.create({
        component: ModalOfferPage,
        componentProps: {
          data: this.publication.Price,
          offer: this.publication.ReceiveOffers,
          publication: this.publication,
        },
        //cssClass: 'my-model-class-pin'
      });
      modal.onDidDismiss().then((data) => {
        
        if (data.data.dismissed) {
          //this.sendMovement();
        }
      });
      return await modal.present();

    }
    
  }

  /*async presentAlertSell() {
      const alert = await this.alertController.create({
        cssClass: 'alert-adverS',
        mode: 'ios',
        message: '<ion-icon name="checkmark-done-circle-outline"></ion-icon>' + 'Enviar oferta al vendedor',
        inputs: [
          {type:'number', name: 'total',label:'Monto', placeholder: 'Total', value: this.publication.price}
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
              


              this.createSell(data.cantidad,data.total);
            }
          }
        ]
      });

      await alert.present();

      const { role } = await alert.onDidDismiss();
    }*/

  //Favorite
  async getFavorite() {
    // TODO: ¿para qué quiero los favoritos en esta página?
    const uid = localStorage.getItem('uid');
    const data = {
      id: uid,
    };
    this.publicationService.favGet(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.favArray = res;
          for (const element of this.favArray) {
            if (element.PublicationId === this.id) {
              this.favId = element.Id;
              this.profileFav = true;
            }
          }
        }
      },
      (error) => {
        
      }
    );
  }

  async setFav() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL_ACCION'));
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else {
      this.profileFav = !this.profileFav;
      if (this.profileFav) {
        this.addFav();
      } else {
        this.deleteFav();
      }
    }
  }

  async addFav() {
    const data = {
      publicationId: this.id,
      profileId: localStorage.getItem('uid'),
    };

    this.publicationService.favAdd(data).subscribe(
      (res: any) => {
        if (res) {
          this.util.presentToast(this.translate.instant('PUBLICACION_AGREGADA_FAVORITA'));
        }
      },
      (err: any) => {
        if (err.status === 400) {
          this.profileFav = false;
          if (err.error.error.includes('id perfil')) {
            this.util.presentAlertPerfil();
          } else if (
            err.error.error.includes(
              'El perfil ya ha agregado esta publicación como favorita'
            )
          ) {
            this.util.presentToast(err.error.error);
          } else {
            localStorage.removeItem('uid');
            this.router.navigate(['/authentication']);
          }
        } else {
          this.util.presentToast(err.error.error);
        }
      }
    );
  }

  async deleteFav() {
    const data = {
      id: this.favId,
    };

    this.publicationService.favDelete(data).subscribe(
      () => {
        this.util.presentToast(this.translate.instant('PUBLICACION_ELIMINADA_FAVORITA'));
      },
      (err: any) => {
        this.util.presentToast(err.error.error);
      }
    );
  }

  async getReason() {
    // TODO: ¿es necesario traer las razones o motivos de denuncia desde el back?
    const data = {};
    this.publicationService.complaintGet(data).subscribe(
      (res: any) => {
        this.reasons = res;
      },
      (error) => {
        
      }
    );
  }

  createDownlodOptionsButtons(reasons) {
    const buttons = [];
    for (const element of reasons) {
      const opt = element;
      const button = {
        text: this.traducirRazon(opt.Name),
        icon: opt.IconName,
        id: opt.Id,
        handler: async () => {
          this.presentAlertConfirm(opt);
        },
      };
      buttons.push(button);
    }
    buttons.push({
      text: this.translate.instant('CANCELAR'), 
      icon: 'close',
      role: 'cancel',
      handler: () => {
        
      },
    });
    return buttons;
  }

  async presentActionSheet() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.loading18segundos(this.translate.instant('ENVIANDO_REPORTE'));
      this.router.navigate(['authentication/edit-profile']);

      return;
    }  
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else{
      const actionSheet = await this.action.create({
        header: this.translate.instant('MOTIVO_DENUNCIA'),
        cssClass: 'my-custom-class-action',
        mode: 'md',
        buttons: this.createDownlodOptionsButtons(this.reasons),
      });
      await actionSheet.present();
  
      const { role, data } = await actionSheet.onDidDismiss();
      


    }
   
  }

  async presentAlertConfirm(data) {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: this.translate.instant('REPORTAR_PUBLICACION'),
        mode: 'ios',
        message:this.translate.instant('DESEA_REPORTAR', { name: data.Name }),
        buttons: [
          {
            text: this.translate.instant('CANCELAR'),
            role: 'cancel',
            cssClass: 'secondary',
            handler: () => {
              
            },
          },
          {
            text: this.translate.instant('REPORTAR'),
            handler: () => {
              
              this.setReason(data.Id, data.Name);
            },
          },
        ],
      });
      await alert.present();
    }
  }

  async setReason(id, name) {
    const data = {
      reasonId: id,
      publicationId: this.id,
      userId: localStorage.getItem('uid'),
      description: name,
    };
    await this.util.loading18segundos(this.translate.instant('ENVIANDO_REPORTE'));
    this.publicationService.complaintSet(data).subscribe(
      () => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('PUBLICACION_REPORTADA_EXITO'));
      },
      () => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('ERROR_REPORTAR_PUBLICACION'));
      }
    );
  }

  showProtectionAlert() {
    this.showAlert = true;
  }
  // Método para traducir las razones
  traducirRazon(razon: string): string {
    switch (razon) {
      case 'Publicidad o spam':
        return this.translate.instant('PUBLICIDAD_SPAM');
      case 'Contenido ofensivo':
        return this.translate.instant('CONTENIDO_OFENSIVO');
      case 'Imagen no coincide':
        return this.translate.instant('IMAGEN_NO_COINCIDE');
      case 'Producto o servicio prohibido':
        return this.translate.instant('PRODUCTO_PROHIBIDO');
      case 'Producto duplicado':
        return this.translate.instant('PRODUCTO_DUPLICADO');
      case 'Ya está vendido':
        return this.translate.instant('YA_VENDIDO');
      case 'Producto falso':
        return this.translate.instant('PRODUCTO_FALSO');
      default:
        return razon; // Si no hay traducción, devuelve el valor original
    }
  }
  async mostrarPopupEnvio(ev: Event) {
    this.eventoPopover = ev;
    this.popoverAbierto = true;
  }
  cerrarPopover() {
    this.popoverAbierto = false;
  }
  
}
