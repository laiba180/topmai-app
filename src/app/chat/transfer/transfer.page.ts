import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { ContactsService } from '../../services/contacts.service';
import { NavController, AlertController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { UtilService } from '../../services/util.service';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
 
@Component({
  selector: 'app-transfer',
  templateUrl: './transfer.page.html',
  styleUrls: ['./transfer.page.scss'],
})
export class TransferPage implements OnInit {
  searchPlaceholder: string = '';

	showEmpty: boolean = true;
  showEmpty1: boolean = false;
	searchInput: any;
  contacts: Array<any> = [];
  allContacts : Array<any> = [];
  profiles : Array<any> = [];
  constructor(
  	private contact: ContactsService,
  	public nav: NavController,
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

  ngOnInit()
  {
    this.contact.getContacts({
      id: localStorage.getItem('uid')
    }).subscribe((res: any) => {
        this.showEmpty = false;
        if (res.result.length > 0) {
          this.contacts = res.result;
          console.log(this.contacts);
          this.contacts = this.contacts.filter(item => {
            return (item.contactProfileId != "615e64da-0a96-4c81-886d-025e821bc3e2" && item.contactProfileId != "4a001268-3127-4ab7-bb16-a4f93931f705")
          });

          this.allContacts = this.contacts;

          this.showEmpty1 = false;
        } else {
          this.contacts = [];
          this.allContacts = [];
          this.showEmpty1 = true;
        }
      }, (err: any) => {
        this.showEmpty = true;
        this.util.presentToast(err.error.value);
      });

  }

  searchContact(ev){
  	if (this.searchInput != '') {
  		this.searchContacts(this.searchInput);
  	} else {
      this.profiles = [];
      this.contacts = this.allContacts;
      this.showEmpty = true;
      this.showEmpty1 = false;
    }
  }

  transfer(id){
    this.router.navigate(['transfer-detail', id]);
  }


  async searchContacts(id){

    let data = {
    	query: id,
      userId: localStorage.getItem('uid')
    }

    this.contact.searchMyContacts(data).subscribe((res: any) => {

      if (res.length > 0) {
        this.contacts = res;
        for (const contact of this.contacts) {
         if (contact.contactProfile.image == null) {
          contact.contactProfile.urlImage = null;
         } else {
          contact.contactProfile.urlImage = contact.contactprofile.urlImage;
         }
        }
        this.showEmpty1 = false;
      }



    }, (err: any) => {
      this.showEmpty = true;
      this.util.presentToast(err.error.value);
    }
    );
    await this.contact.searchContacts(data).subscribe(
    (res: any) => {
      this.showEmpty = false;
      if (res.length > 0) {
        this.profiles = res;
        for (const profile of this.profiles) {
         if (profile.image == null) {
          profile.urlImage = null;
         } else {
          profile.urlImage = profile.urlImage;
         }
        }
        this.showEmpty1 = false;
      } else {
        this.profiles = [];
        this.showEmpty1 = true;
      }
    }, (err: any) => {
      this.showEmpty = true;
      this.util.presentToast(err.error.value);
    });
  }


  scanQR(){
    this.nav.navigateForward('qr-send');
  }


  dismiss(){
  	this.nav.back();
  }

}
