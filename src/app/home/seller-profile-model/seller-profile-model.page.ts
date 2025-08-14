import { Component, OnInit } from '@angular/core';
import {
  ModalController,
  ActionSheetController,
  NavController,
} from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { Share } from '@capacitor/share';
import { TranslateService } from '@ngx-translate/core';

declare let google;

@Component({
  selector: 'app-seller-profile-model',
  templateUrl: './seller-profile-model.page.html',
  styleUrls: ['./seller-profile-model.page.scss'],
})
export class SellerProfileModelPage implements OnInit {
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
    create: '',
    city: '',
    state: '',
  };
  viewSeg = 'option';
  sellCant = 0;
  buyCant = 0;
  shipCant = 0;
  reviewCant = 0;
  publiCant = 0;
  levelUser = 'Casual';
  reviewsArray: Array<any> = [];
  publiArray: Array<any> = [];
  valorationArray: Array<any> = [];
  valorationGlobal: any = {
    valoration: 0,
  };
  id: any;
  showEmptyVal = false;
  showEmptyPub = false;

  directionsService: any = null;
  directionsDisplay: any = null;
  geocoder: any = null;
  infowindow: any = null;
  bounds: any = null;
  bounds1: any = null;
  myLatLng: any;
  map: any;
  mark: any;
  myPosition: any = {};
  profileFav = false;
  favId: any;
  favArray: Array<any> = [];
  rating: any = [];
  myRatings: any = [];

  constructor(
    public modalController: ModalController,
    private router: Router,
    private api: ApiService,
    private util: UtilService,
    private route: ActivatedRoute,
    public actionSheetController: ActionSheetController,
    public nav: NavController,
    private translate: TranslateService


  ) {
    this.directionsService = new google.maps.DirectionsService();
    this.directionsDisplay = new google.maps.DirectionsRenderer({
      suppressMarkers: true,
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    //this.getProfile(this.id);

    const data = { fromId: localStorage.getItem('uid'), toId: this.id };
    // obtener calificación realizada anteriormente
    this.api.getMyValorationToProfileId(data).subscribe((res: any) => {
      console.log(res);
      res.forEach((r) => {
        const myRatings = { type: r.name, value: r.valoration };
        this.myRatings.push(myRatings);
      });
    });

    // obtener todas los tipos de calificaciones para enviar el valor
    this.api.getReviewTypeAll(null).subscribe((res: any) => {
      // eslint-disable-next-line @typescript-eslint/prefer-for-of
      for (let i = 0; i < res.length; i++) {
        let previousValue;
        if (this.myRatings !== undefined && this.myRatings.length > 0) {
          previousValue = this.myRatings.find((x) => x.type === res[i].name);
          if (previousValue !== undefined && previousValue.value > 0) {
            previousValue = previousValue.value;
          } else {
            previousValue = '0';
          }
        } else {
          previousValue = '0';
        }

        const rating = { type: res[i], value: previousValue, previousValue };
        this.rating.push(rating);
      }
    });
  }

  ionViewWillEnter() {
    this.getProfile(this.id);
  }

  sendValoration() {
    // eslint-disable-next-line @typescript-eslint/prefer-for-of
    for (let i = 0; i < this.rating.length; i++) {
      const data = {
        fromId: localStorage.getItem('uid'),
        toId: this.id,
        valoration: this.rating[i].value,
        reviewTypeId: this.rating[i].type.id,
      };
      this.api.createProfileReview(data).subscribe(
        (res: any) => { },
        (error) => {
          this.util.closeLoading();
          if (error?.error?.error) {
            this.util.closeLoading();
            this.util.presentToast(error?.error?.error);
          }
        }
      );
    }
    this.util.loading2segundos(this.translate.instant('ACTUALIZANDO_CALIFICACION'));
    this.getValorationByProfileId({ id: this.id });
  }

  onRatingChange(event, rating) {
    this.rating.find((x) => x.type === rating.type).value = event;
  }

  async getProfile(ids) {
    console.log("entro a este metodo");
    const data = {
      id: ids
    };

    await this.api.getProfile(ids).subscribe(
      (res: any) => {
        console.log("debug");
        console.log(res);
        console.log("debug");

        const profile = res.result;
        if (profile != null && profile !== 'undefined') {
          this.profileArray = profile;
          if (this.profileArray.Name) {
            this.profile.name =
              this.profileArray.FullName;
          }
          if (this.profileArray.Latitude) {
            this.profile.lLatitude = this.profileArray.Latitude;
          }
          if (this.profileArray.Longitude) {
            this.profile.longitude = this.profileArray.Longitude;
          }
          if (this.profileArray.Lenguages) {
            this.profile.lenguages = this.profileArray.Lenguages;
          }
          if (this.profileArray.Address) {
            this.profile.address = this.profileArray.Address;
          }
          if (this.profileArray.Description) {
            this.profile.description = this.profileArray.Description;
          }
          if (this.profileArray.City) {
            this.profile.city = this.profileArray.City;
          }
          if (this.profileArray.State) {
            this.profile.state = this.profileArray.State;
          }
          this.profile.image = profile.UrlImage;
        }
      },
      (error) => {}
    );

    await this.getAmountOfSellsByProfileId(data);
    await this.getAmountOfBuysByProfileId(data);
    await this.getAmountOfShippmentsByProfileId(data);
    await this.getPublicationsByProfile(data);
    await this.getValorationByProfileId(data);
    await this.getProfileReviewsByProfileId(data);
    await this.getSellerLevelByProfileId(data);
    await this.getFavoriteSeller(data);
  }
  async getAmountOfSellsByProfileId(data) {
    console.time('getAmountOfSellsByProfileId');
    await this.api.getAmountOfSellsByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          console.log("si funciono");
          this.sellCant = res.value;
        }
        console.timeEnd('getAmountOfSellsByProfileId');
      },
      (error) => { 
        console.timeEnd('getAmountOfSellsByProfileId');
      }
    );
}

async getAmountOfBuysByProfileId(data) {
    console.time('getAmountOfBuysByProfileId');
    await this.api.getAmountOfBuysByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          this.buyCant = res.value;
        }
        console.timeEnd('getAmountOfBuysByProfileId');
      },
      (error) => { 
        console.timeEnd('getAmountOfBuysByProfileId');
      }
    );
}

async getAmountOfShippmentsByProfileId(data) {
    console.time('getAmountOfShippmentsByProfileId');
    await this.api.getAmountOfShippmentsByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          this.shipCant = res.value;
        }
        console.timeEnd('getAmountOfShippmentsByProfileId');
      },
      (error) => { 
        console.timeEnd('getAmountOfShippmentsByProfileId');
      }
    );
}

async getPublicationsByProfile(data) {
    console.time('getPublicationsByProfile');
    await this.api.getPublicationsByProfile(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.publiCant = res.length;
          this.publiArray = res;
        }
        if (this.publiCant === 0) {
          this.showEmptyPub = true;
        }
        console.timeEnd('getPublicationsByProfile');
      },
      (error) => {
        if (this.publiCant === 0) {
          this.showEmptyPub = true;
        }
        console.timeEnd('getPublicationsByProfile');
      }
    );
}

async getValorationByProfileId(data) {
    console.time('getValorationByProfileId');
    this.valorationArray = [];
    await this.api.getValorationByProfileId(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          for (let i = 0; i < res.length; ++i) {
            if (res[i].name === 'Global') {
              this.valorationGlobal = res[i];
              this.profile.valoration = res[i].valoration.toFixed(1);
            } else {
              this.valorationArray.push(res[i]);
            }
          }
        }
        console.timeEnd('getValorationByProfileId');
      },
      (error) => { 
        console.timeEnd('getValorationByProfileId');
      }
    );
}

async getProfileReviewsByProfileId(data) {
    console.time('getProfileReviewsByProfileId');
    await this.api.getProfileReviewsByProfileId(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.reviewCant = res.length;
          this.reviewsArray = res;
          this.filterReviews(1);
        }
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
        console.timeEnd('getProfileReviewsByProfileId');
      },
      (error) => {
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
        console.timeEnd('getProfileReviewsByProfileId');
      }
    );
}

async getSellerLevelByProfileId(data) {
    console.time('getSellerLevelByProfileId');
    await this.api.getSellerLevelByProfileId(data).subscribe(
      (res: any) => {
        console.log(res);

        if (res.value) {
          const level = res.value;
          switch (level) {
            case 1:
              this.levelUser = this.translate.instant('SELLER_LEVEL_CASUAL');
              break;
            case 2:
              this.levelUser = this.translate.instant('SELLER_LEVEL_BEGINNER');
              break;
            case 3:
              this.levelUser = this.translate.instant('SELLER_LEVEL_PROFESSIONAL');
              break;
            case 4:
              this.levelUser = this.translate.instant('SELLER_LEVEL_SPECIALIST');
              break;
            case 5:
              this.levelUser = this.translate.instant('SELLER_LEVEL_EXPERT');
              break;
            default:
              this.levelUser = this.translate.instant('SELLER_LEVEL_CASUAL');
              break;
          }
        }
        console.timeEnd('getSellerLevelByProfileId');
      },
      (error) => { 
        console.timeEnd('getSellerLevelByProfileId');
      }
    );
}

async getFavoriteSeller(data1) {
    console.time('getFavoriteSeller');
    const uid = localStorage.getItem('uid');
    const data = { id: uid };
    await this.api.getFavoriteSeller(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.favArray = res;
          const currentFav = this.favArray.find((f) => f.SellerId === this.id);
          if (currentFav) {
            this.favId = currentFav.Id;
            this.profileFav = true;
          }
        }
        console.timeEnd('getFavoriteSeller');
      },
      (error) => { 
        console.timeEnd('getFavoriteSeller');
      }
    );
}


  async setFavoriteSeller() {
    const uid = localStorage.getItem('uid');
    const data = {
      profileId: uid,
      sellerId: this.id,
    };
    this.util.loading18segundos(this.translate.instant('GUARDANDO_FAVORITO'));
    await this.api.createFavoriteSeller(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('VENDEDOR_AGREGADO_FAVORITO'));
      },
      (err) => {
        this.util.closeLoading();
        if (err.status === 400) {
          this.profileFav = false;
          if (err.error.error.includes('id perfil')) {
            this.util.presentAlertPerfil();
          } else {
            this.router.navigate(['/authentication']);
          }
        } else {
          this.util.presentToast(err.error.error);
        }
      }
    );
  }

  async deleteFavoriteSeller() {
    const data = {
      id: this.favId,
    };
    this.util.loading18segundos(this.translate.instant('ELIMINANDO_FAVORITO'));
    await this.api.deleteFavoriteSeller(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL'));
      },
      (error) => {
        console.log(error);
        this.util.closeLoading();
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  async selectFav() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(this.translate.instant('COMPLETAR_PERFIL'));

      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    this.profileFav = !this.profileFav;
    if (this.profileFav) {
      this.setFavoriteSeller();
    } else {
      this.deleteFavoriteSeller();
    }
  }

  segmentChanged(ev) {
    this.viewSeg = ev.detail.value;
    if (this.viewSeg === 'info') {
      setTimeout(() => {
        this.loadMap(
          this.profile.latitude,
          this.profile.longitude,
          this.profile.address
        );
      }, 500);
    }
  }

  loadMap(latitud, longitude, address) {
    const mapEle: HTMLElement = document.getElementById('map1');
    this.myLatLng = {
      lat: latitud,
      lng: longitude,
    };
    const position = new google.maps.LatLng(
      this.myLatLng.lat,
      this.myLatLng.lng
    );

    this.map = new google.maps.Map(mapEle, {
      center: position,
      zoom: 12,
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      zoomControl: false,
      gestureHandling: 'none',
    });

    this.directionsDisplay.setMap(this.map);
    google.maps.event.trigger(this.map, 'resize');
    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      mapEle.classList.add('show-map');
      this.createMarker(position, address);
    });
  }

  createMarker(latlng, address) {
    const marker = new google.maps.Marker({
      position: latlng,
      map: this.map,
      draggable: false,
      icon: 'assets/radar.png',
    });
    const infoWindow = new google.maps.InfoWindow({
      content: address,
    });

    google.maps.event.addListener(marker, 'click', () => {
      infoWindow.open(this.map, marker);
    });
  }

  gotoItem(id) {
    this.router.navigate([`/publication-detail/${id}`]);
  }

  async presentActionSheet() {
    const actionSheet = await this.actionSheetController.create({
      header: this.translate.instant('FILTRAR_POR'),
      cssClass: 'my-custom-class',
      buttons: [
        {
          text: this.translate.instant('MAS_RECIENTE'), 
          icon: 'time-outline',
          handler: () => {
            this.filterReviews(1);
          },
        },
        {
          text: this.translate.instant('MAS_FAVORABLE'),
          icon: 'thumbs-up-outline',
          handler: () => {
            this.filterReviews(2);
          },
        },
        {
          text: this.translate.instant('MAS_CRITICO'),
          icon: 'thumbs-down-outline',
          handler: () => {
            this.filterReviews(3);
          },
        },
      ],
    });
    await actionSheet.present();

    const { role, data } = await actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role and data', role, data);
  }

  filterReviews(id) {
    switch (id) {
      case 1:
        this.reviewsArray = this.reviewsArray.sort((a, b) =>
          a.dateTime > b.dateTime ? -1 : 1
        );
        break;

      case 2:
        this.reviewsArray = this.reviewsArray.sort((a, b) =>
          a.valoration > b.valoration ? -1 : 1
        );
        break;

      case 3:
        this.reviewsArray = this.reviewsArray.sort((a, b) =>
          a.valoration < b.valoration ? -1 : 1
        );
        break;

      default:
        this.reviewsArray = this.reviewsArray.sort((a, b) =>
          a.dateTime > b.dateTime ? -1 : 1
        );
        break;
    }
  }

  dismiss() {
    this.nav.back();
  }
 formatLastConnection(dateString: string | null | undefined): string {
  if (!dateString) {
    return 'No se tiene datos de conexión';
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return 'Fecha inválida';
  }

  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  let interval = Math.floor(seconds / 31536000); // Años
  if (interval >= 1) return `${interval} año${interval === 1 ? '' : 's'} atrás`;
  
  interval = Math.floor(seconds / 2592000); // Meses
  if (interval >= 1) return `${interval} mes${interval === 1 ? '' : 'es'} atrás`;
  
  interval = Math.floor(seconds / 86400); // Días
  if (interval >= 1) return `${interval} día${interval === 1 ? '' : 's'} atrás`;
  
  interval = Math.floor(seconds / 3600); // Horas
  if (interval >= 1) return `${interval} hora${interval === 1 ? '' : 's'} atrás`;
  
  interval = Math.floor(seconds / 60); // Minutos
  if (interval >= 1) return `${interval} minuto${interval === 1 ? '' : 's'} atrás`;
  
  return 'hace un momento';
}

  share() {
    console.log("share")
    console.log(this.profile);
    console.log(this.profileArray);

    console.log("share")

    Share.share({
      title: `Mira el perfil de ${this.profile.name}`,  // Título atractivo
      text: `Mira este perfil increíble: ${this.profile.name}. ¡Echa un vistazo a su página!`,  // Texto informativo
      url: 'https://topmai.com/home/seller-profile-model/' + this.profileArray.ProfileId,
      dialogTitle: 'Compartir publicación',
    });
  }

  // Método para traducir el nombre de la valoración
traducirNombreValoracion(nombre: string): string {
  switch (nombre) {
    case 'Calidad de producto':
      return this.translate.instant('CALIDAD_PRODUCTO');
    case 'Tiempo de entrega':
      return this.translate.instant('TIEMPO_ENTREGA');
    case 'Descripción del producto':
      return this.translate.instant('DESCRIPCION_PRODUCTO');
    case 'Experiencia general':
      return this.translate.instant('EXPERIENCIA_GENERAL');
    case 'Comunicación del vendedor':
      return this.translate.instant('COMUNICACION_VENDEDOR');
    default:
      return nombre; // Si no hay traducción, devuelve el valor original   {{item.name}}
  }
} 
}
