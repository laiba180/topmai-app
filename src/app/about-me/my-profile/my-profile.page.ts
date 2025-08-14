import { Component, OnInit,OnDestroy } from '@angular/core';
import {
  ModalController,
  ActionSheetController,
  NavController,
} from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { ProfileService } from 'src/app/services/profile/profile.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { Platform } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { PublicationService } from '../../services/publication.service';
import { MapsLocationPage } from '../../chat/one-chat/maps-location/maps-location.page';
import { TranslateService } from '@ngx-translate/core';
declare let google;

@Component({
  selector: 'app-my-profile',
  templateUrl: './my-profile.page.html',
  styleUrls: ['./my-profile.page.scss'],
})
export class MyProfilePage implements OnInit {
  profile: any;
  viewSeg = 'buy';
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
  userId: string;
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
  private subscription: Subscription;

  constructor(
    public modalController: ModalController,
    private router: Router,
    private api: ApiService,
    private util: UtilService,
    public actionSheetController: ActionSheetController,
    public nav: NavController,
    private readonly profileService: ProfileService,
    private readonly authenticationService: AuthenticationService,
    private platform: Platform,
    private publicationService: PublicationService,
    private translate: TranslateService

  ) {
    this.directionsService = new google.maps.DirectionsService();
    this.directionsDisplay = new google.maps.DirectionsRenderer({
      suppressMarkers: true,
    });
  }
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  refreshPublications() {
    console.log("Actualizando publicaciones");

    this.getFullProfile();
  }
  async ngOnInit() {
    this.subscription = this.publicationService.publicationDeleted$.subscribe(() => {
      console.log("Actualizando publicaciones");

      this.refreshPublications();
    });
    this.userId = this.authenticationService.userId;
    this.getFullProfile();

    // obtener todas los tipos de calificaciones para enviar el valor
    this.api.getReviewTypeAll(null).subscribe((results: any) => {
      let previousValue;
      for (const result of results) {
        if (this.myRatings !== undefined && this.myRatings.length > 0) {
          previousValue = this.myRatings.find((x) => x.type === result.name);
          if (previousValue !== undefined && previousValue.value > 0) {
            previousValue = previousValue.value;
          } else {
            previousValue = '0';
          }
        } else {
          previousValue = '0';
        }

        const rating = { type: result, value: previousValue, previousValue };
        this.rating.push(rating);
      }
    });
  }
  ngAfterViewInit() {


  }

  goBack() {
    this.nav.back();
  }

  sendValoration() {
    for (const rate of this.rating) {
      const data = {
        fromId: localStorage.getItem('uid'),
        toId: this.userId,
        valoration: rate.value,
        reviewTypeId: rate.type.id,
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
    const loadingMessage = this.translate.instant('UPDATING_RATING');
    this.util.loading2segundos(loadingMessage);
    this.getValorationByProfileId({ id: this.userId });
  }

  onRatingChange(event, rating) {
    this.rating.find((x) => x.type === rating.type).value = event;
    console.log(this.rating);
  }

  async getFullProfile() {
    this.profile = await this.profileService.getUserProfile();
    console.log(this.profile);

    const data = {
      id: localStorage.getItem('uid'),
    };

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
    await this.api.getAmountOfSellsByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          this.sellCant = res.value;
        }
      },
      (error) => { }
    );
  }

  async getAmountOfBuysByProfileId(data) {
    await this.api.getAmountOfBuysByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          this.buyCant = res.value;
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  async getAmountOfShippmentsByProfileId(data) {
    await this.api.getAmountOfShippmentsByProfileId(data).subscribe(
      (res: any) => {
        if (res.value) {
          this.shipCant = res.value;
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  async getPublicationsByProfile(data) {
    await this.api.getPublicationsByProfile(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.publiCant = res.length;
          this.publiArray = res;
          console.log("aaaaaaaaaa");

          console.log(res);
          console.log("aaaaaaaaaa");

        }
        if (this.publiCant === 0) {
          this.showEmptyPub = true;
        }
      },
      (error) => {
        console.log(error.error);
        if(error.error.error=='No se encontraron publicaciones para el perfil proporcionado'){
          this.publiArray = [];
          this.publiCant = 0;
          this.showEmptyPub = true;

        }
        if (this.publiCant === 0) {
          this.showEmptyPub = true;
        }
      }
    );
  }

  async getValorationByProfileId(data) {
    this.valorationArray = [];
    await this.api.getValorationByProfileId(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          // eslint-disable-next-line @typescript-eslint/prefer-for-of
          for (let i = 0; i < res.length; ++i) {
            if (res[i].name === 'Global') {
              this.valorationGlobal = res[i];
              this.profile.valoration = res[i].valoration.toFixed(1);
            } else {
              this.valorationArray.push(res[i]);
            }
          }
        }
      },
      (error) => {
        console.log(error.error);
      }
    );
  }

  async getProfileReviewsByProfileId(data) {
    await this.api.getProfileReviewsByProfileId(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.reviewCant = res.length;
          this.reviewsArray = res;
          console.log("reviewsArray");

          console.log(res);
          console.log("reviewsArray");

          this.filterReviews(1);
        }
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
      },
      (error) => {
        console.log(error.error);
        if (this.reviewCant === 0) {
          this.showEmptyVal = true;
        }
      }
    );
  }

  async getSellerLevelByProfileId(data) {
    await this.api.getSellerLevelByProfileId(data).subscribe(
      (res: any) => {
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
      },
      (error) => {
        console.log(error);
      }
    );
  }

  async openSellerProfileModel(id) {
    this.router.navigate([`/publication-detail/${id}`], { queryParams: { fromProfile: true } });
  }

  async getFavoriteSeller(data1) {
    const data = {
      id: this.userId,
    };
    await this.api.getFavoriteSeller(data).subscribe(
      (res: any) => {
        if (res.length > 0) {
          this.favArray = res;

          this.favArray.forEach((fav) => {
            if (fav.sellerId === this.userId) {
              this.favId = fav.id;
              this.profileFav = true;
            }
          });
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  async setFavoriteSeller() {
    const data = {
      profileId: this.userId,
      sellerId: this.userId,
    };
    const loadingMessage = this.translate.instant('GUARDANDO_COMO_FAVORITO_AL_VENDEDOR');
    this.util.loading18segundos(loadingMessage)

    await this.api.createFavoriteSeller(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        const successMessage = this.translate.instant('GUARDANDO_COMO_FAVORITO_AL_VENDEDOR');
        this.util.presentToast(successMessage);
      },
      (err) => {
        console.log(err);
        this.util.closeLoading();
        if (err.status === 400) {
          this.profileFav = false;
          if (err.error.error.includes('id perfil')) {
            this.util.presentAlertPerfil();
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
    const loadingMessage = this.translate.instant('ELIMINANDO_DE_FAVORITOS');
    this.util.loading18segundos(loadingMessage);
    await this.api.deleteFavoriteSeller(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        const successMessage = this.translate.instant('VENDEDOR_ELIMINADO_COMO_FAVORITO');
        this.util.presentToast(successMessage);
      },
      (error) => {
        console.log(error);
        this.util.closeLoading();
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  selectFav() {
    this.profileFav = !this.profileFav;
    if (this.profileFav) {
      this.setFavoriteSeller();
    } else {
      this.deleteFavoriteSeller();
    }
  }

  segmentChanged(ev) {
        console.log(ev.detail.value);
    this.viewSeg = ev.detail.value;
    if (this.viewSeg === 'info') {
      setTimeout(() => {
        this.loadMap(
          this.profile.Latitude,
          this.profile.Longitude,
          this.profile.Address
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
    console.log(this.myLatLng);
    const position = new google.maps.LatLng(
      this.myLatLng.lat,
      this.myLatLng.lng
    );
    console.log("position");

    console.log(position);
    console.log("position");

    this.map = new google.maps.Map(mapEle, {
      center: position,
      zoom: 12,
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      zoomControl: false,
      gestureHandling: 'none',
    });
    console.log(this.map);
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
    this.router.navigate([`/publication-detail/${id}`], { queryParams: { fromProfile: true } });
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
  goToCreatePublication() {
    void this.nav.navigateForward(['/add-publication']);
  }

  async changeLocation() {
      const modal = await this.modalController.create({
        component: MapsLocationPage,
      });
      modal.onDidDismiss().then((data) => {
       
        this.sendLocation(data.data.lat, data.data.lng);
      });
      return await modal.present();
    }

    async sendLocation(lat, lng) {
      console.log(lat,lng);
      const data = {
        id: localStorage.getItem('uid'),
        lat: lat,
        lng: lng
      };
      console.log(data);
      const loadingMessage = this.translate.instant('CAMBIANDO_UBICACION');
      this.util.loading18segundos(loadingMessage);
      await this.api.changeLocation(data).subscribe(
        (res: any) => {
          this.util.closeLoading();
          const successMessage = this.translate.instant('UBICACION_CAMBIADA_CON_EXITO');
          this.util.presentToast(successMessage);
          setTimeout(() => {
            this.loadMap(
              data.lat,
              data.lng,
              this.profile.Address
            );
          }, 500);

        },
        (error) => {
          console.log(error);
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        }
      );
    }
    getAvatarUrl(profile: any): string {
      const urlImage = profile?.UrlImage?.trim() || '';
    
      // Verifica si la URL no está vacía y no es la imagen por defecto
      const isCustomImage = urlImage !== '' && urlImage !== 'assets/avatarassetsimage.png';
      if (isCustomImage) {
        return urlImage;
      }
    
      const fullName: string = profile?.FullName || '';
      const firstLetter = fullName.charAt(0).toLowerCase();
    
      const charCode = firstLetter.charCodeAt(0);
      const aCode = 'a'.charCodeAt(0);
    
      if (charCode >= aCode && charCode <= aCode + 25) {
        const imageNumber = charCode - aCode + 1; // a=1, b=2, ..., z=26
        return `assets/fotos/${imageNumber}.png`;
      }
    
      // Si no es una letra válida, usa imagen por defecto
      return 'assets/avatarassetsimage.png';
    }
}
