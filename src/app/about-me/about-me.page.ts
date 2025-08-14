import { Component, NgZone, OnInit, RendererStyleFlags2 } from '@angular/core';
import { ModalController, NavController, Platform } from '@ionic/angular';
import { ShippingAddressModelPage } from './shipping-address-model/shipping-address-model.page';
import { ProfileModelPage } from './profile-model/profile-model.page';
import { Router } from '@angular/router';
import { OrderStatePage } from './order-state/order-state.page';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { GlobalEventService } from '../services/global-event.service';
import { ModalPoliticsPage } from '../modal-politics/modal-politics.page';
import { InfoTopmaiPage } from '../info-topmai/info-topmai.page';
import { WalletService } from '../services/wallet.service';
import { App } from '@capacitor/app';
import { isNil } from 'lodash';
import { ProfileService } from '../services/profile/profile.service';
import { Subscription } from 'rxjs';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { AfterViewInit, Renderer2, ElementRef, QueryList, ViewChildren, Input } from '@angular/core';

import { TranslateService } from '@ngx-translate/core';
import { ProtectionModalComponent } from './modals/protection-modal/protection-modal.component';
import { RulesModalComponent } from './modals/rules-modal/rules-modal.component';
@Component({
  selector: 'app-about-me',
  templateUrl: './about-me.page.html',
  styleUrls: ['./about-me.page.scss'],
})
export class AboutMePage implements OnInit, AfterViewInit {

  showLanguageModal = false;

  currentLang: string = 'es'; // Idioma por defecto

  languageIcon: string = 'language'; // Icono inicial


  @ViewChildren('insetTopAbout1') toolbarElements: QueryList<ElementRef>;

  userId: string;
  clickedopenmodal = 'on';
  profile: any;
  private subscription: Subscription;

  constructor(
    private util: UtilService,
    private api: ApiService,
    public modalController: ModalController,
    private router: Router,
    public event: GlobalEventService,
    private platform: Platform,
    private zone: NgZone,
    private navController: NavController,
    private walletService: WalletService,
    private readonly profileService: ProfileService,
    private renderer: Renderer2,
    private translate: TranslateService
  ) { }

  // Método para abrir el modal
  openLanguageModal() {
    this.showLanguageModal = true;
  }
  async openProtectionModal() {
    console.log("openProtectionModal");
    const modal = await this.modalController.create({
      component: ProtectionModalComponent
    });
    return await modal.present();
  }

  async openRulesModal() {
    console.log("openRulesModal");

    const modal = await this.modalController.create({
      component: RulesModalComponent
    });
    return await modal.present();
  }
  // Método para cambiar el idioma
  changeLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('language', lang);
    this.showLanguageModal = false; // Cerrar el modal
  }

  async ngOnInit() {

    this.loadLanguage();
    this.translate.get('CAMBIAR_IDIOMA').subscribe((translation: string) => {
      console.log('Traducción de CAMBIAR_IDIOMA:', translation); // Mensaje de depuración
    });

    this.subscription = this.profileService.refreshProfile$.subscribe(async refresh => {
      if (refresh) {
        console.log("si refresh");
        this.profile = await this.profileService.getUserProfile(true);
        this.profileService.resetRefreshProfileFlag();
      } else {
        console.log("no refresh");

        this.profile = await this.profileService.getUserProfile();
      }
    });
    console.log("this.profile");

    this.profile = await this.profileService.getUserProfile();
    console.log("this.profile");


    console.log(this.profile);

    //await this.alertIfNotLastRequiredVersion();

  }

  loadLanguage() {
    const savedLang = 'es';
    this.translate.use(savedLang);
  }


  // ✅ Actualizar icono según el idioma seleccionado
  updateIcon() {
    const icons = {
      es: 'flag-outline', // 🇪🇸
      en: 'globe-outline', // 🌍
      pt: 'earth-outline', // 🌎
    };
    this.languageIcon = icons[this.currentLang];
  }

  copyId() {
    // this.clipboard.copy(this.profile.profileUrl);
    this.util.presentToast('Id copiado en portapapeles');
  }

  openMyprofile() {
    this.router.navigate(['/tabs/about-me/my-profile']);
  }

  goToContacts() {
    this.router.navigate(['chat/contact-list']);
  }

  openMyublications() {
    this.router.navigate(['/tabs/about-me/my-publications']);
  }

  openMyCart() {
    void this.router.navigate(['/tabs/about-me/my-cart']);
  }
  ngAfterViewInit() {
   

  }
  ionViewDidEnter() {
    /*this.walletService.acreditPayments().subscribe((res: any) => {
      console.log(res);
    });
    */
  }

  ionViewWillLeave() {
    this.clickedopenmodal = 'on';
  }

  ionViewDidLeave() {
    this.clickedopenmodal = 'on';
    this.userId = null;
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: ShippingAddressModelPage,
    });
    return await modal.present();
  }

  goOrderWizard() {
    this.router.navigate([`order-wizard`]);
  }

  goMyOrders() {
    this.router.navigate([`my-orders`]);
  }

  recargar() {
    this.router.navigate([`balance`]);
  }

  goMyFavorites() {
    this.router.navigate([`favorites`]);
  }

  goSellOffers() {
    this.router.navigate([`offers/recibidas`]);
  }

  goSells() {
    this.router.navigate([`sells/ventas`]);
  }

  goBuyOffers() {
    this.router.navigate([`offers/enviadas`]);
  }

  gotoEnvios() {
    this.router.navigate([`order-wizard`]);
  }

  wallet() {
    this.router.navigate([`chat/wallet`]);
  }

  goToAuthentication() {
    this.navController.navigateForward('authentication/connected');
  }

  gotoglobalchat() {
    void this.router.navigate(['loginchatv2']);
  }

  openMyQR() {
    this.router.navigate([`qr-generate`]);
  }

  async openProfileModal() {
    this.clickedopenmodal = 'off';

    const modal = await this.modalController.create({
      component: ProfileModelPage,
    });
    modal.onDidDismiss().then(async (data) => {
      console.log(data);
      if (data.data.dismissed == 'reconsultarperfil') {
        this.profile = await this.profileService.getUserProfile(true);



      }
      this.clickedopenmodal = 'on';
    });
    return await modal.present();
  }

  async openOrderStateModal() {
    const modal = await this.modalController.create({
      component: OrderStatePage,
    });
    return await modal.present();
  }

  chatSupport() {
    const data = { id: this.userId };
    this.api.getChatSupport(data).subscribe(
      (res: any) => {
        this.navController.navigateForward([
          `chat/one-chat/` + res + `/4A001268-3127-4AB7-BB16-A4F93931F705`,
        ]);

      },
      (err: any) => {
        this.util.presentToast(err.error.error);
      }
    );

  }

  transfer() {
    void this.router.navigate(['transfer']);
  }

  async openPolitics(index) {
    const modal = await this.modalController.create({
      component: ModalPoliticsPage,
      componentProps: { index },
    });
    return await modal.present();
  }

  async openAbout() {
    const modal = await this.modalController.create({
      component: InfoTopmaiPage,
    });
    return await modal.present();
  }
  async openPlaystore() {
    if (this.platform.is('android')) {
      window.open('market://details?id=com.topmai.app', '_system');
    } else {
      window.open('https://play.google.com/store/apps/details?id=com.topmai.app', '_system');
    }
  }

  private async alertIfNotLastRequiredVersion(): Promise<void> {
    console.log("si entroo");
    const { version: actualVersion } = await App.getInfo();

    const isIos = this.platform.is('ios');
    const lastRequiredVersion = isIos
      ? await this.api.getLastRequiredVersionIos()
      : await this.api.getLastRequiredVersionAndroid();
    console.log(lastRequiredVersion);
    const actualVersionValue = parseFloat(actualVersion.replace('.', ''));
    const onlineVersionValue = parseFloat(
      lastRequiredVersion.number.replace('.', '')
    );

    const notifiedVersion = localStorage.getItem('notifiedVersion');
    const lastNotifiedTime = localStorage.getItem('lastNotifiedTime');
    const now = new Date().getTime();

    const notificationInterval = 1 * 24 * 60 * 60 * 1000;
    if (
      notifiedVersion === lastRequiredVersion.number &&
      lastNotifiedTime &&
      now - parseInt(lastNotifiedTime, 10) < notificationInterval
    ) {
      console.log('El usuario ya fue notificado recientemente.');
      return;
    }

    if (actualVersionValue < onlineVersionValue) {
      await this.util.alertVersion(isIos);

      // Guardar versión notificada y tiempo actual en localStorage
      localStorage.setItem('notifiedVersion', lastRequiredVersion.number);
      localStorage.setItem('lastNotifiedTime', now.toString());
    }
  }
  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      // Notifica al usuario que el texto ha sido copiado
      this.util.presentToast('Texto copiado al portapapeles');

      console.log('Texto copiado al portapapeles');
    }).catch(err => {
      console.log('Error al copiar el texto');

      console.error('Error al copiar el texto: ', err);
    });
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
