import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ModalController, NavParams } from '@ionic/angular';
import { UtilService } from 'src/app/services/util.service';
import { ChatService } from 'src/app/services/chat.service';
import { PublicationService } from 'src/app/services/publication.service';
import { ConfirmationPopoverPage } from 'src/app/about-me/confirmation-popover/confirmation-popover.page';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-modal-offer',
  templateUrl: './modal-offer.page.html',
  styleUrls: ['./modal-offer.page.scss'],
})
export class ModalOfferPage implements OnInit {
  amount = '0';
  amountInput = 0;
  place = null;
  color = null;
  date = null;
  commissions = 0.0;
  showOffer = false;
  publication = null;
  id = null;
  totalWithCommission = 0;
  withShippment = true;
  address: any = [];
  selectedValue: any;
  showDir = false;
  showToggle = false;
  idWallet: any;
  balance: any;

  constructor(
    public modalController: ModalController,
    public navParam: NavParams,
    public alertController: AlertController,
    public publicationService: PublicationService,
    public router: Router,
    public util: UtilService,
    public chatServ: ChatService,
    public service: PublicationService,
    private wallet: WalletService
  ) {
    this.amount = navParam.get('data');
    this.publication = navParam.get('publication');
    console.log("ahorita")
    console.log(this.publication);
    this.id = this.publication.PublicationId;
    this.amountInput = Number(this.amount);
    if (navParam.get('offer')) {
      this.showOffer = navParam.get('offer');
    }
    if (
      this.publication.HasPersonalDelivery &&
      (this.publication.HasFreeShippment ||
        (this.publication.HasFreeShippment === false &&
          this.publication.ShippmentPrice != null))
    ) {
      this.showToggle = true;
    } else {
      this.withShippment = !this.publication.HasPersonalDelivery && !this.publication.HasPickup;
    }
  }

  async ngOnInit() {
    
    this.onChangeAmountInput();
    this.getAdress();
    this.getSaldo();
  }

  onChangeAmountInput() {
    const data = {
      total: this.amountInput,
      publicationId: this.id,
      withShippment: this.withShippment,
    };

    this.publicationService.getCommission(data).subscribe(
      (res: any) => {
        console.log("comisiomn");

        console.log(res);
        console.log("comisiomn");

        this.totalWithCommission = res.totalToPay;
        this.commissions = res.commission;
      },
      () => {
        this.totalWithCommission = null;
        this.commissions = null;
      }
    );
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: false,
    });
  }

  acceptOffer() {
    this.modalController.dismiss({
      dismissed: 2,
    });
  }

  getAdress() {
    const data = { id: localStorage.getItem('uid') };
    this.service.getAddress(data).subscribe(
      (res: any) => {
        this.address = res;
        for (const element of this.address) {
          //this.address.direction =
          if (element.Active) {
            this.selectedValue = element.Id;
          }
        }
        if (this.address.length === 0) {
          this.showDir = true;
        }
      },
      (error) => {
        void this.util.presentToast(error?.error?.error);
      }
    );
  }
  async getSaldo(){
    const idWallet = JSON.parse(localStorage.getItem('UserProfile'));
    console.log(idWallet);
    const id = idWallet.WalletId;
    await this.wallet.getBalance(id).subscribe((res: any ) =>{
      if(res.isSuccess) {
        this.balance = res.result;
      }
    }, error => {
    });  
  } 
  createSell(cantidad, total) {
    const data = {
      userId: localStorage.getItem('uid'),
      publicationId: this.id,
      total,
      amount: cantidad,
      meetingPlace: this.place,
      meetingTime: this.date,
      clothingColor: this.color,
      withShippment: this.withShippment,
      addressId: this.selectedValue,
      totalWithCommission: this.totalWithCommission
    };
    if( this.balance>=data.totalWithCommission){
      this.publicationService.createSell(data).subscribe(
        (res: any) => {
          console.log(res);
  
          //let id2 = this.publication['publisherId'];
          //let id = localStorage.getItem('uid');
          //this.router.navigate([`/chat/one-chat/${id}/${id2}`], { queryParams: { data: res.id } });
  
          this.setSell(cantidad, total, res.id);
        },
        (err: any) => {

          this.util.presentToast(err.error.error);
        }
      );

    }else{
      this.util.presentToast("No tiene saldo disponible");

      // Espera 2 segundos antes de redirigir
      setTimeout(() => {
        this.router.navigate([`/balance`]);
      }, 500);  // 2000 milisegundos = 2 segundos
      
    }
    
  }

  //Sell
  setSell(cantidad, total, idR) {
    const data = {
      uIdOne: localStorage.getItem('uid'),
      uIdTwo: this.publication.PublisherId,
      publicationId: this.id,
    };
    console.log(data);
    let id = 'new';
    this.chatServ.verifyChat(data).subscribe(
      (res: any) => {
        console.log(res);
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

  async buy() {
    if (this.withShippment) {
      if (this.selectedValue !== '') {
        this.createSell(1, this.amountInput);
        this.modalController.dismiss({
          dismissed: 1,
        });
      } else {
        this.util.presentToast('Agrega una dirección de envío');
      }
    } else {
      this.createSell(1, this.amountInput);
      this.modalController.dismiss({
        dismissed: 1,
      });
    }
  }

  selectDir() {
    if (this.selectedValue === 'add') {
      this.presentModal();
    }
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: ConfirmationPopoverPage,
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        const data2 = { id: localStorage.getItem('uid') };
        this.service.getAddress(data2).subscribe(
          (res: any) => {
            this.address = res;
            this.selectedValue = this.address[this.address.length - 1].id;
          },
          (error) => {
            this.util.presentToast(error?.error?.error);
          }
        );
      } else {
        this.selectedValue = '';
      }
    });
    return await modal.present();
  }
}
