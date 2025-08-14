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
// import {Image, Publicacion} from  '../../interface/topmai.interface';
import { ConfirmationPopoverPage } from '../../about-me/confirmation-popover/confirmation-popover.page';

declare let google;

@Component({
  selector: 'app-buy',
  templateUrl: './buy.page.html',
  styleUrls: ['./buy.page.scss'],
})
export class BuyPage implements OnInit  {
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
  pedidoPrecio:any;
  currency:any;
  proteccionPrecio:any;
  envioPrecio:any;
  totalPrecio:any;
  readonly conversionRateEURToMXN = 18.5;
  addresses: any[] = []; // Esta propiedad contendrá la lista de direcciones
  selectedValue: any;
  showProtectionInfo = false;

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
    private readonly authenticationService: AuthenticationService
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
  async ngOnInit() {
    this.getAdress();
    this.publication = history.state.data;
    console.log("Rechargue", this.publication);

    // Precio del pedido en MXN
    this.pedidoPrecio = this.publication.Price;

    // Calcular el precio de protección en función del precio del pedido en MXN
    this.proteccionPrecio = this.calculateProteccionPrice(this.pedidoPrecio);

    // Precio de envío (puedes actualizarlo según la lógica específica)
    this.envioPrecio = 0; // Ejemplo: podría ser un valor dinámico

    // Moneda en pesos mexicanos
    this.currency = 'MX$';

    // Calcular el precio total
    this.totalPrecio = this.pedidoPrecio + this.proteccionPrecio + this.envioPrecio;

  }

  // Función para convertir de EUR a MXN
  convertToMXN(amountInEUR: number): number {
    return amountInEUR * this.conversionRateEURToMXN;
  }

  // Función para calcular el precio de protección según las reglas dadas
  calculateProteccionPrice(pedidoPrecioMXN: number): number {
    // Reglas de protección convertidas a MXN
    const limiteInferior = this.convertToMXN(13);
    const limiteSuperior = this.convertToMXN(657);
    const costeFijoBajo = this.convertToMXN(1.69);
    const costeFijoAlto = this.convertToMXN(50);
    const porcentajeVariable = 0.075;
    const tasaFijaVariable = this.convertToMXN(0.69);

    if (pedidoPrecioMXN <= limiteInferior) {
      // Compras de 1€ a 13€
      return costeFijoBajo;
    } else if (pedidoPrecioMXN <= limiteSuperior) {
      // Compras de 13,01€ a 657€
      const costeVariable = tasaFijaVariable + (porcentajeVariable * pedidoPrecioMXN);
      return costeVariable;
    } else if (pedidoPrecioMXN <= this.convertToMXN(2500)) {
      // Compras de 657,01€ a 2500€
      return costeFijoAlto;
    } else {
      // Si el precio excede los 2500€, puede ajustarse esta lógica.
      return 0; // Ejemplo: sin coste adicional o lógica alternativa.
    }
  }
  ionViewWillEnter() {
    
  }

  scrollToTop() {
    setTimeout(() => {
      this.content.scrollToTop();
    });
  }

  loadAddresses() {
    // Aquí deberías hacer una llamada al servicio API para obtener las direcciones del usuario.
    // Esta es una simulación.
    this.addresses = [
      {
        Street: 'Gran Via',
        Number: 123,
        City: 'Madrid',
        Province: 'Madrid',
        Country: 'España'
      },
      {
        Street: 'Paseo de la Castellana',
        Number: 456,
        City: 'Madrid',
        Province: 'Madrid',
        Country: 'España'
      }
    ];
  }
  getAdress(){
    let id = localStorage.getItem('uid');
    let data = {
      id: id
    }
    console.log(data);
    this.publicationService.getAddress(data).subscribe((res: any) => {
      this.addresses = res;
      for (var i = 0; i < this.addresses.length; ++i) {
        //this.address.direction =
        if (this.addresses[i].Active) {
          this.selectedValue = this.addresses[i].Id;
        }
      }
      if(!this.selectedValue){
        this.selectedValue = this.addresses[this.addresses.length - 1].Id;

      }
      console.log(this.addresses);
    
    }, error => {
      this.util.presentToast(error?.error?.error);
    });
  }
  // Función para manejar la selección de una dirección
  selectAddress(address: any) {
    console.log('Dirección seleccionada:', address);
    this.selectedValue = address.Id;
    // Lógica para manejar la selección de la dirección
  }
  goBack() {
    this.location.back();
  }

  async presentModal() {
    const modal = await this.modalCtrl.create({
      component: ConfirmationPopoverPage,
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        let id = localStorage.getItem('uid');
        let data = {
          id: id
        }
        this.publicationService.getAddress(data).subscribe((res: any) => {
          this.addresses = res;
          for (var i = 0; i < this.addresses.length; ++i) {
            //this.address.direction =
            if (this.addresses[i].Active) {
              this.selectedValue = this.addresses[i].Id;
            }
          }
          if(!this.selectedValue){
            this.selectedValue = this.addresses[this.addresses.length - 1].Id;
    
          }
          console.log(this.addresses);
        
        }, error => {
          this.util.presentToast(error?.error?.error);
        });
      }
    });
    return await modal.present();
  }
  openProtectionInfo() {
    this.showProtectionInfo = true;
  }

  closeProtectionInfo() {
    this.showProtectionInfo = false;
  }
  async confirmarCompra() {
    const alert = await this.alertController.create({
      header: 'Confirmación',
      message: '¿Estás seguro de que quieres comprar?',
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Compra cancelada');
          }
        }, {
          text: 'Sí',
          handler: () => {
            this.comprar();
          }
        }
      ]
    });

    await alert.present();
  }
  comprar() {
    // Aquí puedes poner la lógica para comprar
    console.log('Compra realizada');
    // Puedes colocar aquí el código que necesites ejecutar al confirmar la compra
  }


}
