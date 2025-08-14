import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { ModalController, AlertController } from '@ionic/angular';
import { UtilService } from '../../services/util.service';
import { WalletService } from '../../services/wallet.service';
import { Router } from '@angular/router';

declare let OpenPay;

@Component({
  selector: 'app-modal-cards',
  templateUrl: './modal-cards.page.html',
  styleUrls: ['./modal-cards.page.scss'],
})
export class ModalCardsPage implements OnInit {

  public uploadUserForm: UntypedFormGroup;
  public cards: any = [];

  formErrors = {
    total: '',
    cardId: ''
  };

  constructor(
    private router: Router,
    public modalController: ModalController,
    private util: UtilService,
    private wallet: WalletService,
    private builder: UntypedFormBuilder,
    private alertController: AlertController
  ) {

    OpenPay.setId('mfz0rmrjpxpihzlwtimp');
    OpenPay.setApiKey('pk_e171200023254bd480d8037dc0c422ea');
    OpenPay.setSandboxMode(true);

    this.uploadUserForm = this.builder.group({
      profileId: [localStorage.getItem('perfilid')],
      cardId: [null, [Validators.required]],
      total: [null, [Validators.required]],
      deviceSessionId: [null]
    });

    const deviceSessionId = OpenPay.deviceData.setup();
    console.log(deviceSessionId);
    this.uploadUserForm.patchValue({ deviceSessionId });


    this.uploadUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
  }

  ngOnInit() {
    this.getCards();
  }

  async getCards() {
    const data = {
      id: localStorage.getItem('perfilid')
    };
    await this.wallet.getCard(data).subscribe((res: any) => {
      this.cards = res;
      for (let index = 0; index < this.cards.length; index++) {
        this.cards[index].last4 = this.cards[index].number.toString().substr(0, 4);
      }
      console.log(this.cards);
      if (this.cards.length > 0) {
        this.uploadUserForm.patchValue({ cardId: this.cards[0].id });
      }
    }, error => {
    });
  }

  sendMovement() {
    if (this.uploadUserForm.valid) {
      this.util.loading18segundos('Procesando el pago...');
      this.wallet.payWithCard(this.uploadUserForm.value).subscribe((res: any) => {
        console.log(res);
        this.util.closeLoading();
        if (res.error) {
          this.presentAlert(res.error);
        } else {
          this.util.presentToast('Pago procesado con éxito');
          this.dismiss();
        }
      }, error => {
        this.util.closeLoading();
        this.presentAlert('Ha ocurrido un error con el pago');
      });
    } else {
      this.util.presentToast('Agregue un monto y seleccione una tarjeta');
      this.validateAllFormFields(this.uploadUserForm);
    }
  }

  async presentAlert(error) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adver',
      mode: 'ios',
      message: '<ion-icon name="alert-circle-outline"></ion-icon>' + error,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  addCard() {
    this.router.navigate([`my-cards`]);
    this.dismiss();
  }

  onValueChanged(data?: any) {
    if (!this.uploadUserForm) { return; }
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

  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

}
