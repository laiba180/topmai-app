import { Component, OnInit } from '@angular/core';
import { WalletService } from '../../../services/wallet.service';
import { UtilService } from '../../../services/util.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators,AbstractControl, ValidatorFn } from '@angular/forms';
import { AlertController, ModalController, NavController } from '@ionic/angular';
import { AddBankaccountPage } from '../../add-bankaccount/add-bankaccount.page';
import { ConfirmPinPage } from '../../confirm-pin/confirm-pin.page';
import { StatusWithdrawPage } from '../../status-withdraw/status-withdraw.page';
import { CreatePinPage } from '../../../create-pin/create-pin.page';
import { Location, LocationStrategy } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ChatMessage, ChatService } from '../../../services/chat.service';
import { GlobalEventService } from 'src/app/services/global-event.service';
import { TranslateService } from '@ngx-translate/core';
import { io, Socket } from 'socket.io-client';

@Component({
  selector: 'app-transfer-detail',
  templateUrl: './transfer-detail.page.html',
  styleUrls: ['./transfer-detail.page.scss'],
})
export class TransferDetailPage implements OnInit {
  private socket: Socket;

  metodos: any;
  montoretiro = '';
  numerotarjeta = 0;
  mes = 0;
  ano = 0;
  profileTo: any;
  balance = 0;
  accounts: any = [];
  viewAccount = {
    number: '',
    alias: ''
  };

  public uploadUserForm: UntypedFormGroup;
  formErrors = {
    amount: ''
  };

  selectedBank: any;
  messageType: Array<any> = [];
  chatId: any;
  idWallet: any;

  constructor(
    private util: UtilService,
    private wallet: WalletService,
    private builder: UntypedFormBuilder,
    private alertController: AlertController,
    private navCtrl: NavController,
    public modalController: ModalController,
    private location: Location,
    private activatedRoute: ActivatedRoute,
    private api: ApiService,
    private chatServ: ChatService,
    private router: Router,
    public event: GlobalEventService,
    private LocationStrategy: LocationStrategy,
    private translate: TranslateService
  ) {

    const user = JSON.parse(localStorage.getItem('userTP'));
    this.idWallet = JSON.parse(localStorage.getItem('UserProfile'));
    this.uploadUserForm = this.builder.group({
      idWalletOrigen: [this.idWallet.WalletId],
      idPaymentMethods: [2],
      idWalletDestination: [null, Validators.required],
      amount: [null, [Validators.required]],
    });

    this.uploadUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
    this.socket = io('https://topmaibackend2024-production.up.railway.app');

  }

  ngOnInit() {
    this.getBankAccount();
    this.getSaldo();
    //this.getMovement();
    this.getProfileToTransfer();
    this.getAllMessagesType();
    this.socket.on('connect', () => {
      console.log("✅ Socket conectado en TransferDetailPage:", this.socket.id);
    });
    // NativeAudio.preload({
    //   assetId: "fire",
    //   assetPath: "public/assets/sounds/sendTransfer.mp3",
    //   audioChannelNum: 1,
    //   isUrl: false
    // });
  }

  getProfileToTransfer() {
    //get profile to transfer by url params
    const data = this.activatedRoute.snapshot.paramMap.get('profileId');
    this.api.getProfile(data).subscribe((res: any) => {
      this.profileTo = res.result;
      console.log(this.profileTo);
      this.uploadUserForm.patchValue({ idWalletDestination: this.profileTo.WalletId });
      this.verifyChat();
    });

  }

  async getBankAccount() {
    const data = {
      id: localStorage.getItem('uid')
    };
    await this.wallet.getBankAccount(data).subscribe((res: any) => {
      this.accounts = res;
      for (let i = 0; i < this.accounts.length; ++i) {
        if (this.accounts[i].active) {
          this.viewAccount.number = this.accounts[i].accountNumber.slice(-4);
          this.viewAccount.alias = this.accounts[i].accountHolder;
          this.selectedBank = this.accounts[i];
        }
      }
    }, error => {
    });
  }

  async getSaldo() {
    const id = this.idWallet.WalletId;;
    await this.wallet.getBalance(id).subscribe((res: any) => {
      if (res.isSuccess) {
        this.balance = res.result;
      }
    }, error => {
    });
  }

  showBankaccount() {
    this.navCtrl.navigateForward('bankaccounts-list');
  }

  inputRetiro() {
    const amount = parseFloat(this.montoretiro);
    if (!isNaN(amount) && amount <= 1000000) {
      this.uploadUserForm.controls['amount'].setValue(amount);
    } else if (amount > 1000000) {
      //this.presentAlert('El monto no puede exceder de 1,000,000.');
      this.translate.get('MONTO_LIMITE').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });
      this.montoretiro = this.montoretiro.slice(0, -1);
    }
  }

  withdrawAll() {
    this.montoretiro = this.balance.toString();
    this.uploadUserForm.patchValue({ amount: this.balance.toString() });
  }

  async getMovement() {
    const data = {};
    await this.wallet.getMovementType(data).subscribe((res: any) => {
      if (res.length > 0) {
        for (let i = 0; i < res.length; ++i) {
          if (res[i].name == 'Output') {
            //this.uploadUserForm.patchValue({ movementTypeId : res[i].id });
          }
        }
      }
    }, error => {
    });
  }

  sendMovement() {
    this.uploadUserForm.patchValue({ amount: Number(this.uploadUserForm.value.amount) });
    const data = this.uploadUserForm.value;
    console.log(data);
    this.translate.get('ENVIANDO_TRANSFERENCIA').subscribe((translatedText: string) => {
      this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
    });
    //this.util.loading18segundos('Enviando transferencia...');
    this.wallet.transfer(data).subscribe((res: any) => {
      this.sendMsg();
      //this.confirmMovement();
    }, error => {
      console.log(error);
      this.util.closeLoading();
      this.presentAlert(error?.error?.error);
    });
  }

  async getCode() {
    const data = {
      id: localStorage.getItem('uid')
    };
    await this.wallet.hasPin(data).subscribe((res: any) => {
      console.log(res);
      if (res) {
        this.validMovement();
      } else {
        this.createPin();
      }
    }, error => {
    });
  }

  async createPin() {
    const modal = await this.modalController.create({
      component: CreatePinPage,
    });

    modal.onDidDismiss().then((data) => {

    });

    return await modal.present();
  }

  async validMovement() {
    if (this.uploadUserForm.valid) {
      const modal = await this.modalController.create({
        component: ConfirmPinPage,
        componentProps: { data: this.uploadUserForm.value.amount },
        cssClass: 'my-model-class-pin'
      });
      modal.onDidDismiss().then((data) => {
        console.log(data.data);
        if (data.data.dismissed) {
          this.sendMovement();
        }
      });
      return await modal.present();
    } else {
      this.translate.get('INGRESE_MONTO').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });

      //this.util.presentToast('Ingresa el monto a transferir');
      this.validateAllFormFields(this.uploadUserForm);
    }
  }

  async confirmMovement() {
    const modal = await this.modalController.create({
      component: StatusWithdrawPage,
      componentProps: { price: this.uploadUserForm.value.amount, account: this.viewAccount }
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        this.location.back();
      }
    });
    return await modal.present();
  }

  async presentAlert(error) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adver',
      mode: 'ios',
      message:  error,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  async addBank() {
    const modal = await this.modalController.create({
      component: AddBankaccountPage,
    });
    modal.onDidDismiss().then((data) => {
      console.log(data.data);
      if (data.data.dismissed == 1) {
        this.getBankAccount();
      }
    });
    return await modal.present();
  }

  goBack() {
    this.location.back();
  }

  uno() {
    this.addDigit('1');
  }
  
  dos() {
    this.addDigit('2');
  }
  
  tres() {
    this.addDigit('3');
  }
  
  cuatro() {
    this.addDigit('4');
  }
  
  cinco() {
    this.addDigit('5');
  }
  
  seis() {
    this.addDigit('6');
  }
  
  siete() {
    this.addDigit('7');
  }
  
  ocho() {
    this.addDigit('8');
  }
  
  nueve() {
    this.addDigit('9');
  }
  
  cero() {
    this.addDigit('0');
  }

  punto() {
    if (this.montoretiro == null || this.montoretiro == '' || this.montoretiro.includes('.')) {
      // No permitir punto al inicio o si ya contiene un punto
    } else {
      this.montoretiro = this.montoretiro + '.';
      this.inputRetiro();
    }
  }
  
  borrar() {
    this.montoretiro = this.montoretiro.slice(0, -1);
    this.inputRetiro();
  }
  
  addDigit(digit: string) {
    if (this.montoretiro == null) {
      this.montoretiro = digit;
    } else {
      this.montoretiro = this.montoretiro + digit;
    }
    this.inputRetiro();
  }
  

  onValueChanged(data?: any) {
    if (!this.uploadUserForm) {
      return;
    }
    const form = this.uploadUserForm;
  
    for (const field in this.formErrors) {
      const control = form.get(field);
      this.formErrors[field] = '';
      if (control && control.dirty && !control.valid) {
        for (const key in control.errors) {
          this.formErrors[field] += true;
          console.log(key);
        }
      }
    }
  }
  
  validateAllFormFields(formGroup: UntypedFormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof UntypedFormControl) {
        control.markAsDirty({ onlySelf: true });
        this.onValueChanged();
      } else if (control instanceof UntypedFormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }
   maxAmountValidator(max: number): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const value = control.value;
      return value > max ? { 'maxAmount': { value: value } } : null;
    };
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
      console.log('error.error.value:', error.error.value);
    }
    );
  }

  verifyChat() {
    console.log(this.activatedRoute.snapshot.paramMap);
    const data = {
      uIdOne: localStorage.getItem('uid'),
      uIdTwo: this.activatedRoute.snapshot.paramMap.get('profileId')
    };
    console.log(data);
    this.chatServ.verifyChat(data).subscribe(
      (res: any) => {
        if (res.result?.Id) {
          this.chatId = res.result.Id;
          if (this.chatId) {
            console.log(`📢 Intentando unirse a la sala ${this.chatId}`);
            this.socket.emit('joinRoom', this.chatId);
            console.log(`Unido a la sala: ${this.chatId}`);

          }
        }
      }, (err: any) => {
        console.log(err);
        this.util.presentToast(err.error.error);
      });
  }

  sendMsg() {
    console.log('ENVIANDO MENSAJE');
    console.log(this.messageType);

    const type = this.messageType.filter(x => x.Name === 'Pago')[0].id;

    if (this.chatId != 0) {

      const newMsg: ChatMessage = {
        Id1: Date.now().toString(),
        ChatId: this.chatId,
        FromId: localStorage.getItem('uid'),
        UserAvatar: '',
        ToId: this.activatedRoute.snapshot.paramMap.get('profileId'),
        CreatedAt: Date.now(),
        Content: this.uploadUserForm.value.amount.toString(),
        Status: 1,
        Statusend: 1,
        MessageTypeId: type,
        MessageType: 'Pago'
      };

      this.chatServ.sendMsg(newMsg).then(() => {
      });
      this.chatServ.sendMsgServer(this.uploadUserForm.value.amount, newMsg).subscribe(
        (res: any) => {
          console.log(res);
          this.util.closeLoading();
          // NativeAudio.play({
          //   assetId: 'fire'
          // });
          //this.util.presentAlertSucces('La transferencia se ha realizado con éxito');
          this.socket.emit('chatMessage', { chatId: this.chatId, message: newMsg });

          this.translate.get('TRANSFER_SUCCESS').subscribe((translatedText: string) => {
            this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
          });

          this.event.publishSomeData(1);
          this.LocationStrategy.historyGo(-1);
        }, (err: any) => {
          this.util.presentToast(err.error.error);
        });

    } else {

      const data = {
        uIdOne: localStorage.getItem('uid'),
        uIdTwo: this.uploadUserForm.value.idTo,
        chatTypeId: 'bd1e43bc-195d-4945-8a4d-c9e659a5abe9'
      };

      this.chatServ.createChat(data).subscribe(
        (res: any) => {

          if (res.value) {

            this.chatId = res.value;

            const newMsg: ChatMessage = {
              Id1: Date.now().toString(),
              ChatId: this.chatId,
              FromId: localStorage.getItem('uid'),
              UserAvatar: '',
              ToId: this.uploadUserForm.value.idWalletDestination,
              CreatedAt: Date.now(),
              Content: this.uploadUserForm.value.amount.toString(),
              Status: 1,
              Statusend: 1,
              MessageTypeId: type,
              MessageType: 'Pago'
            };

            this.chatServ.sendMsg(newMsg).then(() => {
            });
            this.chatServ.sendMsgServer(this.uploadUserForm.value.amount, newMsg).subscribe(
              (res: any) => {
                console.log(res);
                this.util.closeLoading();
                // NativeAudio.play({
                //   assetId: 'fire'
                // });
                this.translate.get('TRANSFER_SUCCESS').subscribe((translatedText: string) => {
                  this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
                });      
                //this.util.presentAlertSucces('La transferencia se ha realizado con éxito');
                //this.location.back();
                //this.router.navigate(['chat/one-chat/'+ this.chatId + '/'+ this.uploadUserForm.value.idTo], {skipLocationChange: true});
                this.LocationStrategy.historyGo(-1);
              }, (err: any) => {
                this.util.presentToast(err.error.error);
              });
          }
        }, (err: any) => {
          console.log(err);
          this.util.presentToast(err.error.error);
        });
    }
  }

}
