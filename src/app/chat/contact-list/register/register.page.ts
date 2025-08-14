import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { ContactsService } from '../../../services/contacts.service';
import { NavController, AlertController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { UtilService } from '../../../services/util.service';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
  showEmpty = true;
  showEmpty1 = false;
  searchInput: any;
  contacts: Array<any> = [];
  searchPlaceholder: string = '';

  constructor(
    private contact: ContactsService,
    public nav: NavController,
    private alertController: AlertController,
    private util: UtilService,
    private router: Router,
    private translate: TranslateService
  ) { 
    this.translate.get('BUSCAR-POR-ID').subscribe((translatedText: string) => {
      this.searchPlaceholder = translatedText;
    });

    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('BUSCAR-POR-ID').subscribe((translatedText: string) => {
        this.searchPlaceholder = translatedText;
      });
    });
  }

  ngOnInit() { }

  searchContact(ev) {
    if (this.searchInput !== '') {
      this.searchContacts(this.searchInput);
    } else {
      this.contacts = [];
      this.showEmpty = true;
      this.showEmpty1 = false;
    }
  }

  async searchContacts(id) {
    const data = {
      query: id,
    };
    await this.contact.searchContacts(data).subscribe(
      (res: any) => {
        console.log(res);
        this.showEmpty = false;
        if (res.length > 0) {
          this.contacts = res;
          for (const contact of this.contacts) {
            if (contact.ProfileImage == null) {
              contact.urlImage = null;
            } else {
              contact.urlImage = contact.ProfileImage.UrlImage;
            }
          }
          this.showEmpty1 = false;
        } else {
          this.contacts = [];
          this.showEmpty1 = true;
        }
      },
      (err: any) => {
        this.showEmpty = true;
        this.util.presentToast(err.error.value);
      }
    );
  }

  async addContacts(ids) {
    const data = {
      id: ids,
    };
    this.util.loading18segundos('Agregando contacto...');
    await this.contact.addContacts(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Contacto agregado con éxito');
        this.searchContacts(this.searchInput);
      },
      (err: any) => {
        console.log(err);
        this.util.closeLoading();
        if (err.status === 400) {
          if (err.error.error.includes('Debe completar su perfil')) {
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

  scanQR() {
    this.nav.navigateForward('qr-scanner');
  }

  dismiss() {
    this.nav.navigateBack('chat/contact-list');
  }
}
